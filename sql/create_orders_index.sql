-- Este índice pode otimizar as duas consultas deste projeto.
-- Ambos os relatórios usam a tabela orders como critério para definir
-- valid_items, e o índice ajuda o banco a encontrar os pedidos pagos
-- dentro do período sem varrer a tabela inteira caso houvesse mais dados.

-- O índice é composto porque o critério de valid_items usa duas colunas
-- da mesma tabela: status primeiro, porque a consulta fixa um único
-- valor (status = 'paid'), e created_at depois, porque dentro do bloco
-- dos pedidos pagos as datas já ficam ordenadas e o intervalo do
-- período pode ser recortado direto.
create index if not exists idx_orders_status_created_at
on orders (status, created_at);