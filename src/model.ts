// Default alive model (Paul Graham, "Default Alive or Default Dead?", 2015):
// a startup is default alive if, with its current costs and growth, it
// reaches profitability before the money runs out.

export interface Inputs {
  mrr: number; // monthly revenue today
  expenses: number; // monthly expenses, held flat
  cash: number; // cash in the bank today
  growth: number; // monthly revenue growth, 0.1 = 10%
  churn: number; // monthly revenue churn, 0.02 = 2%
}

export interface Result {
  alive: boolean;
  breakEvenMonth: number | null; // first month of lasting profitability
  cashOutMonth: number | null; // first month the cash goes below zero
  extraCapital: number | null; // money missing to reach break-even; null if it never does
  points: { month: number; cash: number }[]; // cash at the end of each month
}

export const HORIZON = 60; // months simulated

export function simulate({ mrr, expenses, cash, growth, churn }: Inputs): Result {
  const netGrowth = growth - churn;
  let revenue = mrr;
  let balance = cash;
  let minCash = cash;
  let breakEvenMonth: number | null = null;
  let cashOutMonth: number | null = null;
  const points = [{ month: 0, cash }];

  for (let month = 1; month <= HORIZON; month++) {
    // Profitable now and not shrinking means profitable from here on.
    if (breakEvenMonth === null && revenue >= expenses && netGrowth >= 0) {
      breakEvenMonth = month;
    }
    balance += revenue - expenses;
    points.push({ month, cash: balance });
    if (breakEvenMonth === null || month < breakEvenMonth) minCash = Math.min(minCash, balance);
    if (cashOutMonth === null && balance < 0) cashOutMonth = month;
    revenue *= 1 + netGrowth;
  }

  const extraCapital = breakEvenMonth === null ? null : Math.max(0, Math.ceil(-minCash));
  return {
    alive: breakEvenMonth !== null && minCash >= 0,
    breakEvenMonth,
    cashOutMonth,
    extraCapital,
    points,
  };
}
