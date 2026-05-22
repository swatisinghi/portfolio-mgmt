import type { LiquidityAnalysis, LiquidityBucket, LiquidityProfile, PortfolioSnapshot } from "../domain/types.js";

const LIQUIDITY_ORDER: LiquidityProfile[] = ["daily", "limited", "locked", "illiquid"];

export function calculateLiquidity(snapshot: PortfolioSnapshot): LiquidityAnalysis {
  const valueByLiquidity = new Map<LiquidityProfile, number>();

  for (const holding of snapshot.holdings) {
    const liquidity = holding.asset.behavior.liquidity;
    valueByLiquidity.set(liquidity, (valueByLiquidity.get(liquidity) ?? 0) + holding.currentValue);
  }

  const buckets: LiquidityBucket[] = LIQUIDITY_ORDER.map((liquidity) => {
    const value = valueByLiquidity.get(liquidity) ?? 0;
    return {
      liquidity,
      value,
      percent: snapshot.totalValue > 0 ? (value / snapshot.totalValue) * 100 : 0
    };
  });

  const emergencyCashTargetValue = snapshot.monthlyExpenses * snapshot.policy.emergencyCashMonths;
  const emergencyCashActualValue = snapshot.holdings
    .filter((holding) => holding.asset.assetClass === "cash" && holding.asset.behavior.liquidity === "daily")
    .reduce((sum, holding) => sum + holding.currentValue, 0);

  const emergencyCashMonthsAvailable =
    snapshot.monthlyExpenses > 0 ? emergencyCashActualValue / snapshot.monthlyExpenses : 0;

  return {
    buckets,
    emergencyCashTargetValue,
    emergencyCashActualValue,
    emergencyCashMonthsAvailable,
    isEmergencyCashShort: emergencyCashActualValue < emergencyCashTargetValue
  };
}
