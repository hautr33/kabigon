# Independent game audit

Status: NOT STARTED — template only. No score, gameplay claim, test pass or verified finding exists yet.

## Review metadata

- Date / reviewer / role:
- Reviewed branch / SHA / diff scope:
- Review type: baseline / design / incremental / re-audit
- Environment (browser/device/viewport, Node, save profile, date flags):
- Skills applied / scope / excluded areas:

## Scorecard

Use the `game-critique` skill for scoring. Each observed domain gets 0–10; weighted contribution = score × weight / 10 (max 100 points). Mark unavailable domains N/A, list coverage and never silently award zero or perfect scores. Do not issue a final aggregate if either 35% domain is unobserved; any partial score must show its denominator and coverage.

| Domain | Weight | Score | Evidence / limitations |
|---|---:|---|---|
| Emotional impact | 35% | N/A | Not assessed |
| Art & sensory direction | 35% | N/A | Not assessed |
| Gameplay | 10% | N/A | Not assessed |
| UI/UX | 10% | N/A | Not assessed |
| Technical quality | 10% | N/A | Not assessed |

## Review sections

- Executive summary / observed strengths / key concerns:
- Home / chapter 1 / chapter 2 / chapter 3 (observed and unobserved):
- Emotional experience / art direction / animation / audio:
- Gameplay / accessibility / mobile UX:
- Architecture / performance / save and calendar / privacy / release and PWA / asset licenses:
- Critical thinking: assumptions, counterexamples, alternative designs, confidence:
- Findings: link IDs in `FINDINGS.md`; prioritize impact and severity:
- Recommendations: quick wins / major changes / items to preserve:

## Verification and release recommendation

| Check | Actual result | Evidence or reason skipped |
|---|---|---|
| npm run typecheck | NOT RUN | |
| npm test | NOT RUN | |
| npm run build | NOT RUN | |
| Browser/mobile/runtime | NOT RUN | |
| Visual/audio review | NOT RUN | |

Release gates: privacy, save/data integrity, blocked core flows, essential comfort/accessibility. Recommendation: NOT ASSESSED (PASS / CONDITIONAL / HOLD when evidence exists). Owner approves release. Record independent re-audit revisions and outcomes in findings, preserve previous reports or use dated entries as needed.
