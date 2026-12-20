insert into order_items (order_id, product_id, quantity, unit_price_cents)
select order_id, product_id, quantity, unit_price_cents from (
    values 
        (1, 1, 2, 10000),
        (1, 2, 1, 20000),
        
        (2, 3, 1, 50000),
        (2, 4, 2, 5000),
        
        (3, 5, 1, 80000),
        (3, 6, 2, 3000),

        (4, 8, 10, 10000),
        
        (5, 7, 5, 4000),

        (6, 9, 1, 60000),
        (6, 12, 2, 5000),
        
        (7, 6, 1, 3000),
        (7, 8, 1, 7000)
) as order_items_tmp(order_id, product_id, quantity, unit_price_cents)
where not exists(
    select 1 from order_items where 
    order_id in (
        1, 
        2, 
        3, 
        4, 
        5, 
        6, 
        7
    )    
);

select * from order_items order by order_id, product_id;