import { ReportsRepository } from './reports.repository';
import { Pool } from 'pg';

describe('ReportsRepository', () => {
  let repository: ReportsRepository;
  let pool: { query: jest.Mock };

  beforeEach(() => {
    pool = {
      query: jest.fn(),
    };
    repository = new ReportsRepository(pool as unknown as Pool);
  });

  it('converte valores das rows para number e repassa params no findCategories', async () => {
    const expected = [
      {
        category: 'tecnologia',
        revenue_cents: 4000,
        units_sold: 2,
        orders_count: 1,
        customers_count: 1,
        avg_order_revenue_cents: 4000,
      },
    ];

    pool.query.mockResolvedValue({
      rows: [
        {
          category: 'tecnologia',
          revenue_cents: '4000',
          units_sold: '2',
          orders_count: '1',
          customers_count: '1',
          avg_order_revenue_cents: '4000',
        },
      ],
    });

    const result = await repository.findCategories(
      'paid',
      '2026-01-10',
      '2026-01-11',
    );

    expect(result).toEqual(expected);
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [
      'paid',
      '2026-01-10',
      '2026-01-11',
    ]);
  });

  it('converte valores das rows para number e repassa params no findTopProducts', async () => {
    const expected = [
      {
        category: 'tecnologia',
        product: 'mouse',
        revenue_cents: 4000,
      },
    ];

    pool.query.mockResolvedValue({
      rows: [
        {
          category: 'tecnologia',
          product: 'mouse',
          revenue_cents: '4000',
        },
      ],
    });

    const result = await repository.findTopProducts(
      'paid',
      '2026-01-10',
      '2026-01-11',
    );

    expect(result).toEqual(expected);
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [
      'paid',
      '2026-01-10',
      '2026-01-11',
    ]);
  });
});
