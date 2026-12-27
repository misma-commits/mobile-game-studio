# Contributing to Mobile Game Studio

Thanks for helping build this studio. Contributions of every size are
welcome, including your first open-source pull request. This guide gets
you from clone to merged pull request.

## Set up

Requires Node.js 22 or newer and git.

```bash
git clone https://github.com/misma-commits/mobile-game-studio.git
cd mobile-game-studio
npm install
npm run dev        # studio menu in your browser
npm run build      # must pass before you open a pull request
```

## Good first contributions

- **A new mini game** in `src/games/` (Phaser 2D or Three.js 3D),
  touch-first, registered in the studio menu with a lazy import. Copy
  `src/games/neon-breaker.ts` as a starting point.
- **Install docs**: try one of the guides in `docs/install/` on your
  machine and fix anything that is wrong, missing or confusing.
- **MCP server**: small fixes or new tools in `mcp-server/server.mjs`
  (keep it zero-dependency).
- **Android testing**: build and run the Capacitor project on a real
  device and report what works and what breaks in an issue. This is
  currently the biggest gap in the project.
- **Studio skills and agents**: improve the prompts in
  `plugins/mobile-game-studio/skills/` and
  `plugins/mobile-game-studio/agents/`.

Look for issues labeled `good first issue` if any are open, or open an
issue describing what you want to do before writing a lot of code.

## Ground rules

- **Mobile first**: touch controls, 60 fps target on a mid-range phone,
  `devicePixelRatio` capped at 2.
- **Main characters must look like characters**, not stacked boxes. If
  your game has a hero, give it a shaped, animated model.
- **No emojis** in repository files, documentation or commit messages.
  This is a serious project and the maintainer keeps it that way.
- **Original work only**: do not copy third-party skills, assets or
  code into this repository unless their license clearly allows it and
  you credit the source. When in doubt, link to the original instead.
- **Honest testing**: say in your pull request what you tested and what
  you did not. "Build passes, not tested on a device" is a perfectly
  good answer.
- **Never commit secrets**: no keystores (`.jks`), passwords, tokens or
  API keys, ever.

## Pull request steps

1. Fork the repository and create a branch:
   `git checkout -b my-change`
2. Make your change. Keep it focused: one game, one fix, one doc.
3. Run `npm run build` and make sure it passes.
4. Commit with a clear message, for example:
   `Add snake mini game` or `Fix MCP scaffold_game path handling`
5. Push to your fork and open a pull request against `main`. Describe
   what you changed, why, and how you tested it. A screenshot or short
   video of gameplay helps a lot.
6. Respond to review comments. Small follow-up commits are fine.

## Code of conduct

Be kind and constructive. Assume good intent, critique code rather than
people, and keep discussions on topic. Harassment, spam and
self-promotion disguised as contributions will be removed. The
maintainer may close issues and pull requests that do not follow these
rules.

## Questions

Open an issue with the `question` label, or ask in your pull request.
New contributors are a priority for this project, so do not be shy.
