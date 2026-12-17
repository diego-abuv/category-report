insert into products (category_id, name)
select category_id, name from (
	values 
		(1, 'mouse'),
		(1, 'teclado'),
		(1, 'monitor'),
		(1, 'carregador'),
		(1, 'televisao'),

		(2, 'gloss'),
		(2, 'delineador'),
		(2, 'base'),
		
		(3, 'robo_aspirador'),
		(3, 'lava_loucas'),
		(3, 'maquina_de_lavar'),
		
		(4, 'protetor_solar'),
		(4, 'curativo'),
		(4, 'remedio')
) as produtos_tmp(category_id, name)
where not exists (
	select 1 from products where 
	category_id in (
		1,2,3,4
	) and 
	name in (
		'mouse',
		'teclado',
		'monitor',
		'carregador',
		'televisao',
		'gloss',
		'delineador',
		'base',
		'robo_aspirador',
		'lava_loucas',
		'maquina_de_lavar',
		'protetor_solar',
		'curativo',
		'remedio'
	)
);

select * from products;