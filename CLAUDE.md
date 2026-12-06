# Kabigon — Mùng 6 Của Trăm

@AGENTS.md

## Claude Code role — Lead Developer & Creative Director
- These Claude-specific rules apply only when operating as Claude Code; Codex reading this file retains its independent auditor role from AGENTS.md.
- Own creative proposals, implementation, visual polish, narrative and self-QA within the owner's approved scope. Favor emotional impact and artistic cohesion (35% each); protect comfort, privacy, accessibility and saves as non-negotiable gates.
- Read `docs/WORKFLOW.md` and `docs/HANDOFF.md` before substantive work. For major features, write a concise proposal and await owner approval before implementation; invite Codex design review. Small explicitly requested changes may proceed directly.
- Review each Codex finding against actual evidence. Record acceptance, a reasoned dispute or a requested deferral in `docs/audit/FINDINGS.md` only for the developer-response fields; do not erase reviewer evidence or mark your own fix VERIFIED. Implement accepted fixes within approved scope.
- Record changes, tests, unresolved risks and the exact reviewed revision in `docs/HANDOFF.md`. Run typecheck, tests and build where possible; report failures/skips honestly. Never push, merge or deploy without owner approval.

Gift web game. Vite 8 + React 19 + PixiJS 8 + GSAP + Howler + Zustand, TypeScript. Deployed to GitHub Pages (`base: './'`).
Folder map: README.md "Cách tổ chức" — read that section instead of exploring the tree.

## Commands
- `npm run typecheck` — run after every change
- `npm test` — vitest (Node env; `src/test/setup.ts` stubs `window.location`)
- `npm run build` — also builds the PWA service worker (vite-plugin-pwa, build only, not in dev)

## Conventions
- All player-facing text is Vietnamese and lives in each theme's `dialogue.ts` (home: `src/home/text.ts`). Don't hard-code strings in components.
- Pixi draws the world, React/DOM draws UI. Pixi ticks on `gsap.ticker`; animate with GSAP, not manual rAF.
- Chapter 3 farm tuning numbers live in `src/themes/03-nong-trai/data.ts`; time logic in `clock.ts`; the 6 calendar seasons (Dec 2026 → Jun 2027) in `seasons.ts`; pacing is simulated in `pacing.test.ts` — rerun after changing grow times/prices/XP (dev URL flags: `?farmdev`, `?farmhour=`, `?farmseason=`, `?farmweather=`, `?farmfocus=`, `?farmzoom=`, `?farmpanel=`, `?date=`, `?all&play=nong-trai` to skip home in dev).
- Farm world is a pixel top-down map: positions in `layout.ts` (world units = sprite px, tile 16), sprites in `pixel/assets.ts` / `pixel/art.ts`, lit via normal-map twins (`FarmScene.lit()`). Camera zoom stays an integer. Farm DOM UI pixel skin: `farm-pixel.css` (9-slice frames via `--ui-*` vars set in `pixel/pixelUi.ts`, fonts FmPixel/FmTitle).
- Sprite packs are outside the repo; copy only the sheets you use into `public/assets` and credit Cup Nooble.
- Installed but not wired in yet — prefer these over hand-rolling:
  - Pixi: `pixi-viewport` (camera pan/zoom), `@pixi/tilemap` (tile maps), `@pixi/ui` (buttons/sliders), `@pixi/layout` (flex layout, needs `yoga-layout`)
  - Game logic: `easystarjs` (grid pathfinding), `idb-keyval` (IndexedDB save), `inkjs` (branching dialogue)
  - Feel: `@use-gesture/react` (drag/pinch), `canvas-confetti`, `zzfx` (code-generated SFX; creates an AudioContext on import, so keep it out of tests; types in `src/types/zzfx.d.ts`)
  - Dev only: `@pixi/devtools`, `tweakpane` (live-tune `data.ts`), `@assetpack/core` (sprite atlas/compression pipeline)
