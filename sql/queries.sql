-- Retornar dados pro relatorio 1 que exige categoria, valor total adquirido nos pedidos, unidades vendidas, quantidade de pedidos realizados, quantidade de clientes que compraram de determinada categoria,  média de valor adquirido nos pedidos. tudo isso agrupado por categoria
with valid_items as (
	select
		oi.product_id ,
		oi.quantity,
		oi.unit_price_cents,
		o.id as order_id,
		o.customer_id
	from order_items oi 
	join orders o on o.id = oi.order_id 
	where o.status = 'paid' -- no repository substituir por $1 que será o primeiro parametro
		and o.created_at >= '2026-10-01' -- no repository $2 (segundo parametro) + ::date que é uma função que especifica o formato de data
		and o.created_at < '2026-12-16' -- no repository $3 (terceiro parametro) + ::date + interval (1 day)
)
select 
	c.name as category,
	coalesce(sum(vi.quantity * vi.unit_price_cents), 0) as revenue_cents,
	coalesce(sum(vi.quantity), 0) as units_sold,
	count(distinct vi.order_id) as orders_count,
	count(distinct vi.customer_id) as customers_count,
	coalesce(sum(vi.quantity * vi.unit_price_cents)::numeric / nullif(count(distinct vi.order_id), 0), 0) as avg_order_revenue_cents
from categories c
left join products p on c.id = p.category_id
left join valid_items vi on vi.product_id = p.id
group by c.id
order by c.id;

--------------------

-- Retornar top 3 produtos mais vendidos de cada categoria
with valid_items as (
	select
		oi.product_id ,
		oi.quantity,
		oi.unit_price_cents,
		o.id as order_id,
		o.customer_id
	from order_items oi 
	join orders o on o.id = oi.order_id 
	where o.status = 'paid' -- no repository substituir por $1 que será o primeiro parametro
		and o.created_at >= '2026-10-01' -- no repository $2 (segundo parametro) + ::date que é uma função que especifica o formato de data
		and o.created_at < '2026-12-16' -- no repository $3 (terceiro parametro) + ::date + interval (1 day)
),
product_revenue as (
	select
		p.id as product_id,
		p."name" as product,
		c.id as category_id,
		c."name" as category,
		sum(vi.quantity * vi.unit_price_cents) as revenue_cents
	from valid_items vi
	join products p on vi.product_id = p.id 
	join categories c on c.id = p.category_id 
	group by vi.product_id, p."name", c."name", p.id, c.id
),
ranked_products as (
	select 
		*,
		row_number() over (
			partition by category_id
			order by revenue_cents desc, product_id asc
		) as position
	from product_revenue
)
select 
	category,
	product,
	revenue_cents 
from ranked_products
where position <= 3
order by category_id, position;
