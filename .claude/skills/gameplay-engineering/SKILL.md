---
name: gameplay-engineering
description: Implement or refactor game mechanics and React/Pixi integration.
---

# Gameplay Engineering

## Scope and context
Read repository README.md and CLAUDE.md first. Kabigon is a Vietnamese anniversary gift game; preserve recipient experience and existing conventions. Follow the root agent guidance.

## Procedure
Inspect existing theme registration and analogous components. Keep simulation separate from rendering; use typed state transitions, deterministic rules and GSAP ticker. Dispose listeners, timers, tweens and Pixi resources on exit. Preserve progress IDs and Vietnamese text conventions. Add tests for boundaries and re-entry.

## Deliverable
Implementation plan, minimal diff, tests, and lifecycle checklist.

Report in Vietnamese unless requested otherwise. Cite repository paths and line numbers where available. Clearly label assumptions, skipped checks and confidence. Never claim a test was run without execution evidence.
