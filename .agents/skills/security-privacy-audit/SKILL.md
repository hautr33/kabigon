---
name: security-privacy-audit
description: Audit privacy, spoilers, client-side trust and dependencies.
---

# Security Privacy Audit

## Scope and context
Read repository README.md and CLAUDE.md first. Kabigon is a Vietnamese anniversary gift game; preserve recipient experience and existing conventions. Follow the root agent guidance.

## Procedure
Review public repository and deployed bundle for private photos, personal messages, secrets and metadata without reproducing them. Check debug flags, XSS in rendered text, dependency advisories, storage, service worker caches and deployment permissions. Date locks in public client code are not confidentiality. Do not exfiltrate or probe external systems.

## Deliverable
Redacted evidence, threat model, severity, mitigations and residual risk.

Report in Vietnamese unless requested otherwise. Cite repository paths and line numbers where available. Clearly label assumptions, skipped checks and confidence. Never claim a test was run without execution evidence.
