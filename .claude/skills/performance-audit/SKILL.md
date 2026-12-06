---
name: performance-audit
description: Audit runtime performance, rendering and loading.
---

# Performance Audit

## Scope and context
Read repository README.md and CLAUDE.md first. Kabigon is a Vietnamese anniversary gift game; preserve recipient experience and existing conventions. Follow the root agent guidance.

## Procedure
Profile actual FPS/frame times, CPU/GPU, memory, draw calls and bundle/network on representative devices where possible. Inspect ticker ownership, texture disposal, filters, particle counts, React rerenders and asset loading. Compare before/after; never fabricate measurements.

## Deliverable
Measured baseline, bottleneck hypotheses, prioritized optimizations and retest plan.

Report in Vietnamese unless requested otherwise. Cite repository paths and line numbers where available. Clearly label assumptions, skipped checks and confidence. Never claim a test was run without execution evidence.
