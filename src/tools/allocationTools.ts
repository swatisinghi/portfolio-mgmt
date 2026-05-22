import type { AllocationAnalysis, AllocationRow, AssetClass, PortfolioSnapshot } from "../domain/types.js";

const ORDERED_ASSET_CLASSES: AssetClass[] = [
  "direct_equity",
  "equity_mutual_fund",
  "debt_mutual_fund",
  "hybrid_mutual_fund",
  "etf",
  "fixed_deposit",
  "ppf",
  "cash",
  "real_estate",
  "gold",
  "international_equity",
  "other"
];

export function calculateAllocation(snapshot: PortfolioSnapshot): AllocationAnalysis {
  const valueByClass = new Map<AssetClass, number>();

  for (const holding of snapshot.holdings) {
    const assetClass = holding.asset.assetClass;
    valueByClass.set(assetClass, (valueByClass.get(assetClass) ?? 0) + holding.currentValue);
  }

  const classes = new Set<AssetClass>([
    ...ORDERED_ASSET_CLASSES,
    ...Object.keys(snapshot.policy.targetAllocation) as AssetClass[],
    ...valueByClass.keys()
  ]);

  const rows = [...classes]
    .map((assetClass): AllocationRow => {
      const value = valueByClass.get(assetClass) ?? 0;
      const percent = snapshot.totalValue > 0 ? (value / snapshot.totalValue) * 100 : 0;
      const targetPercent = snapshot.policy.targetAllocation[assetClass];
      const driftPercent = targetPercent === undefined ? undefined : percent - targetPercent;

      let status: AllocationRow["status"] = "unmapped";
      if (targetPercent !== undefined) {
        if (Math.abs(driftPercent ?? 0) <= snapshot.policy.rebalanceThresholdPercent) {
          status = "within_target";
        } else {
          status = (driftPercent ?? 0) > 0 ? "overweight" : "underweight";
        }
      }

      return { assetClass, value, percent, targetPercent, driftPercent, status };
    })
    .filter((row) => row.value > 0 || row.targetPercent !== undefined);

  const materialDrifts = rows.filter(
    (row) => row.driftPercent !== undefined && Math.abs(row.driftPercent) > snapshot.policy.rebalanceThresholdPercent
  );

  return { rows, materialDrifts };
}
