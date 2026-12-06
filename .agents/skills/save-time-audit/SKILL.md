---
name: save-time-audit
description: Audit persistence, calendar unlocks and real-time farm progression.
---

# Save Time Audit

## Scope and context
Read repository README.md and CLAUDE.md first. Kabigon is a Vietnamese anniversary gift game; preserve recipient experience and existing conventions. Follow the root agent guidance.

## Procedure
Inspect core/dates.ts, store/progress.ts, farm/store.ts, clock.ts and seasons.ts. Test timezone/midnight, month boundaries, clock rollback/advance, corrupted or old saves, missed days, duplicate rewards, offline progress and multi-tab conflicts. Verify migrations and recovery with disposable fixtures. Treat client time and localStorage as untrusted.

## Deliverable
State invariants, boundary matrix, data-loss risks and migration recommendations.

Report in Vietnamese unless requested otherwise. Cite repository paths and line numbers where available. Clearly label assumptions, skipped checks and confidence. Never claim a test was run without execution evidence.
