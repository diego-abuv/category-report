create table if not exists categories (
	id serial primary key,
	name varchar(255) not null
);

create table if not exists products (
	id serial primary key,
	category_id integer not null references categories(id),
	name VARCHAR(255) not null 
);

create table if not exists orders (
	id serial primary key,
	customer_id integer not null,
	status varchar(255) not null check( 
			status in ( 
			'pending',
			'paid',
			'cancelled'
		)),
	created_at TIMESTAMP not null default CURRENT_TIMESTAMP,
	total_cents bigint not null check( total_cents >= 0 )
);

create table if not exists order_items (
	order_id integer not null,
	product_id integer not null,
	quantity integer not null check ( quantity > 0),
	unit_price_cents bigint not null check( unit_price_cents >= 0),
	
	constraint pk_order_items
		primary key (order_id, product_id),
		
	constraint fk_order_items
		foreign key (order_id)
		references orders(id),
		
	constraint fk_order_product
		foreign key (product_id)
		references products(id)
);