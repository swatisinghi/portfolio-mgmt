import { describe, expect, it } from "vitest";
import { MockAdvisorAgent, MockCriticAgent } from "../src/agents/MockAgents.js";
import { samplePortfolio } from "../src/examples/samplePortfolio.js";
import { PortfolioReviewOrchestrator } from "../src/orchestrator/PortfolioReviewOrchestrator.js";
import { runPortfolioTools } from "../src/tools/toolAnalysis.js";
import { validateRecommendations } from "../src/tools/validationTools.js";

describe("portfolio review tools", () => {
  it("calculates allocation, liquidity, concentration, and maturity signals", () => {
    const analysis = runPortfolioTools(samplePortfolio);

    expect(analysis.snapshot.totalValue).toBe(14650000);
    expect(analysis.liquidity.isEmergencyCashShort).toBe(true);
    expect(analysis.concentration.singleStockBreaches).toHaveLength(1);
    expect(analysis.maturity.upcoming[0]?.assetName).toBe("Bank Fixed Deposit");
    expect(analysis.allocation.materialDrifts.length).toBeGreaterThan(0);
  });
});

describe("PortfolioReviewOrchestrator", () => {
  it("runs deterministic tools, skills, advisor, critic, and final validation", async () => {
    const orchestrator = new PortfolioReviewOrchestrator({
      advisorAgent: new MockAdvisorAgent(),
      criticAgent: new MockCriticAgent()
    });

    const result = await orchestrator.run(samplePortfolio);
    const validation = validateRecommendations(result.finalRecommendations, result.analysis);

    expect(result.runId).toBeTruthy();
    expect(result.finalRecommendations.length).toBeGreaterThan(0);
    expect(validation.valid).toBe(true);
  });
});
