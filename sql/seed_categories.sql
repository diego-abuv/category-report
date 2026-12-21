insert into categories (name)
select name from (
	values 
		('tecnologia'),
		('beleza'),
		('casa'),
		('saude'),
		('ferramentas')
) as categories_tmp(name)
where not exists (
	select 1 from categories where name in (
		'tecnologia',
		'beleza',
		'casa',
		'saude',
		'ferramentas'
	)
);

select * from categories;