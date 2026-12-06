---
name: release-pwa-audit
description: Audit build, GitHub Pages deployment and PWA updates.
---

# Release Pwa Audit

## Scope and context
Read repository README.md and CLAUDE.md first. Kabigon is a Vietnamese anniversary gift game; preserve recipient experience and existing conventions. Follow the root agent guidance.

## Procedure
Inspect deploy.yml, vite.config.ts and package-lock. Check npm ci, typecheck, tests, build, relative base paths, asset 404s, service worker update/offline flows and old-cache compatibility. Verify workflow permissions and rollback. Do not deploy or modify main during audit.

## Deliverable
Release checklist, command logs, go/no-go and rollback plan.

Report in Vietnamese unless requested otherwise. Cite repository paths and line numbers where available. Clearly label assumptions, skipped checks and confidence. Never claim a test was run without execution evidence.
