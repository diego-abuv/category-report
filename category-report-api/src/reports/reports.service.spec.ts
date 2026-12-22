import { BadRequestException } from '@nestjs/common';
import { ReportsRepository } from './reports.repository';
import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  let service: ReportsService;
  let repository: { findCategories: jest.Mock; findTopProducts: jest.Mock };

  beforeEach(() => {
    repository = {
      findCategories: jest.fn(),
      findTopProducts: jest.fn(),
    };
    service = new ReportsService(repository as unknown as ReportsRepository);
  });

  it('periodo valido em getCategories', async () => {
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

    repository.findCategories.mockResolvedValue(expected);

    const result = await service.getCategories('2026-01-10', '2026-01-11');

    expect(result).toEqual(expected);

    expect(repository.findCategories).toHaveBeenCalledWith(
      'paid',
      '2026-01-10',
      '2026-01-11',
    );
  });

  it('periodo invalido em getCategories', async () => {
    await expect(
      service.getCategories('2026-01-11', '2026-01-10'),
    ).rejects.toThrow(BadRequestException);

    expect(repository.findCategories).not.toHaveBeenCalled();
  });

  it('periodo valido em getTopProducts', async () => {
    const expected = [
      {
        category: 'tecnologia',
        product: 'mouse',
        revenue_cents: 4000,
      },
    ];

    repository.findTopProducts.mockResolvedValue(expected);

    const result = await service.getTopProducts('2026-01-10', '2026-01-11');

    expect(result).toEqual(expected);

    expect(repository.findTopProducts).toHaveBeenCalledWith(
      'paid',
      '2026-01-10',
      '2026-01-11',
    );
  });

  it('periodo invalido em getTopProducts', async () => {
    await expect(
      service.getTopProducts('2026-01-11', '2026-01-10'),
    ).rejects.toThrow(BadRequestException);

    expect(repository.findTopProducts).not.toHaveBeenCalled();
  });
});
