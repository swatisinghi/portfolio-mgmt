import type { PortfolioInput, ToolAnalysisBundle } from "../domain/types.js";
import { calculateAllocation } from "./allocationTools.js";
import { calculateConcentration } from "./concentrationTools.js";
import { calculateLiquidity } from "./liquidityTools.js";
import { calculateMaturityLadder } from "./maturityTools.js";
import { buildPortfolioSnapshot } from "./portfolioTools.js";
import { detectDataQualityIssues } from "./validationTools.js";

export function runPortfolioTools(input: PortfolioInput): ToolAnalysisBundle {
  const snapshot = buildPortfolioSnapshot(input);
  return {
    snapshot,
    allocation: calculateAllocation(snapshot),
    liquidity: calculateLiquidity(snapshot),
    concentration: calculateConcentration(snapshot),
    maturity: calculateMaturityLadder(snapshot),
    dataQualityIssues: detectDataQualityIssues(snapshot)
  };
}
