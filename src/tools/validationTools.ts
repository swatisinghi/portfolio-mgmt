import type {
  DataQualityIssue,
  PortfolioSnapshot,
  Recommendation,
  ToolAnalysisBundle
} from "../domain/types.js";
import { recommendationSchema } from "../domain/schemas.js";

export function detectDataQualityIssues(snapshot: PortfolioSnapshot): DataQualityIssue[] {
  const issues: DataQualityIssue[] = [];
  const asOf = parseDate(snapshot.asOfDate);

  if (snapshot.totalValue <= 0) {
    issues.push({
      severity: "error",
      code: "PORTFOLIO_VALUE_EMPTY",
      message: "Portfolio total value must be greater than zero before recommendations can be trusted."
    });
  }

  const seenHoldingIds = new Set<string>();

  for (const holding of snapshot.holdings) {
    if (seenHoldingIds.has(holding.id)) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_HOLDING_ID",
        message: `Duplicate holding id found: ${holding.id}.`,
        holdingId: holding.id
      });
    }
    seenHoldingIds.add(holding.id);

    if (holding.currentValue < 0) {
      issues.push({
        severity: "error",
        code: "NEGATIVE_HOLDING_VALUE",
        message: `${holding.asset.name} has a negative current value.`,
        holdingId: holding.id,
        assetId: holding.assetId
      });
    }

    const valuationAge = diffDays(parseDate(holding.valuationDate), asOf);
    const staleAfterDays = staleThresholdDays(holding.asset.behavior.valuationMethod);
    if (valuationAge > staleAfterDays) {
      issues.push({
        severity: "warning",
        code: "STALE_VALUATION",
        message: `${holding.asset.name} valuation is ${valuationAge} days old.`,
        holdingId: holding.id,
        assetId: holding.assetId
      });
    }

    if (holding.asset.behavior.liquidity === "locked" && !holding.lockInUntil && !holding.maturityDate) {
      issues.push({
        severity: "warning",
        code: "LOCKED_ASSET_WITHOUT_DATE",
        message: `${holding.asset.name} is marked locked but has no lock-in or maturity date.`,
        holdingId: holding.id,
        assetId: holding.assetId
      });
    }
  }

  const targetSum = Object.values(snapshot.policy.targetAllocation).reduce((sum, value) => sum + value, 0);
  if (Math.abs(targetSum - 100) > 0.5) {
    issues.push({
      severity: "warning",
      code: "TARGET_ALLOCATION_NOT_100",
      message: `Target allocation adds up to ${targetSum.toFixed(1)}%, not 100%.`
    });
  }

  return issues;
}

export interface RecommendationValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateRecommendations(
  recommendations: Recommendation[],
  analysis: ToolAnalysisBundle
): RecommendationValidationResult {
  const errors: string[] = [];

  for (const [index, recommendation] of recommendations.entries()) {
    const schemaResult = recommendationSchema.safeParse(recommendation);
    if (!schemaResult.success) {
      errors.push(`Recommendation ${index + 1} failed schema validation: ${schemaResult.error.message}`);
      continue;
    }

    for (const action of recommendation.suggestedActions) {
      const asset = action.assetId
        ? analysis.snapshot.holdings.find((holding) => holding.assetId === action.assetId)?.asset
        : undefined;

      if (action.type === "reduce" && asset?.behavior.liquidity === "locked") {
        errors.push(`${recommendation.title} suggests reducing locked asset ${asset.name}.`);
      }

      if (action.type === "reduce" && asset?.behavior.liquidity === "illiquid") {
        errors.push(`${recommendation.title} suggests reducing illiquid asset ${asset.name}.`);
      }

      if (action.type === "reduce" && action.assetClass === "ppf") {
        errors.push(`${recommendation.title} suggests reducing PPF, which should be treated as locked.`);
      }

      if (action.type === "reduce" && action.assetClass === "real_estate") {
        errors.push(`${recommendation.title} suggests reducing real estate as if it were a normal rebalance asset.`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

function staleThresholdDays(method: string): number {
  switch (method) {
    case "market_price":
    case "nav":
      return 14;
    case "accrual":
      return 45;
    case "manual":
    case "estimated":
      return 365;
    default:
      return 90;
  }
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
