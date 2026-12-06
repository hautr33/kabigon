---
name: architecture-code-audit
description: Audit architecture, maintainability and code correctness.
---

# Architecture Code Audit

## Scope and context
Read repository README.md and CLAUDE.md first. Kabigon is a Vietnamese anniversary gift game; preserve recipient experience and existing conventions. Follow the root agent guidance.

## Procedure
Trace App, theme registry, PixiHost, stores and shared UI. Check state ownership, circular dependencies, side effects, resource cleanup, types, error handling and duplication. Cite exact file and line, explain reachability and reproduction; distinguish confirmed defects from risks. Do not rewrite without permission.

## Deliverable
Severity-ranked findings with evidence, impact, fix, verification and scope.

Report in Vietnamese unless requested otherwise. Cite repository paths and line numbers where available. Clearly label assumptions, skipped checks and confidence. Never claim a test was run without execution evidence.
