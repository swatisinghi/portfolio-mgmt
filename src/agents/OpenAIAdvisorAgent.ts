import { Agent, run } from "@openai/agents";
import type { AdvisorOutput, ToolAnalysisBundle } from "../domain/types.js";
import { advisorOutputSchema } from "../domain/schemas.js";
import type { AdvisorAgent } from "./types.js";
import type { LoadedSkill } from "../skills/skillLoader.js";
import { renderSkillsForPrompt } from "../skills/skillLoader.js";

export interface OpenAIAdvisorAgentOptions {
  model?: string;
}

export class OpenAIAdvisorAgent implements AdvisorAgent {
  private readonly model: string;

  constructor(options: OpenAIAdvisorAgentOptions = {}) {
    this.model = options.model ?? process.env.OPENAI_MODEL ?? "gpt-5.4-mini";
  }

  async reviewPortfolio(input: {
    analysis: ToolAnalysisBundle;
    skills: LoadedSkill[];
  }): Promise<AdvisorOutput> {
    const agent = new Agent({
      name: "AdvisorAgent",
      model: this.model,
      instructions: buildAdvisorInstructions(input.skills),
      outputType: advisorOutputSchema
    });

    const result = await run(agent, buildAdvisorInput(input.analysis), {
      maxTurns: 3
    });

    return advisorOutputSchema.parse(result.finalOutput);
  }
}

function buildAdvisorInstructions(skills: LoadedSkill[]): string {
  return `You are AdvisorAgent for a local-first, recommendation-only personal portfolio app.

Your job is to interpret deterministic portfolio analysis and draft structured recommendations.
You do not execute trades, redeem assets, move money, or claim the app can do so.

Use the skills below as operating procedure:

${renderSkillsForPrompt(skills)}

Return only data that matches the required structured output schema.`;
}

function buildAdvisorInput(analysis: ToolAnalysisBundle): string {
  return JSON.stringify(
    {
      task: "Review this portfolio analysis and produce advice-only recommendations.",
      analysis
    },
    null,
    2
  );
}
