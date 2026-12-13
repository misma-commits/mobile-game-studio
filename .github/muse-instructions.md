# Mobile Game Studio — Copilot instructions

Read `AGENTS.md` at the repo root before writing code; it is the studio
rulebook. Summary:

- Stack is fixed: TypeScript + Vite, Phaser 3 (2D), Three.js (3D),
  Capacitor 8 (Android). One game per folder in `src/games/`, lazy-loaded
  from `src/main.ts`, exporting `start<Game>(parent): () => void`.
- Touch-first controls, buttons ≥ 44px, safe areas, 60 fps on a Galaxy
  S20 FE, devicePixelRatio capped at 2.
- Specialist skills live in `.agents/skills/` — load the relevant ones
  before each task.
- Signed `.aab` builds run in GitHub Actions; never commit keystores or
  secrets. `npm run build` must pass before delivery.
