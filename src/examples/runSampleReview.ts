import { PortfolioReviewOrchestrator } from "../orchestrator/PortfolioReviewOrchestrator.js";
import { samplePortfolio } from "./samplePortfolio.js";

const orchestrator = new PortfolioReviewOrchestrator();
const result = await orchestrator.run(samplePortfolio);

console.log(JSON.stringify({
  runId: result.runId,
  totalValue: result.analysis.snapshot.totalValue,
  allocation: result.analysis.allocation.rows,
  liquidity: result.analysis.liquidity,
  concentrationBreaches: result.analysis.concentration.singleStockBreaches,
  upcomingMaturities: result.analysis.maturity.upcoming,
  criticApproved: result.criticOutput.approved,
  reviewNotes: result.criticOutput.reviewNotes,
  recommendations: result.finalRecommendations
}, null, 2));
