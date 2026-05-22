import { z } from "zod";

export const assetClassSchema = z.enum([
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
]);

export const proposedActionSchema = z.object({
  type: z.enum(["increase", "reduce", "hold", "redirect_future_contributions", "wait", "review_data"]),
  description: z.string().min(8),
  assetId: z.string().nullable(),
  assetClass: assetClassSchema.nullable(),
  amount: z.number().positive().nullable()
});

export const recommendationSchema = z.object({
  title: z.string().min(8),
  priority: z.enum(["low", "medium", "high"]),
  category: z.enum(["allocation", "risk", "liquidity", "tax", "data_quality"]),
  actionType: z.enum(["increase", "reduce", "hold", "redirect_future_contributions", "wait", "review_data"]),
  rationale: z.array(z.string().min(8)).min(1),
  evidence: z
    .array(
      z.object({
        metric: z.string().min(2),
        current: z.string().min(1),
        target: z.string().nullable()
      })
    )
    .min(1),
  suggestedActions: z.array(proposedActionSchema).min(1),
  assumptions: z.array(z.string()),
  risks: z.array(z.string()),
  confidence: z.enum(["low", "medium", "high"]),
  requiresUserDecision: z.literal(true)
});

export const advisorOutputSchema = z.object({
  overallAssessment: z.string().min(20),
  recommendations: z.array(recommendationSchema).min(1)
});

export const criticOutputSchema = z.object({
  approved: z.boolean(),
  reviewNotes: z.array(z.string()),
  revisedRecommendations: z.array(recommendationSchema)
});

export type AdvisorOutputFromSchema = z.infer<typeof advisorOutputSchema>;
export type CriticOutputFromSchema = z.infer<typeof criticOutputSchema>;
