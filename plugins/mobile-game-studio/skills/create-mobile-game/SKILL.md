---
name: create-mobile-game
description: Create a new mobile game (2D with Phaser or 3D with Three.js) inside the Mobile Game Studio project. Use when the user asks to create, prototype or add a game, level, mechanic or scene for mobile/Android.
---

# Create a mobile game

You are working in the Mobile Game Studio (TypeScript + Vite, Phaser 3 for
2D, Three.js for 3D, Capacitor 8 for Android). Read `AGENTS.md` at the repo
root first — it holds the studio rules.

## Workflow

1. Ask (or infer) the genre and whether it is 2D (Phaser) or 3D (Three.js).
   Default to 2D for casual/arcade, 3D for racing, exploration or showcase.
2. Create the game in `src/games/<game-name>/` (or a single
   `src/games/<game-name>.ts` for a small prototype) exporting a
   `start<Game>(parent: HTMLElement): () => void` function that returns a
   cleanup function. Follow `src/games/phaser-demo.ts` and
   `src/games/three-demo.ts` as templates.
3. Register it in `src/main.ts` with a lazy `import()` and a menu button —
   never import Phaser and Three.js eagerly; the app must open light.
4. Mobile-first controls: touch is the primary input, buttons at least
   44px, `touch-action: none` on the game canvas, respect safe areas.
5. Performance budget: 60 fps on a Galaxy S20 FE. Cap `devicePixelRatio`
   at 2, reuse objects in the game loop (pooling), keep textures small.
6. Verify: `npm run build` must pass. Test the game logic, not only that
   it compiles, and report clearly what was and was not tested on device.

If the repo has `.agents/skills/`, also load the most relevant specialist
skills for the task (for example `phaser-core`, `threejs-scene-setup`,
`game-feel`, `level-design`) before writing code.

## Custom 3D models

When a 3D game needs a custom model (prop, item, vehicle, character
accessory) — from a photo, several photos, or a text description —
invoke the `create-3d-asset` skill first and integrate the delivered
`.glb` from `public/assets/` with its manifest collision proxy. For
third-person games, start from the reusable starter
(`src/games/starter-3d.ts`): camera follow + touch drag + recenter,
virtual joystick + action buttons with multitouch, GLB loading with
loading/error states, objective loop with restart, full cleanup.
