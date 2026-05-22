import { OpenAIAdvisorAgent } from "./OpenAIAdvisorAgent.js";
import { OpenAICriticAgent } from "./OpenAICriticAgent.js";
import { MockAdvisorAgent, MockCriticAgent } from "./MockAgents.js";
import type { AdvisorAgent, CriticAgent } from "./types.js";

export type AgentMode = "openai" | "mock";

export interface AgentSet {
  advisorAgent: AdvisorAgent;
  criticAgent: CriticAgent;
}

export function createAgents(mode: AgentMode = resolveAgentMode()): AgentSet {
  if (mode === "mock") {
    return {
      advisorAgent: new MockAdvisorAgent(),
      criticAgent: new MockCriticAgent()
    };
  }

  return {
    advisorAgent: new OpenAIAdvisorAgent(),
    criticAgent: new OpenAICriticAgent()
  };
}

function resolveAgentMode(): AgentMode {
  if (process.env.PORTFOLIO_AGENT_MODE === "mock") {
    return "mock";
  }

  if (process.env.PORTFOLIO_AGENT_MODE === "openai") {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("PORTFOLIO_AGENT_MODE=openai requires OPENAI_API_KEY.");
    }
    return "openai";
  }

  if (!process.env.OPENAI_API_KEY) {
    return "mock";
  }

  return "openai";
}
