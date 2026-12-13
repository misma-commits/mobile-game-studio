---
name: game-factory
description: Create a complete game in any style and stack the user asks for — HTML5, Three.js 3D, Phaser 2D, Python, or other engines — with a top-quality main character and a full start-to-finish loop. Use for "cria um jogo" of any genre, platform or technology, and route to the specialist skills for models, mobile packaging and release.
---

# Game Factory — any game, any style, any stack

One entry point for every game request, in Portuguese or English:
"cria um jogo de corrida 3D", "faz um platformer em Python", "um RPG
em HTML5", "jogo de nave no Phaser". Pick the stack from the request;
when the user does not name one, default to this studio's stack
(TypeScript + Vite, Phaser 2D / Three.js 3D, Capacitor Android).

## Routing

- **3D third-person / explorable world** → start from
  `src/games/starter-3d.ts` (camera follow + drag + recenter, virtual
  joystick multitouch, collision, objective loop, restart, cleanup).
- **2D arcade / casual** → Phaser scene following `create-mobile-game`.
- **Custom models, props, hero character** → `create-3d-asset` skill,
  including its main-character quality gate. The hero is never a
  blocky box-person, regardless of which AI generates it.
- **Python games** → Pygame (or the library the user names), same
  rules: complete loop, readable art, tested logic, run instructions.
- **Android release** → `build-android-aab`.
- **Whole-team production** (design + art + code + QA + release) →
  `game-studio-team`.

## Non-negotiable quality bar

1. **Complete loop**: start → goal → win/lose → restart. A demo scene
   with nothing to do is not a game.
2. **Main character passes the quality gate** in `create-3d-asset`
   (silhouette, face, costume layers, animation pivots, materials,
   multi-angle QA) — in 2D, the equivalent: readable sprite, face,
   outfit, walk cycle.
3. **Controls first**: touch is primary on mobile (joystick/buttons
   ≥ 44px, multitouch), keyboard/mouse supported, camera never fights
   the player.
4. **Readable world**: clear goal, signposted interactables, HUD that
   shows progress; 60 fps target on a Galaxy S20 FE for mobile builds.
5. **Verified, not claimed**: build passes, logic tested, multi-angle
   renders for 3D assets, and honest reporting of what was not tested
   (no unmeasured FPS claims).
6. **Original IP**: inspiration from genres is fine; never copy names,
   characters, sprites or music from existing games.

## Specialist review, every game

Run the roles that apply — game design, silhouette/character art,
environment art, gameplay engineering, UI/UX, audio, QA, release —
each with a concrete output and a verification step (see
`game-studio-team`). One agent may play several roles, but no role's
check may be skipped silently.
