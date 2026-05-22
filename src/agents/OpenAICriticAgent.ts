import { Agent, run } from "@openai/agents";
import type { AdvisorOutput, CriticOutput, ToolAnalysisBundle } from "../domain/types.js";
import { criticOutputSchema } from "../domain/schemas.js";
import type { CriticAgent } from "./types.js";
import type { LoadedSkill } from "../skills/skillLoader.js";
import { renderSkillsForPrompt } from "../skills/skillLoader.js";

export interface OpenAICriticAgentOptions {
  model?: string;
}

export class OpenAICriticAgent implements CriticAgent {
  private readonly model: string;

  constructor(options: OpenAICriticAgentOptions = {}) {
    this.model = options.model ?? process.env.OPENAI_MODEL ?? "gpt-5.4-mini";
  }

  async reviewRecommendations(input: {
    analysis: ToolAnalysisBundle;
    advisorOutput: AdvisorOutput;
    skills: LoadedSkill[];
    validationErrors: string[];
  }): Promise<CriticOutput> {
    const agent = new Agent({
      name: "CriticAgent",
      model: this.model,
      instructions: buildCriticInstructions(input.skills),
      outputType: criticOutputSchema
    });

    const result = await run(agent, buildCriticInput(input), {
      maxTurns: 3
    });

    return criticOutputSchema.parse(result.finalOutput);
  }
}

function buildCriticInstructions(skills: LoadedSkill[]): string {
  return `You are CriticAgent for a recommendation-only portfolio review app.

Your job is to review AdvisorAgent output for practicality, constraint violations, overconfidence, and schema quality.
You may revise recommendations, but you must stay inside the structured output schema.

Hard rules:
- Do not allow recommendations that imply execution.
- Do not allow reducing locked assets such as PPF.
- Do not allow treating real estate as a routine rebalancing source.
- If validation errors are provided, fix them or remove the problematic recommendation.
- Prefer conservative, evidence-backed language.

Use these skills when reviewing:

${renderSkillsForPrompt(skills)}

Return only data that matches the required structured output schema.`;
}

function buildCriticInput(input: {
  analysis: ToolAnalysisBundle;
  advisorOutput: AdvisorOutput;
  validationErrors: string[];
}): string {
  return JSON.stringify(
    {
      task: "Review and, if needed, revise these portfolio recommendations.",
      validationErrors: input.validationErrors,
      advisorOutput: input.advisorOutput,
      analysis: input.analysis
    },
    null,
    2
  );
}
