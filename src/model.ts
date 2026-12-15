
export interface Inputs {
  mrr: number;
  expenses: number;
  cash: number;
  growth: number;
  churn: number;
}

export interface Result {
  alive: boolean;
  breakEvenMonth: number | null;
  cashOutMonth: number | null;
  extraCapital: number | null;
  points: { month: number; cash: number }[];
}

export const HORIZON = 60;

export function simulate({ mrr, expenses, cash, growth, churn }: Inputs): Result {
  const netGrowth = growth - churn;
  let revenue = mrr;
  let balance = cash;
  let minCash = cash;
  let breakEvenMonth: number | null = null;
  let cashOutMonth: number | null = null;
  const points = [{ month: 0, cash }];

  for (let month = 1; month <= HORIZON; month++) {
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
