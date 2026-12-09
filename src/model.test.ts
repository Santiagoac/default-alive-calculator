import { describe, expect, it } from 'vitest';
import { simulate } from './model';

const base = { mrr: 250_000, expenses: 400_000, cash: 1_500_000, growth: 0.1, churn: 0.02 };

describe('simulate', () => {
  it('is default alive when break-even comes before the cash runs out', () => {
    const r = simulate(base);
    expect(r.breakEvenMonth).toBe(8);
    expect(r.cashOutMonth).toBeNull();
    expect(r.alive).toBe(true);
    expect(r.extraCapital).toBe(0);
  });

  it('is NOT default alive when it never breaks even, even with plenty of cash', () => {
    const r = simulate({ mrr: 100_000, expenses: 400_000, cash: 10_000_000, growth: 0, churn: 0 });
    expect(r.breakEvenMonth).toBeNull();
    expect(r.cashOutMonth).toBe(34);
    expect(r.alive).toBe(false);
    expect(r.extraCapital).toBeNull();
  });

  it('is default dead when the cash runs out before break-even, and says how much is missing', () => {
    const r = simulate({ ...base, cash: 300_000 });
    expect(r.breakEvenMonth).toBe(8);
    expect(r.cashOutMonth).toBe(3);
    expect(r.alive).toBe(false);
    expect(r.extraCapital).toBeGreaterThan(0);
    // With exactly that extra capital, it survives.
    expect(simulate({ ...base, cash: 300_000 + r.extraCapital! }).alive).toBe(true);
  });

  it('does not count break-even when revenue is shrinking (profitable today, losing money later)', () => {
    const r = simulate({ mrr: 500_000, expenses: 400_000, cash: 100_000, growth: 0, churn: 0.05 });
    expect(r.breakEvenMonth).toBeNull();
    expect(r.alive).toBe(false);
  });

  it('is alive from month 1 when already profitable and not shrinking', () => {
    const r = simulate({ mrr: 500_000, expenses: 400_000, cash: 0, growth: 0, churn: 0 });
    expect(r.breakEvenMonth).toBe(1);
    expect(r.alive).toBe(true);
  });

  it('runs out of cash in month 1 when there is no cash and a loss', () => {
    const r = simulate({ mrr: 0, expenses: 100, cash: 0, growth: 0, churn: 0 });
    expect(r.cashOutMonth).toBe(1);
  });

  it('returns one cash point per month plus month 0', () => {
    const r = simulate(base);
    expect(r.points[0]).toEqual({ month: 0, cash: base.cash });
    expect(r.points.length).toBeGreaterThan(1);
  });
});
