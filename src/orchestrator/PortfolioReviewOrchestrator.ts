import { randomUUID } from "node:crypto";
import type {
  PortfolioInput,
  PortfolioReviewResult,
  Recommendation,
  ToolAnalysisBundle
} from "../domain/types.js";
import type { AdvisorAgent, CriticAgent } from "../agents/types.js";
import { createAgents } from "../agents/AgentFactory.js";
import { loadSkills } from "../skills/skillLoader.js";
import { runPortfolioTools } from "../tools/toolAnalysis.js";
import { validateRecommendations } from "../tools/validationTools.js";

const DEFAULT_SKILLS = ["portfolio-review", "indian-asset-behavior", "recommendation-writing"];

export interface PortfolioReviewOrchestratorOptions {
  advisorAgent?: AdvisorAgent;
  criticAgent?: CriticAgent;
  skillNames?: string[];
  rootDir?: string;
}

export class PortfolioReviewOrchestrator {
  private readonly advisorAgent: AdvisorAgent;
  private readonly criticAgent: CriticAgent;
  private readonly skillNames: string[];
  private readonly rootDir: string;

  constructor(options: PortfolioReviewOrchestratorOptions = {}) {
    const agents = createAgents();
    this.advisorAgent = options.advisorAgent ?? agents.advisorAgent;
    this.criticAgent = options.criticAgent ?? agents.criticAgent;
    this.skillNames = options.skillNames ?? DEFAULT_SKILLS;
    this.rootDir = options.rootDir ?? process.cwd();
  }

  async run(input: PortfolioInput): Promise<PortfolioReviewResult> {
    const analysis = runPortfolioTools(input);
    const skills = await loadSkills(this.skillNames, this.rootDir);

    const advisorOutput = await this.advisorAgent.reviewPortfolio({ analysis, skills });
    const preCriticValidation = validateRecommendations(advisorOutput.recommendations, analysis);

    const criticOutput = await this.criticAgent.reviewRecommendations({
      analysis,
      advisorOutput,
      skills,
      validationErrors: preCriticValidation.errors
    });

    const finalRecommendations = criticOutput.revisedRecommendations;
    this.assertFinalRecommendationsAreSafe(finalRecommendations, analysis);

    return {
      runId: randomUUID(),
      analysis,
      advisorOutput,
      criticOutput,
      finalRecommendations
    };
  }

  private assertFinalRecommendationsAreSafe(
    finalRecommendations: Recommendation[],
    analysis: ToolAnalysisBundle
  ): void {
    const validation = validateRecommendations(finalRecommendations, analysis);

    if (!validation.valid) {
      throw new Error(`CriticAgent returned unsafe recommendations: ${validation.errors.join(" | ")}`);
    }
  }
}
