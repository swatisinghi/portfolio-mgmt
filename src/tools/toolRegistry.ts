import type { PortfolioInput } from "../domain/types.js";
import { calculateAllocation } from "./allocationTools.js";
import { calculateConcentration } from "./concentrationTools.js";
import { calculateLiquidity } from "./liquidityTools.js";
import { calculateMaturityLadder } from "./maturityTools.js";
import { buildPortfolioSnapshot } from "./portfolioTools.js";
import { detectDataQualityIssues } from "./validationTools.js";

export interface PortfolioToolDefinition<TInput, TOutput> {
  name: string;
  description: string;
  execute(input: TInput): TOutput;
}

export function createPortfolioToolRegistry(input: PortfolioInput) {
  const snapshot = buildPortfolioSnapshot(input);

  return {
    "portfolio.get_snapshot": {
      name: "portfolio.get_snapshot",
      description: "Normalize accounts, assets, and holdings into a portfolio snapshot.",
      execute: () => snapshot
    },
    "allocation.calculate": {
      name: "allocation.calculate",
      description: "Calculate current allocation and target drift by asset class.",
      execute: () => calculateAllocation(snapshot)
    },
    "liquidity.calculate": {
      name: "liquidity.calculate",
      description: "Calculate liquidity buckets and emergency cash coverage.",
      execute: () => calculateLiquidity(snapshot)
    },
    "concentration.calculate": {
      name: "concentration.calculate",
      description: "Calculate top positions and single-stock concentration breaches.",
      execute: () => calculateConcentration(snapshot)
    },
    "maturity.calculate": {
      name: "maturity.calculate",
      description: "Calculate fixed-income maturity ladder and upcoming maturity events.",
      execute: () => calculateMaturityLadder(snapshot)
    },
    "validation.detect_data_quality": {
      name: "validation.detect_data_quality",
      description: "Detect data quality issues that should affect recommendation confidence.",
      execute: () => detectDataQualityIssues(snapshot)
    }
  } satisfies Record<string, PortfolioToolDefinition<void, unknown>>;
}
