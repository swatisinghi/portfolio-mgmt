import type { AdvisorOutput, CriticOutput, ToolAnalysisBundle } from "../domain/types.js";
import type { LoadedSkill } from "../skills/skillLoader.js";

export interface AdvisorAgent {
  reviewPortfolio(input: {
    analysis: ToolAnalysisBundle;
    skills: LoadedSkill[];
  }): Promise<AdvisorOutput>;
}

export interface CriticAgent {
  reviewRecommendations(input: {
    analysis: ToolAnalysisBundle;
    advisorOutput: AdvisorOutput;
    skills: LoadedSkill[];
    validationErrors: string[];
  }): Promise<CriticOutput>;
}
