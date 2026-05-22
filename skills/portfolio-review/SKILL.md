---
name: portfolio-review
description: Review a personal portfolio using deterministic tool outputs, user policy, and practical constraints before drafting recommendations.
---

# Portfolio Review Skill

Use this skill when reviewing a personal portfolio and drafting advice-only recommendations.

## Review Order

1. Start with data quality. If the portfolio has error-level issues, recommendations should focus on fixing data before allocation changes.
2. Review liquidity before optimization. If emergency cash is short, prioritize rebuilding liquidity.
3. Review allocation drift against the user policy. Treat drift as a signal, not an automatic trade instruction.
4. Review concentration. Single-stock concentration and illiquid concentration deserve clear risk language.
5. Review maturity events. Upcoming FD maturity is often a better action point than immediate selling.
6. Generate recommendations that are practical, staged, and approval-only.

## Recommendation Principles

- Prefer redirecting future investments over forcing immediate selling when drift is moderate.
- Do not recommend selling locked assets.
- Do not treat real estate as a routine rebalancing source.
- Separate urgent risks from minor optimization opportunities.
- Include evidence from the tool outputs.
- Include assumptions and confidence.
- Keep recommendations readable and concrete.

## Required Output Posture

Every recommendation must be advice-only. The app does not execute trades, redeem funds, move money, or place orders.
