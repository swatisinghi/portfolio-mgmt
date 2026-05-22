import type { PortfolioInput, PortfolioSnapshot } from "../domain/types.js";

export function buildPortfolioSnapshot(input: PortfolioInput): PortfolioSnapshot {
  const accountById = new Map(input.accounts.map((account) => [account.id, account]));
  const assetById = new Map(input.assets.map((asset) => [asset.id, asset]));
  const totalValue = input.holdings.reduce((sum, holding) => sum + holding.currentValue, 0);

  const holdings = input.holdings.map((holding) => {
    const account = accountById.get(holding.accountId);
    const asset = assetById.get(holding.assetId);

    if (!account) {
      throw new Error(`Holding ${holding.id} references missing account ${holding.accountId}`);
    }

    if (!asset) {
      throw new Error(`Holding ${holding.id} references missing asset ${holding.assetId}`);
    }

    return {
      ...holding,
      account,
      asset,
      portfolioPercent: totalValue > 0 ? (holding.currentValue / totalValue) * 100 : 0
    };
  });

  return {
    asOfDate: input.asOfDate,
    baseCurrency: input.policy.baseCurrency,
    monthlyExpenses: input.monthlyExpenses,
    totalValue,
    holdings,
    policy: input.policy
  };
}
