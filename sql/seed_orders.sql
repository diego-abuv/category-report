insert into orders (customer_id, status, created_at, total_cents)
select customer_id, status, created_at::timestamp, total_cents from (
    values 
        (1, 'paid', '2026-11-10', 40000),
        (1, 'paid', '2026-11-20', 60000),
        (2, 'paid', '2026-12-01', 86000),
        (3, 'paid', '2026-09-30', 100000),
        (4, 'cancelled', '2026-11-15', 20000),
        (2, 'paid', '2026-12-05', 70000),
        (5, 'paid', '2026-12-10', 10000)
) as orders_tmp(customer_id, status, created_at, total_cents)
where not exists(
    select 1 from orders where 
    status in (
        'paid', 
        'cancelled'
    )
);

select * from orders;