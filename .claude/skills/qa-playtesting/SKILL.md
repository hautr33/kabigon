---
name: qa-playtesting
description: Plan and execute functional, exploratory and regression testing.
---

# Qa Playtesting

## Scope and context
Read repository README.md and CLAUDE.md first. Kabigon is a Vietnamese anniversary gift game; preserve recipient experience and existing conventions. Follow the root agent guidance.

## Procedure
Read package scripts and existing tests. Run npm run typecheck, npm test, npm run build when possible; use browser smoke tests for all chapters. Test fresh save, refresh, return, unlock boundary, invalid input, resize, offline and interrupted transitions. Use disposable saves; never reset real player data.

## Experience checks
With disposable saves, walk through first entry, first reward, a milestone reveal, a return after missed days and replay/exit. Record whether the emotional moment is legible, text is not clipped, the focal point is clear, animation/audio sync, muted and reduced-motion paths work and surprise content is not exposed before its intended reveal. Run portrait/landscape checks with real screenshots if tools allow. Do not claim to know the recipient's feelings; collect only voluntary feedback and avoid exposing surprise text.

## Deliverable
Test matrix, reproducible defects, evidence, command outcomes and untested scope.

Report in Vietnamese unless requested otherwise. Cite repository paths and line numbers where available. Clearly label assumptions, skipped checks and confidence. Never claim a test was run without execution evidence.
