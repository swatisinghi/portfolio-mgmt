import type { ConcentrationAnalysis, ConcentrationPosition, PortfolioSnapshot } from "../domain/types.js";

export function calculateConcentration(snapshot: PortfolioSnapshot): ConcentrationAnalysis {
  const topPositions: ConcentrationPosition[] = [...snapshot.holdings]
    .sort((a, b) => b.currentValue - a.currentValue)
    .map((holding) => {
      const percent = snapshot.totalValue > 0 ? (holding.currentValue / snapshot.totalValue) * 100 : 0;
      const isSingleStock = holding.asset.assetClass === "direct_equity";
      return {
        holdingId: holding.id,
        assetId: holding.assetId,
        assetName: holding.asset.name,
        assetClass: holding.asset.assetClass,
        value: holding.currentValue,
        percent,
        isSingleStock,
        exceedsPolicy: isSingleStock && percent > snapshot.policy.maxSingleStockPercent
      };
    });

  return {
    topPositions: topPositions.slice(0, 10),
    singleStockBreaches: topPositions.filter((position) => position.exceedsPolicy)
  };
}
