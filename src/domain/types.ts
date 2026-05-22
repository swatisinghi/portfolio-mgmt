export type AssetClass =
  | "direct_equity"
  | "equity_mutual_fund"
  | "debt_mutual_fund"
  | "hybrid_mutual_fund"
  | "etf"
  | "fixed_deposit"
  | "ppf"
  | "cash"
  | "real_estate"
  | "gold"
  | "international_equity"
  | "other";

export type LiquidityProfile = "daily" | "limited" | "locked" | "illiquid";

export type ValuationMethod = "market_price" | "nav" | "manual" | "accrual" | "estimated";

export type RiskClass =
  | "cash"
  | "fixed_income"
  | "equity"
  | "real_estate"
  | "gold"
  | "other";

export type RecommendationAction =
  | "buy"
  | "sell"
  | "hold"
  | "redirect_future_contributions"
  | "wait_until_maturity"
  | "review_manual_value";

export interface AssetBehavior {
  liquidity: LiquidityProfile;
  valuationMethod: ValuationMethod;
  riskClass: RiskClass;
  incomeType?: "dividend" | "interest" | "rent" | "none";
  recommendationActions: RecommendationAction[];
}

export interface Asset {
  id: string;
  name: string;
  assetClass: AssetClass;
  currency: string;
  behavior: AssetBehavior;
  symbol?: string;
  isin?: string;
  subClass?: string;
}

export type AccountType =
  | "brokerage"
  | "mutual_fund"
  | "bank"
  | "ppf"
  | "fixed_deposit"
  | "real_estate"
  | "cash"
  | "other";

export interface Account {
  id: string;
  name: string;
  accountType: AccountType;
  institution?: string;
}

export interface Holding {
  id: string;
  accountId: string;
  assetId: string;
  currentValue: number;
  valuationDate: string;
  quantity?: number;
  costBasis?: number;
  maturityDate?: string;
  lockInUntil?: string;
  interestRate?: number;
  notes?: string;
}

export interface PortfolioPolicy {
  baseCurrency: string;
  targetAllocation: Partial<Record<AssetClass, number>>;
  emergencyCashMonths: number;
  rebalanceThresholdPercent: number;
  maxSingleStockPercent: number;
  maxIlliquidPercent?: number;
  riskProfile: "conservative" | "balanced" | "growth" | "aggressive";
}

export interface PortfolioInput {
  asOfDate: string;
  monthlyExpenses: number;
  accounts: Account[];
  assets: Asset[];
  holdings: Holding[];
  policy: PortfolioPolicy;
}

export interface NormalizedHolding extends Holding {
  account: Account;
  asset: Asset;
  portfolioPercent: number;
}

export interface PortfolioSnapshot {
  asOfDate: string;
  baseCurrency: string;
  monthlyExpenses: number;
  totalValue: number;
  holdings: NormalizedHolding[];
  policy: PortfolioPolicy;
}

export interface AllocationRow {
  assetClass: AssetClass;
  value: number;
  percent: number;
  targetPercent?: number;
  driftPercent?: number;
  status: "underweight" | "overweight" | "within_target" | "unmapped";
}

export interface AllocationAnalysis {
  rows: AllocationRow[];
  materialDrifts: AllocationRow[];
}

export interface LiquidityBucket {
  liquidity: LiquidityProfile;
  value: number;
  percent: number;
}

export interface LiquidityAnalysis {
  buckets: LiquidityBucket[];
  emergencyCashTargetValue: number;
  emergencyCashActualValue: number;
  emergencyCashMonthsAvailable: number;
  isEmergencyCashShort: boolean;
}

export interface ConcentrationPosition {
  holdingId: string;
  assetId: string;
  assetName: string;
  assetClass: AssetClass;
  value: number;
  percent: number;
  isSingleStock: boolean;
  exceedsPolicy: boolean;
}

export interface ConcentrationAnalysis {
  topPositions: ConcentrationPosition[];
  singleStockBreaches: ConcentrationPosition[];
}

export interface MaturityItem {
  holdingId: string;
  assetId: string;
  assetName: string;
  accountName: string;
  maturityDate: string;
  daysUntilMaturity: number;
  value: number;
  interestRate?: number;
}

export interface MaturityAnalysis {
  upcoming: MaturityItem[];
  all: MaturityItem[];
}

export type DataIssueSeverity = "info" | "warning" | "error";

export interface DataQualityIssue {
  severity: DataIssueSeverity;
  code: string;
  message: string;
  holdingId?: string;
  assetId?: string;
}

export interface ToolAnalysisBundle {
  snapshot: PortfolioSnapshot;
  allocation: AllocationAnalysis;
  liquidity: LiquidityAnalysis;
  concentration: ConcentrationAnalysis;
  maturity: MaturityAnalysis;
  dataQualityIssues: DataQualityIssue[];
}

export type RecommendationPriority = "low" | "medium" | "high";

export type RecommendationCategory =
  | "allocation"
  | "risk"
  | "liquidity"
  | "tax"
  | "data_quality";

export type ProposedActionType =
  | "increase"
  | "reduce"
  | "hold"
  | "redirect_future_contributions"
  | "wait"
  | "review_data";

export interface MetricEvidence {
  metric: string;
  current: string;
  target: string | null;
}

export interface ProposedAction {
  type: ProposedActionType;
  description: string;
  assetId: string | null;
  assetClass: AssetClass | null;
  amount: number | null;
}

export interface Recommendation {
  title: string;
  priority: RecommendationPriority;
  category: RecommendationCategory;
  actionType: ProposedActionType;
  rationale: string[];
  evidence: MetricEvidence[];
  suggestedActions: ProposedAction[];
  assumptions: string[];
  risks: string[];
  confidence: "low" | "medium" | "high";
  requiresUserDecision: true;
}

export interface AdvisorOutput {
  overallAssessment: string;
  recommendations: Recommendation[];
}

export interface CriticOutput {
  approved: boolean;
  reviewNotes: string[];
  revisedRecommendations: Recommendation[];
}

export interface PortfolioReviewResult {
  runId: string;
  analysis: ToolAnalysisBundle;
  advisorOutput: AdvisorOutput;
  criticOutput: CriticOutput;
  finalRecommendations: Recommendation[];
}
