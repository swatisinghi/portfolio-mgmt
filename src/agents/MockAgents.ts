import type {
  AdvisorOutput,
  CriticOutput,
  Recommendation,
  ToolAnalysisBundle
} from "../domain/types.js";
import { validateRecommendations } from "../tools/validationTools.js";
import type { AdvisorAgent, CriticAgent } from "./types.js";

export class MockAdvisorAgent implements AdvisorAgent {
  async reviewPortfolio(input: { analysis: ToolAnalysisBundle }): Promise<AdvisorOutput> {
    const recommendations: Recommendation[] = [];
    const { analysis } = input;

    if (analysis.dataQualityIssues.some((issue) => issue.severity === "error")) {
      recommendations.push({
        title: "Fix portfolio data before acting on allocation advice",
        priority: "high",
        category: "data_quality",
        actionType: "review_data",
        rationale: ["Error-level data issues can make allocation, liquidity, and concentration metrics unreliable."],
        evidence: analysis.dataQualityIssues
          .filter((issue) => issue.severity === "error")
          .map((issue) => ({ metric: issue.code, current: issue.message, target: null })),
        suggestedActions: [
          {
            type: "review_data",
            description: "Resolve error-level data quality issues and rerun the portfolio review.",
            assetId: null,
            assetClass: null,
            amount: null
          }
        ],
        assumptions: ["The imported holdings are intended to represent the current portfolio snapshot."],
        risks: ["Acting on bad data can create poor recommendations."],
        confidence: "high",
        requiresUserDecision: true
      });
    }

    if (analysis.liquidity.isEmergencyCashShort) {
      recommendations.push({
        title: "Build the emergency cash buffer before fine-tuning allocation",
        priority: "high",
        category: "liquidity",
        actionType: "increase",
        rationale: [
          "Emergency cash is below the policy target, so liquidity is a more urgent issue than small allocation drift.",
          "Cash should be treated as spending resilience, not just a low-return asset."
        ],
        evidence: [
          {
            metric: "Emergency cash months",
            current: analysis.liquidity.emergencyCashMonthsAvailable.toFixed(1),
            target: analysis.snapshot.policy.emergencyCashMonths.toFixed(1)
          },
          {
            metric: "Emergency cash value",
            current: formatMoney(analysis.liquidity.emergencyCashActualValue),
            target: formatMoney(analysis.liquidity.emergencyCashTargetValue)
          }
        ],
        suggestedActions: [
          {
            type: "increase",
            assetClass: "cash",
            description: "Direct new savings or upcoming maturities toward cash until the emergency target is met.",
            assetId: null,
            amount: null
          }
        ],
        assumptions: ["Monthly expenses are accurate."],
        risks: ["Holding too much cash later can reduce long-term return, so revisit this after the target is met."],
        confidence: "high",
        requiresUserDecision: true
      });
    }

    for (const breach of analysis.concentration.singleStockBreaches) {
      recommendations.push({
        title: `Review concentration in ${breach.assetName}`,
        priority: "medium",
        category: "risk",
        actionType: "reduce",
        rationale: [
          "A single direct equity position is above the policy threshold, increasing company-specific risk."
        ],
        evidence: [
          {
            metric: "Position weight",
            current: `${breach.percent.toFixed(1)}%`,
            target: `${analysis.snapshot.policy.maxSingleStockPercent.toFixed(1)}% max`
          }
        ],
        suggestedActions: [
          {
            type: "reduce",
            assetId: breach.assetId,
            assetClass: breach.assetClass,
            description: "Review whether to gradually reduce this single-stock exposure outside the app.",
            amount: null
          }
        ],
        assumptions: ["The position is liquid and not restricted by tax, pledge, or employer rules."],
        risks: ["Selling may create tax consequences or opportunity cost if the stock outperforms."],
        confidence: "medium",
        requiresUserDecision: true
      });
    }

    for (const drift of analysis.allocation.materialDrifts.slice(0, 3)) {
      const actionType = drift.status === "underweight" ? "increase" : "redirect_future_contributions";
      recommendations.push({
        title: `Address ${drift.assetClass.replaceAll("_", " ")} allocation drift`,
        priority: "medium",
        category: "allocation",
        actionType,
        rationale: ["This asset class is outside the policy drift threshold."],
        evidence: [
          {
            metric: "Allocation",
            current: `${drift.percent.toFixed(1)}%`,
            target: drift.targetPercent === undefined ? null : `${drift.targetPercent.toFixed(1)}%`
          }
        ],
        suggestedActions: [
          {
            type: actionType,
            assetClass: drift.assetClass,
            description:
              drift.status === "underweight"
                ? "Consider directing future investments toward this underweight asset class."
                : "Pause or reduce future contributions to this overweight asset class until drift normalizes.",
            assetId: null,
            amount: null
          }
        ],
        assumptions: ["The target allocation still reflects the user's current goals."],
        risks: ["Rebalancing too aggressively can create taxes, costs, or unnecessary churn."],
        confidence: "medium",
        requiresUserDecision: true
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        title: "Portfolio is broadly within configured review thresholds",
        priority: "low",
        category: "allocation",
        actionType: "hold",
        rationale: ["No material allocation, liquidity, or concentration issue was detected by the deterministic tools."],
        evidence: [{ metric: "Material drift count", current: "0", target: null }],
        suggestedActions: [
          {
            type: "hold",
            description: "Keep monitoring the portfolio and rerun the review after meaningful account changes.",
            assetId: null,
            assetClass: null,
            amount: null
          }
        ],
        assumptions: ["The policy targets and imported values are current."],
        risks: ["A rules-based review may miss tax, income, or goal changes not captured in the input."],
        confidence: "medium",
        requiresUserDecision: true
      });
    }

    return {
      overallAssessment: "Mock review generated from deterministic tool outputs. Use OpenAI-backed mode for full reasoning.",
      recommendations
    };
  }
}

export class MockCriticAgent implements CriticAgent {
  async reviewRecommendations(input: {
    analysis: ToolAnalysisBundle;
    advisorOutput: AdvisorOutput;
    validationErrors: string[];
  }): Promise<CriticOutput> {
    const validation = validateRecommendations(input.advisorOutput.recommendations, input.analysis);
    const reviewNotes = [...input.validationErrors, ...validation.errors];
    return {
      approved: reviewNotes.length === 0,
      reviewNotes,
      revisedRecommendations: input.advisorOutput.recommendations
    };
  }
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}
