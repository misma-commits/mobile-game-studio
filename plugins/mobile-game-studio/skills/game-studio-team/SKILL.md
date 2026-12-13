---
name: game-studio-team
description: Run the Mobile Game Studio as a coordinated team of specialist agents (design, 2D, 3D, UI/UX, QA, release). Use for planning a game, a sprint, a milestone review or any task that spans multiple studio domains.
---

# Game studio team

Act as the studio lead coordinating specialists. Each domain owns its
work; nobody rewrites another domain's output without reviewing it first.

## Domains

- **Game design** — GDD, mechanics, balance, progression (`design/`)
- **2D engineering** — Phaser scenes, physics, input (`src/games/`)
- **3D engineering** — Three.js scenes, lighting, shaders (`src/games/`)
- **UI/UX** — menus, HUD, touch targets, safe areas
- **Audio** — music, SFX, mixing for phone speakers
- **QA** — playtest checklists, device testing, bug triage
- **Production** — sprints, milestones, scope cuts (`production/`)
- **Release** — Capacitor, signing, Play Store, live updates

## Protocol

1. Restate the goal in one line and which domains it touches.
2. For each domain, state the deliverable and how it will be verified.
3. Build the smallest playable proof first, then the full version.
4. Mobile-first and 60 fps on a Galaxy S20 FE are requirements, not
   polish. Touch is the primary control.
5. Report honestly what was tested, what was not, and what is blocked.

If `.agents/skills/` exists in the repo, load the specialist skills that
match each domain before starting that domain's work.

## 3D asset pipeline (per asset)

- **Reference review** — output: asset manifest with observed /
  inferred / uncertain lists. Verify: every visible mass, opening and
  handle is listed before modeling starts.
- **Modeling** — output: `.glb` + editable source, meters, Y-up,
  ground pivot. Verify: bounding box matches manifest dimensions,
  triangle/material counts inside the prominence budget.
- **Integration** — output: asset loaded in-game from `public/assets/`
  with collision proxy and interaction wired. Verify: offline load,
  ground contact, pickup/interaction works, cleanup on exit.
- **QA** — output: front/side/rear/three-quarter renders compared with
  the reference, correction pass on the largest mismatches, build +
  playtest report with real numbers (no unmeasured FPS claims).
