import type { MaturityAnalysis, MaturityItem, PortfolioSnapshot } from "../domain/types.js";

export function calculateMaturityLadder(snapshot: PortfolioSnapshot, upcomingDays = 180): MaturityAnalysis {
  const asOf = parseDate(snapshot.asOfDate);
  const all: MaturityItem[] = snapshot.holdings
    .filter((holding) => holding.maturityDate)
    .map((holding) => {
      const maturityDate = parseDate(holding.maturityDate as string);
      return {
        holdingId: holding.id,
        assetId: holding.assetId,
        assetName: holding.asset.name,
        accountName: holding.account.name,
        maturityDate: holding.maturityDate as string,
        daysUntilMaturity: diffDays(asOf, maturityDate),
        value: holding.currentValue,
        interestRate: holding.interestRate
      };
    })
    .sort((a, b) => a.daysUntilMaturity - b.daysUntilMaturity);

  return {
    all,
    upcoming: all.filter((item) => item.daysUntilMaturity >= 0 && item.daysUntilMaturity <= upcomingDays)
  };
}

function parseDate(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date: ${value}`);
  }
  return date;
}

function diffDays(start: Date, end: Date): number {
  const millisPerDay = 24 * 60 * 60 * 1000;
  return Math.round((end.getTime() - start.getTime()) / millisPerDay);
}
