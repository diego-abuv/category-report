import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { CategoryReportItemDto } from './dto/category-report-item.dto';
import { TopProductReportItemDto } from './dto/top-product-report-item.dto';

@Injectable()
export class ReportsRepository {
    constructor(
        @Inject('DATABASE_POOL') 
        private readonly pool: Pool
    ) {}

    async findCategories(
        status: string,
        startDate: string,
        endDate: string,
    ): Promise<CategoryReportItemDto[]> {

        // guarda a consulta na variavel result
        const result = await this.pool.query(
            `with valid_items as (
                select
                    oi.product_id ,
                    oi.quantity,
                    oi.unit_price_cents,
                    o.id as order_id,
                    o.customer_id
                from order_items oi 
                join orders o on o.id = oi.order_id 
                where o.status = $1
                    and o.created_at >= $2::date
                    and o.created_at < $3::date + interval '1 day'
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
            order by c.id;`,
            [status, startDate, endDate],
        );

        // retorno no formato do DTO
        return result.rows.map((row) => ({
            category: row.category,
            revenue_cents: Number(row.revenue_cents),
            units_sold: Number(row.units_sold),
            orders_count: Number(row.orders_count),
            customers_count: Number(row.customers_count),
            avg_order_revenue_cents: Number(row.avg_order_revenue_cents),
        }));
    }

    async findTopProducts(
        status: string,
        startDate: string,
        endDate: string,
    ): Promise<TopProductReportItemDto[]> {
        const result = await this.pool.query(
            `with valid_items as (
                select
                    oi.product_id ,
                    oi.quantity,
                    oi.unit_price_cents,
                    o.id as order_id,
                    o.customer_id
                from order_items oi 
                join orders o on o.id = oi.order_id 
                where o.status = $1
                    and o.created_at >= $2::date
                    and o.created_at < $3::date + interval '1 day'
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
            order by category_id, position;`,
            [status, startDate, endDate]
        )

        return result.rows.map((row) => ({
            category: row.category,
            product: row.product,
            revenue_cents: Number(row.revenue_cents),
        })); 
    }
}