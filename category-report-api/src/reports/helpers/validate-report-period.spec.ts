import { isValidReportPeriod } from './validate-report-period';

describe('valida periodo', () => {
  it('data inicial menor que a data final deve retornar true', () => {
    expect(isValidReportPeriod('2026-01-10', '2026-01-11')).toBe(true);
  });

  it('data inicial igual a data final deve retornar true', () => {
    expect(isValidReportPeriod('2026-01-10', '2026-01-10')).toBe(true);
  });

  it('data inicial maior que data final deve retornar false', () => {
    expect(isValidReportPeriod('2026-01-11', '2026-01-10')).toBe(false);
  });
});
