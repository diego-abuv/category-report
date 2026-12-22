# AGENTS.md

Instruções para agentes de IA trabalhando neste repositório.

## Antes de começar

Leia, nesta ordem:

1. [`../README.md`](../README.md) — documentação oficial do projeto: objetivo, regras, como subir o banco, seed, consultas, índice e resultados esperados.
2. [`../Desafio de treino.md`](../Desafio%20de%20treino.md) — enunciado original que definiu o escopo deste projeto.
3. [`../exemplo de seed.md`](../exemplo%20de%20seed.md) — dados de exemplo e resultados calculados à mão usados para conferir as consultas.

Os scripts SQL ficam em [`../sql/`](../sql/) e o banco local sobe pelo [`../docker-compose.yml`](../docker-compose.yml).

## O projeto

API NestJS + TypeScript de relatório de vendas por categoria e top produtos por categoria, a partir de pedidos pagos em um período. PostgreSQL acessado com o driver `pg` direto, sem ORM: o SQL fica visível no repository de propósito.

Estrutura da API:

- `src/reports/` — controller, service, repository, DTOs e helper de validação de período.
- `src/db/` — provider do pool de conexões (`DATABASE_POOL`) e módulo que fecha o pool no encerramento.
- `src/main.ts` — bootstrap com `ValidationPipe` global e shutdown hooks.

## Regras do domínio

- Só pedidos com status `paid` entram nos relatórios; o status é fixado no service, não vem da requisição.
- O período é inclusivo e o dia final conta inteiro.
- Dinheiro é sempre inteiro em centavos. Nunca usar float nem dividir por 100.
- A receita é somada dos itens do pedido, com o preço gravado no item, nunca do total do pedido.
- Categoria sem venda aparece zerada no relatório por categoria.
- Top produtos retorna até 3 produtos por categoria, com desempate pelo menor id do produto.

## Regras de código

- SQL sempre parametrizado com placeholders (`$1`, `$2`, `$3`) e valores no array de parâmetros. Nunca interpolar valor direto no texto do SQL.
- Valores numéricos que o `pg` devolve como texto são convertidos com `Number(...)` no repository, antes de sair no formato do DTO.
- Validação de formato fica no DTO de entrada; regra de negócio, como período válido, fica no service.
- Não adicionar biblioteca nova sem necessidade clara. Em especial, não trocar o `pg` direto por ORM.
- Documentação do NestJS para agentes: https://docs.nestjs.com/llms.txt

## Testes

- Testes unitários ficam ao lado do código, como `*.spec.ts`, e rodam com Jest (`npm test`).
- Service é testado com repository falso; repository é testado com pool falso (`query` como `jest.fn()` devolvendo `{ rows: [...] }`). Teste unitário não sobe banco.
- Nos testes do repository, os valores numéricos das `rows` falsas vão como texto, para o teste provar a conversão para número.
- Comportamento novo ou alterado precisa de teste cobrindo o comportamento.
- Cobertura: a lógica de negócio (helper, service e repository) deve manter pelo menos 90% de linhas e statements, e todo branch de decisão própria (`if`, ternário, `||`, valor padrão) coberto pelos dois lados. Arquivos de bootstrap, módulos e DTOs não entram nessa meta, nem branch gerado a partir de construtor com injeção de dependência; eles são cobertos pela aplicação subindo e pelos testes e2e. Não escrever teste inútil só para inflar número.

## Validação antes de commitar

Antes de qualquer commit, rodar nesta ordem, de dentro de `category-report-api/`:

```bash
npm run format
npm run lint
npx tsc --noEmit
npm test
npm run test:cov
npm run build