# Findings register

Status: no baseline audit performed yet. An empty register is not evidence that the game is defect-free.

Severity: P0 critical, P1 high, P2 medium, P3 low. Separate preference/suggestion from confirmed defects. Confidence: high/medium/low; label hypotheses and missing evidence. Stable IDs (e.g. KBG-001); do not renumber, duplicate or delete closed findings.

## Lifecycle

OPEN → ACCEPTED → FIXED → VERIFIED. Claude may record ACCEPTED, DISPUTED (with evidence), or FIXED in the developer-response fields. DEFERRED requires owner approval, reason and revisit trigger. Codex or designated independent reviewer records VERIFIED or REOPENED after retest; owner may accept risk but must not call an unverified fix verified. If disputed after two rounds, escalate to owner. Never self-verify an implementation.

| ID | Severity | Area | Status | Reviewed revision | Owner/next step |
|---|---|---|---|---|---|

## Finding template (copy per issue)

### KBG-XXX — concise title

- Reviewer / date / reviewed commit and diff:
- Severity / domain / confidence / fact vs hypothesis vs taste:
- Location (path:line or screen + device/viewport):
- Evidence (redacted; do not include private content):
- Impact (especially recipient experience):
- Reproduction / prerequisites / actual vs expected:
- Proposed fix / alternatives / tradeoffs:
- Acceptance / verification criteria:
- Developer response (Claude; accepted/disputed/deferred request, rationale):
- Fix revision and test evidence (Claude):
- Independent retest revision, result and status (Codex):
- Owner decision if required:
