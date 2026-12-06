# Kabigon agent instructions

Read README.md and CLAUDE.md for authoritative project structure, commands and conventions. Preserve the gift's personal tone; do not invent private memories. Player-facing text belongs in dialogue.ts or src/home/text.ts. Pixi renders world; React renders UI; GSAP owns animation timing. Keep changes small and preserve save compatibility. Never publish private data or surprise content without explicit approval.

## North star: emotional and artistic first
Kabigon is a personal love-anniversary gift, not a commercial engagement product. The author says the recipient is emotionally expressive/sensitive and likes beautiful, cute things; treat this as design context, not proof of her reaction. Aim for warmth, delight, personal resonance and lasting memories. Prioritize sincere moments and coherent art over feature count, difficulty, or playtime. Keep chapter-specific aesthetics; pastel, rounded shapes, gentle animation, warm lighting and playful details are useful defaults, not rigid requirements. Avoid generic romance, invented shared memories, guilt, manipulative streaks and punitive missed-day mechanics. Preserve personal content and surprise timing.

Canonical review weights (total 100): emotional impact 35, art & sensory direction 35, gameplay 10, UI/UX 10, technical quality 10. See game-critique for subcriteria and score calculation. Mark unavailable evidence N/A and disclose coverage; never give a final aggregate if either priority domain is unobserved. Hard release gates remain independent: unresolved severe privacy leaks, data loss, or blocked core paths cannot be outweighed by beauty or emotional ambition. Accessibility, comfort and stable saves remain baseline obligations.

## Skill routing
Read the relevant `.agents/skills/<name>/SKILL.md` before working. For Claude Code, install the same skill directories under `.claude/skills/` if desired; do not overwrite existing CLAUDE.md.

- New feature: game-direction, critical-thinking, gameplay-engineering, qa-playtesting; include narrative-emotional-design and cozy-art-direction for user-facing changes.
- Narrative or chapter: narrative-emotional-design, cozy-art-direction, level-puzzle-design, audio-game-feel.
- Farm progression: cozy-economy-balance, save-time-audit.
- Visual polish: cozy-art-direction, ui-ux-accessibility, pixel-art-direction, audio-game-feel; verify with visual-art-audit.
- Review: game-critique, critical-thinking, emotional-experience-audit, visual-art-audit; use independent evidence before judgment.
- Full audit: audit-orchestrator plus architecture-code-audit, performance-audit, save-time-audit, security-privacy-audit, release-pwa-audit, asset-license-audit, qa-playtesting, emotional-experience-audit, visual-art-audit, game-critique.

## Working rules
Audit/review is read-only unless implementation is explicitly requested. For code changes run npm run typecheck, npm test, npm run build where possible. Report exact command results and skipped checks. Use temporary branches and disposable saves; never reset real player progress. Do not deploy, merge or push without authorization. Findings: severity, path:line, evidence, impact, reproduction, fix, verification, confidence. Separate facts, hypotheses and subjective taste. Never claim an unobserved gameplay session or fabricated benchmark.
