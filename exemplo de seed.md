# Category report — exemplo de seed e resultado esperado

Período do relatório: 01/10/2026 até 15/12/2026. Preços em centavos.

## Pedidos

| Pedido | Cliente | Status | Data | Itens | Regra |
|---:|---:|---|---|---|---|
| 1 | 1 | paid | 2026-11-10 | mouse x2 a 10000; teclado x1 a 20000 | Venda normal de tecnologia |
| 2 | 1 | paid | 2026-11-20 | monitor x1 a 50000; carregador x2 a 5000 | Mesmo cliente em tecnologia |
| 3 | 2 | paid | 2026-12-01 | televisao x1 a 80000; gloss x2 a 3000 | Outro cliente; completa os 5 produtos de tecnologia |
| 4 | 3 | paid | 2026-09-30 | base x10 a 10000 | Fora do período |
| 5 | 4 | cancelled | 2026-11-15 | delineador x5 a 4000 | Status diferente de paid |
| 6 | 2 | paid | 2026-12-05 | robo_aspirador x1 a 60000; protetor_solar x2 a 5000 | Casa e saude |
| 7 | 5 | paid | 2026-12-10 | gloss x1 a 3000; base x1 a 7000 | Segunda venda de beleza |

## Resultado esperado da consulta A

| category | revenue_cents | units_sold | orders_count | customers_count | avg_order_revenue_cents |
|---|---:|---:|---:|---:|---:|
| tecnologia | 180000 | 7 | 3 | 2 | 60000 |
| beleza | 16000 | 4 | 2 | 2 | 8000 |
| casa | 60000 | 1 | 1 | 1 | 60000 |
| saude | 10000 | 2 | 1 | 1 | 10000 |
| ferramentas | 0 | 0 | 0 | 0 | 0 |

## Ordem combinada

1. Seedar `orders` e depois `order_items` usando os pedidos acima.
2. Escrever e testar a consulta A no banco, conferindo com a tabela esperada.
3. Escrever e testar a consulta B.
4. Conectar a API ao PostgreSQL e executar as mesmas consultas pelo repository.
