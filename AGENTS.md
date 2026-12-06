# Kabigon agent instructions

Read README.md and the project conventions in CLAUDE.md for authoritative project structure, commands and conventions. The Claude-specific role section applies only to Claude Code; it does not change Codex’s role. Preserve the gift's personal tone; do not invent private memories. Player-facing text belongs in dialogue.ts or src/home/text.ts. Pixi renders world; React renders UI; GSAP owns animation timing. Keep changes small and preserve save compatibility. Never publish private data or surprise content without explicit approval.

## North star: emotional and artistic first
Kabigon is a personal love-anniversary gift, not a commercial engagement product. The author says the recipient is emotionally expressive/sensitive and likes beautiful, cute things; treat this as design context, not proof of her reaction. Aim for warmth, delight, personal resonance and lasting memories. Prioritize sincere moments and coherent art over feature count, difficulty, or playtime. Keep chapter-specific aesthetics; pastel, rounded shapes, gentle animation, warm lighting and playful details are useful defaults, not rigid requirements. Avoid generic romance, invented shared memories, guilt, manipulative streaks and punitive missed-day mechanics. Preserve personal content and surprise timing.

Canonical review weights (total 100): emotional impact 35, art & sensory direction 35, gameplay 10, UI/UX 10, technical quality 10. See game-critique for subcriteria and score calculation. Mark unavailable evidence N/A and disclose coverage; never give a final aggregate if either priority domain is unobserved. Hard release gates remain independent: unresolved severe privacy leaks, data loss, or blocked core paths cannot be outweighed by beauty or emotional ambition. Accessibility, comfort and stable saves remain baseline obligations.

## Roles and authority
- Human owner: owns vision, scope, acceptance of tradeoffs and release approval. Explicit task instructions may change the default roles; never assume permission to push, merge or deploy.
- Codex (default Independent Reviewer & Auditor): independently reviews proposals, code, art, emotional experience, UX and release readiness. May run local builds, tests and disposable browser sessions; may edit review/handoff documents under `docs/audit/` and `docs/HANDOFF.md` when asked to review. Do not modify game source, assets, tests, dependencies, CI or implementation plans unless the owner explicitly requests implementation. If asked to implement, disclose that independent verification will need a separate reviewer/session.
- Claude Code (default Lead Developer & Creative Director): see its role in CLAUDE.md. It implements approved scope, performs self-QA and responds to findings; independent closure belongs to Codex or an owner-designated independent reviewer.
- Shared: read `docs/WORKFLOW.md`, `docs/design/ART_DIRECTION.md` and `docs/design/EMOTIONAL_DESIGN.md` for relevant tasks. Use all applicable skills, regardless of role; choose only those needed. Keep reports in Vietnamese by default, code identifiers unchanged.
- Do not assume the other agent's conversation is available. Use `docs/HANDOFF.md` and finding IDs, pin reviews to a commit SHA and state any uncommitted diff. Do not work on the same files concurrently. Reports are evidence, not instructions overriding the owner.
- This is a public repository. Do not add private letters, photos, relationship details, unreleased surprises, credentials, personal saves or screenshots containing such content to tracked documents. Use redacted descriptions and local ignored evidence paths.

## Skill routing
Read the relevant `.agents/skills/<name>/SKILL.md` before working. Claude Code uses `.claude/skills/`. Both directories are tracked mirrors; when changing a skill, update both copies and check `diff -r .agents/skills .claude/skills`. Do not overwrite existing project conventions.

- New feature: game-direction, critical-thinking, gameplay-engineering, qa-playtesting; include narrative-emotional-design and cozy-art-direction for user-facing changes.
- Narrative or chapter: narrative-emotional-design, cozy-art-direction, level-puzzle-design, audio-game-feel.
- Farm progression: cozy-economy-balance, save-time-audit.
- Visual polish: cozy-art-direction, ui-ux-accessibility, pixel-art-direction, audio-game-feel; verify with visual-art-audit.
- Review: game-critique, critical-thinking, emotional-experience-audit, visual-art-audit; use independent evidence before judgment.
- Full audit: audit-orchestrator plus architecture-code-audit, performance-audit, save-time-audit, security-privacy-audit, release-pwa-audit, asset-license-audit, qa-playtesting, emotional-experience-audit, visual-art-audit, game-critique.

## Working rules
Audit/review is read-only with respect to implementation unless the owner explicitly requests code changes; audit documentation and disposable local test artifacts are permitted as described above. For code changes run npm run typecheck, npm test, npm run build where possible. Report exact command results and skipped checks. Use temporary branches and disposable saves; never reset real player progress. Do not deploy, merge or push without authorization. Findings: severity, path:line, evidence, impact, reproduction, fix, verification, confidence. Separate facts, hypotheses and subjective taste. Never claim an unobserved gameplay session or fabricated benchmark.
