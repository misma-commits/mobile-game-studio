# Mobile Game Studio

**Build mobile games with your AI coding agent: 2D with Phaser, 3D with
Three.js, packaged for Android with Capacitor.**

Mobile Game Studio turns Claude Code, Codex / ChatGPT, Antigravity,
Cursor, VS Code and other AI environments into a coordinated game studio:
a game designer, a mobile engineer and a release manager, five bundled
studio skills, and a zero-dependency MCP server that can scaffold a new
game and plan the Android build for you.

## Install in Claude Code

```bash
claude plugin marketplace add misma-commits/mobile-game-studio
claude plugin install mobile-game-studio@mobile-game-studio
```

Then ask Claude to build your game, or use the studio skills directly:

- `/mobile-game-studio:game-factory` - plan and build a complete game
  end to end, with a strict quality gate for the main character
- `/mobile-game-studio:create-mobile-game` - create a touch-first 2D
  (Phaser) or 3D (Three.js) mobile game
- `/mobile-game-studio:create-3d-asset` - turn a photo or a text
  description into a 3D `.glb` asset
- `/mobile-game-studio:build-android-aab` - prepare the signed Play
  Store `.aab` build
- `/mobile-game-studio:game-studio-team` - run design, engineering, QA
  and release as one coordinated team

For the full studio (app template, Android project and example games),
also clone this repository and open it in your agent:

```bash
git clone https://github.com/misma-commits/mobile-game-studio.git
cd mobile-game-studio
```

## Use it in other AI environments

The same studio works everywhere through **MCP** and `AGENTS.md`:

| Environment | Guide |
|---|---|
| Claude Code | [docs/install/claude-code.md](docs/install/claude-code.md) |
| Codex / ChatGPT | [docs/install/codex-chatgpt.md](docs/install/codex-chatgpt.md) |
| Antigravity | [docs/install/antigravity.md](docs/install/antigravity.md) |
| Cursor / VS Code | [docs/install/cursor-vscode.md](docs/install/cursor-vscode.md) |
| Manus and others | [docs/install/manus-and-others.md](docs/install/manus-and-others.md) |

The MCP server (`mcp-server/server.mjs`, zero dependencies, Node.js)
gives your agent four tools: `studio_info`, `list_skills`,
`scaffold_game` and `android_build_plan`.

## Games built with the studio

These live in `src/games/` and load lazily from the studio menu:

- **Neon Breaker** - a neon brick-breaker built with the
  `create-mobile-game` skill (Phaser, touch-first)
- **Ecos de Cinzas** - a 3D top-down monster-collecting RPG prototype
  (Three.js): explore a village, meet wild Eidolons in the tall grass,
  battle turn by turn and capture them with orbs
- **Starter 3D** - a third-person 3D starter scene
- Phaser 2D and Three.js 3D starter demos

## Run it locally

Requires Node.js 22 or newer.

```bash
git clone https://github.com/misma-commits/mobile-game-studio.git
cd mobile-game-studio
npm install
npm run dev        # studio menu with every game, lazy-loaded
npm run build      # production build in dist/
npm run sync       # build + sync the Capacitor Android project
```

## Ship to Android

The Android project (Capacitor 8, SDK 36) is in `android/`, and the
`build-android-aab` skill walks your agent through producing a signed
Play Store `.aab` with an upload keystore stored in repository secrets
(`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
`ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`). Never commit your `.jks`
file.

Honest status: the GitHub Actions workflow that builds the `.aab` in the
cloud is not in this repository yet, and a signed release build has not
been verified end to end. Local builds and the web build are verified;
on-device testing is still the contributor's job. Help closing this gap
is very welcome - see [CONTRIBUTING.md](CONTRIBUTING.md).

## How the studio works

- **Mobile first** - touch is the primary control, 60 fps target on a
  mid-range phone, `devicePixelRatio` capped at 2
- **One game, one folder** - every game lives in `src/games/` and loads
  lazily from the studio menu
- **Agents with roles** - game designer, mobile engineer and release
  manager coordinate through `AGENTS.md`, so nobody rewrites another
  agent's work without review
- **Main character quality gate** - hero characters must look like real
  characters, not stacked boxes; the `game-factory` skill enforces this
  before a game ships
- **Honest testing** - builds must be green and gameplay logic verified,
  with clear notes on what was and was not tested on a real device

A note on skills: the five skills bundled in
`plugins/mobile-game-studio/skills/` are original to this project and
are what you get in a clean clone. The studio also works well with
third-party specialist skills (game development, Capacitor, UI/UX);
`skills-lock.json` records the external set the maintainer uses
locally. Those external skills are not redistributed in this
repository - install them from their original sources.

## Contributing

First-time contributors are welcome. Good places to start: a new mini
game in `src/games/`, a fix in the MCP server, better install docs, or
testing the Android build on a real device and reporting what happens.
Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup and pull request
steps.

## License

MIT - build something great with it, and if the studio helps you ship a
game, a star on this repository helps other developers find it.

---

*Resumo em portugues: o Mobile Game Studio e um estudio de jogos
mobile para agentes de IA - 2D com Phaser, 3D com Three.js e Android
com Capacitor. Instale no Claude Code com os comandos no topo desta
pagina ou siga os guias em `docs/install/` para Codex/ChatGPT,
Antigravity, Cursor, VS Code e Manus. Contribuicoes sao bem-vindas:
veja o CONTRIBUTING.md.*
