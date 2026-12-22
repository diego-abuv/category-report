# Category Report

API de relatório de vendas por categoria, construída como projeto de estudo para treinar backend sem depender de IA para gerar o código: modelagem do banco, seed pensado para provar as regras, consultas SQL escritas e conferidas à mão contra um resultado esperado calculado antes, testes unitários escritos manualmente e uma API NestJS completa por cima.

A ideia central do projeto é simples de enunciar e cheia de casos de borda: dado um período, quanto cada categoria vendeu e quais foram os produtos que mais venderam em cada uma?

## O que a API faz

Dois endpoints de leitura, ambos recebendo o período por query parameters:

```http
GET /reports/categories?startDate=2026-10-01&endDate=2026-12-15
GET /reports/top-products?startDate=2026-10-01&endDate=2026-12-15
```

### `GET /reports/categories`

Uma linha por categoria cadastrada, com:

- `category` — nome da categoria
- `revenue_cents` — receita dos itens vendidos, em centavos
- `units_sold` — unidades vendidas
- `orders_count` — pedidos distintos que venderam na categoria
- `customers_count` — clientes distintos que compraram na categoria
- `avg_order_revenue_cents` — receita média por pedido da categoria

Categoria sem venda no período aparece com todos os valores zerados, em vez de sumir do relatório.

### `GET /reports/top-products`

Até 3 produtos por categoria, ordenados por receita, com desempate pelo menor `product_id`:

- `category`
- `product`
- `revenue_cents`

Categoria sem produto vendido no período não aparece, porque não há produto para ranquear.

## Regras do relatório

- Só entram pedidos com status `paid`. O status é regra fixa do relatório, não parâmetro da requisição.
- O período é inclusivo nos dois extremos: o dia final entra inteiro.
- A receita é somada item a item (`quantity * unit_price_cents`), nunca a partir do total do pedido, porque um pedido pode ter itens de categorias diferentes.
- O preço fica gravado no item do pedido, como foto do preço no dia da compra. Se o produto mudar de preço depois, pedidos antigos continuam valendo o que foi pago.
- Pedidos e clientes são contados sem repetição: um pedido com dois itens da mesma categoria conta uma vez, e um cliente que comprou duas vezes na categoria também.
- Valores monetários trafegam em centavos inteiros, sem float.

## Validação da entrada

- `startDate` e `endDate` são validados no DTO de entrada com `@IsDateString({ strict: true })`, que exige formato ISO 8601 e uma data que exista de verdade no calendário.
- O `ValidationPipe` global roda com `whitelist`, `forbidNonWhitelisted` e `transform`: parâmetro não previsto no DTO retorna `400` em vez de ser ignorado.
- A relação entre as datas (`startDate <= endDate`, incluindo período de um dia só) é validada no service, com um helper puro e testável; período invertido retorna `400`.

## Como funciona por dentro

```text
requisição
  -> ValidationPipe + DTO de entrada (formato das datas, parâmetros extras)
  -> controller (só repassa)
  -> service (valida o período, fixa o status paid)
  -> repository (SQL parametrizado)
  -> PostgreSQL (joins, agrupamento e contas)
```

As contas são feitas pela consulta SQL, não pela aplicação: o banco agrupa e devolve uma linha por categoria já no formato da resposta, em vez de trazer todos os itens para a API resumir.

Pontos de implementação:

- **NestJS com injeção pelo construtor**: o controller recebe o service, o service recebe o repository, e cada módulo registra o que cria (`providers`), o que pega emprestado (`imports`) e o que expõe (`exports`).
- **Pool de conexões com o driver `pg` direto**, sem ORM: as consultas são SQL cru de relatório, então Prisma/TypeORM adicionariam schema e migrations para no fim executar a mesma query. O pool é criado uma vez por um provider com token próprio e injetado no repository.
- **Fechamento gracioso do pool**: o `DatabaseModule` implementa `OnModuleDestroy` e aguarda `pool.end()` no encerramento, com os shutdown hooks ligados no `main.ts`, para a aplicação fechar as conexões em vez de morrer no meio delas.
- **Consultas parametrizadas** (`$1`, `$2`, `$3`), sem concatenar valores no texto do SQL.
- **CTE `valid_items`** compartilhada pelas duas consultas: primeiro o conjunto de itens válidos (pedidos pagos dentro do período), depois cada relatório agrupa do seu jeito. Isso evita o erro clássico de filtrar status/período num `left join` e deixar itens de pedidos inválidos somarem na receita.
- **`left join` a partir de `categories`** no relatório por categoria, para a categoria sem venda continuar aparecendo, com `coalesce` trocando `null` por zero.
- **`row_number() over (partition by category_id order by revenue_cents desc, product_id asc)`** para numerar os produtos dentro de cada categoria e cortar em `position <= 3`.
- **Índice `idx_orders_status_created_at` em `orders (status, created_at)`**: o filtro repetido das duas consultas é igualdade em `status` e intervalo em `created_at`; igualdade primeiro reduz o conjunto aos pedidos pagos, e dentro deles a data já está ordenada para recortar o período sem varrer a tabela inteira.
- **Conversão de tipos no repository**: o driver `pg` devolve valores numéricos agregados como texto, então o repository converte cada campo com `Number(...)` antes de responder no formato do DTO.

## Testes

Os testes unitários foram escritos à mão, camada por camada, sem subir banco:

- **Helper de período**: data inicial menor, igual e maior que a final.
- **Service com repository falso**: período válido repassa o status `paid` e as datas e devolve o retorno do repository; período invertido rejeita com `BadRequestException` sem chamar o repository, nos dois métodos.
- **Repository com pool falso**: o `query` é um espião que devolve `{ rows: [...] }` com os números em texto, como o `pg` entregaria; o teste prova que os parâmetros vão separados do SQL, na ordem certa, e que os valores saem convertidos para número.

Para rodar:

```bash
cd category-report-api
npm test
npm run test:cov
```

A lógica de negócio — helper, service e repository — está com 100% de cobertura de linhas e statements. Arquivos de bootstrap, módulos e DTOs ficam fora dessa conta, porque só executam com a aplicação de pé.

## Stack

- Node.js e TypeScript
- NestJS
- PostgreSQL (via Docker Compose)
- Driver `pg`, sem ORM
- `class-validator` e `class-transformer` para validação de entrada
- Jest para testes unitários

## Estrutura

```text
category-report/
  category-report-api/   API NestJS
  sql/                   scripts de criação das tabelas, seed, consultas e índice
  docker-compose.yml     PostgreSQL local
  Desafio de treino.md   enunciado original do projeto
  exemplo de seed.md     dados de exemplo e resultado esperado
```

## Como rodar

1. Suba o PostgreSQL:

   ```bash
   docker compose up -d
   ```

2. Execute os scripts da pasta `sql/` no banco, nesta ordem:

   ```bash
   docker exec -i category_report_db psql -U postgres -d category_report < sql/cria_tabelas.sql
   docker exec -i category_report_db psql -U postgres -d category_report < sql/seed_categories.sql
   docker exec -i category_report_db psql -U postgres -d category_report < sql/seed_products.sql
   docker exec -i category_report_db psql -U postgres -d category_report < sql/seed_orders.sql
   docker exec -i category_report_db psql -U postgres -d category_report < sql/seed_order_items.sql
   docker exec -i category_report_db psql -U postgres -d category_report < sql/create_orders_index.sql
   ```

   As consultas dos dois relatórios também estão salvas em `sql/queries.sql`, para rodar direto no banco e conferir contra o resultado esperado abaixo.

3. Configure o ambiente da API em `category-report-api/.env`, a partir do `.env.example`, com as credenciais locais do `docker-compose.yml`:

   ```env
   PORT=3000
   DB_URL=postgres://postgres:postgres123@localhost:5432/category_report
   ```

4. Instale as dependências e suba a API:

   ```bash
   cd category-report-api
   npm ci
   npm run start:dev
   ```

5. Chame os endpoints com o período do seed de exemplo:

   ```http
   GET http://localhost:3000/reports/categories?startDate=2026-10-01&endDate=2026-12-15
   GET http://localhost:3000/reports/top-products?startDate=2026-10-01&endDate=2026-12-15
   ```

## Seed de exemplo e resultado esperado

O seed foi desenhado para cada pedido provar uma regra. Período do relatório: 01/10/2026 até 15/12/2026, preços em centavos.

| Pedido | Cliente | Status | Data | Itens | Regra que prova |
|---:|---:|---|---|---|---|
| 1 | 1 | paid | 2026-11-10 | mouse x2 a 10000; teclado x1 a 20000 | Venda normal de tecnologia |
| 2 | 1 | paid | 2026-11-20 | monitor x1 a 50000; carregador x2 a 5000 | Mesmo cliente comprando de novo na categoria |
| 3 | 2 | paid | 2026-12-01 | televisao x1 a 80000; gloss x2 a 3000 | Outro cliente; completa os 5 produtos de tecnologia |
| 4 | 3 | paid | 2026-09-30 | base x10 a 10000 | Fora do período, não pode entrar |
| 5 | 4 | cancelled | 2026-11-15 | delineador x5 a 4000 | Status diferente de paid, não pode entrar |
| 6 | 2 | paid | 2026-12-05 | robo_aspirador x1 a 60000; protetor_solar x2 a 5000 | Vendas de casa e saude |
| 7 | 5 | paid | 2026-12-10 | gloss x1 a 3000; base x1 a 7000 | Segunda venda de beleza |

Categorias cadastradas: tecnologia (5 produtos), beleza, casa e saude (3 produtos cada) e ferramentas, sem produto vendido, para aparecer zerada no primeiro relatório e ausente no segundo.

Resultado esperado de `GET /reports/categories` para esse período:

| category | revenue_cents | units_sold | orders_count | customers_count | avg_order_revenue_cents |
|---|---:|---:|---:|---:|---:|
| tecnologia | 180000 | 7 | 3 | 2 | 60000 |
| beleza | 16000 | 4 | 2 | 2 | 8000 |
| casa | 60000 | 1 | 1 | 1 | 60000 |
| saude | 10000 | 2 | 1 | 1 | 10000 |
| ferramentas | 0 | 0 | 0 | 0 | 0 |

Resultado esperado de `GET /reports/top-products` para esse período:

| category | product | revenue_cents |
|---|---|---:|
| tecnologia | televisao | 80000 |
| tecnologia | monitor | 50000 |
| tecnologia | mouse | 20000 |
| beleza | gloss | 9000 |
| beleza | base | 7000 |
| casa | robo_aspirador | 60000 |
| saude | protetor_solar | 10000 |

Detalhes que esse resultado prova: mouse e teclado empatam em 20000 e o mouse entra pelo menor `product_id`; beleza tem só dois produtos porque o delineador só vendeu no pedido cancelado; ferramentas não aparece porque não vendeu nada.

## O que este projeto treinou

- Esqueletar antes de codar: contrato da API, regras, casos de borda e resultado esperado calculado à mão antes das consultas existirem.
- Modelagem com constraints de verdade: chaves primárias e estrangeiras, `check` de status e de valores, preço no item do pedido.
- SQL de relatório: CTEs em camadas, `group by`, `count(distinct ...)`, `coalesce`, `left join` para não perder categoria sem movimento e `row_number()` com `partition by` para top N por grupo.
- NestJS na mão: DTOs de entrada e saída, `ValidationPipe`, helper puro, service com regra de negócio, repository com SQL parametrizado, módulos e injeção de dependência pelo construtor.
- Conexão com o banco sem ORM: pool de conexões, provider com token, conversão dos tipos que o driver devolve como texto e fechamento gracioso do pool no encerramento.
- Testes unitários manuais com Jest: função pura, service com repository falso e repository com pool falso, provando regra de negócio, parâmetros e conversão de tipos sem subir banco.

O código foi escrito à mão como treino, com pesquisa de sintaxe e documentação e revisão depois de cada tentativa, em vez de geração automática.