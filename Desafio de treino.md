# Desafio de treino sem IA — SQL e dados (15/12/2026, semana 1)

## Formato

45 min no total: 5 min planejando em voz alta, 30 min escrevendo sem IA,
5 min testando casos de borda, 5 min revisando com o Muse depois.

Pesquisa liberada só para sintaxe ou API específica, depois de tentar
sozinho, anotando o que pesquisou. Nada de pesquisar a solução nem usar IA
durante a tentativa. A revisão com IA é só depois de fechar a tentativa e
rodar os testes.

O tempo de setup (Docker, cliente SQL, criação e população das tabelas)
não conta nos 30 minutos. O cronômetro começa ao escrever a consulta A.

## Desafio: relatório de vendas por categoria (PostgreSQL)

Tabelas:

- `categories(id, name)`
- `products(id, category_id, name)`
- `orders(id, customer_id, status, created_at, total_cents)`
- `order_items(order_id, product_id, quantity, unit_price_cents)`

### Consulta A

Por categoria, no período de 01/10/2026 a 15/12/2026, considerando só
pedidos com `status = 'paid'`, retornar:

- `category` (nome)
- `revenue_cents`: soma de `quantity * unit_price_cents` dos itens
- `units_sold`: total de unidades
- `orders_count`: pedidos distintos
- `customers_count`: clientes distintos
- `avg_order_revenue_cents`: receita média por pedido da categoria

Categorias sem nenhuma venda no período precisam aparecer, com zeros.

### Consulta B

Top 3 produtos por categoria no mesmo período e mesmo filtro de status,
por receita dos itens. Empate desempata pelo menor `product_id`.
Retornar categoria, produto e receita.

### Restrições

- Não usar `orders.total_cents` em nenhuma das duas consultas.
- No fim, propor um índice que ajudaria essas consultas e justificar as
  colunas e a ordem delas em duas ou três linhas.

## Casos de borda para popular e testar

- Categoria sem venda nenhuma.
- Pedido fora do período.
- Pedido com status diferente de `paid`.
- Mesmo cliente comprando duas vezes na mesma categoria.

## O que devolver

- O SQL das duas consultas.
- O índice proposto com a justificativa.
- Quanto tempo levou.
- Onde travou.
- Quais casos de borda foram testados.
- O que foi pesquisado.
