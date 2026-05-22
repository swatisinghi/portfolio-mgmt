# Personal Portfolio Advisor

A local-first, recommendation-only portfolio review engine for personal use.

The current implementation focuses on the agentic core:

- `PortfolioReviewOrchestrator` controls the run.
- `AdvisorAgent` and `CriticAgent` use the OpenAI Agents SDK.
- Skills are Anthropic-style filesystem folders with `SKILL.md`.
- Tools are deterministic TypeScript functions for calculations and validation.
- The sample runner can use real OpenAI agents or a deterministic mock mode.

## Run

```bash
npm install
npm run build
npm run review:sample
```

To use OpenAI-backed agents:

```bash
cp .env.example .env
# add OPENAI_API_KEY and optionally OPENAI_MODEL
npm run review:sample:openai
```

## Architecture

```text
src/orchestrator/PortfolioReviewOrchestrator.ts
  loads portfolio
  runs deterministic tools
  loads skills
  calls AdvisorAgent
  calls CriticAgent
  validates and returns final recommendations

src/agents/
  AdvisorAgent.ts
  CriticAgent.ts
  AgentFactory.ts

skills/
  portfolio-review/SKILL.md
  indian-asset-behavior/SKILL.md
  recommendation-writing/SKILL.md

src/tools/
  portfolioTools.ts
  allocationTools.ts
  liquidityTools.ts
  concentrationTools.ts
  maturityTools.ts
  validationTools.ts
```

OpenAI's Agents SDK defines agents as model-backed units with instructions, model configuration, tools, and optional structured outputs. This project keeps app sequencing in the orchestrator and uses the SDK at the agent boundary for judgment and critique.
