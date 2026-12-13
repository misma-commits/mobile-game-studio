# Mobile Game Studio — Claude Code plugin

A professional mobile game studio inside Claude Code: build 2D games with
Phaser and 3D games with Three.js, package them for Android with
Capacitor, and ship a signed `.aab` to the Play Store through GitHub
Actions.

## Install

```bash
claude plugin marketplace add misma-commits/mobile-game-studio
claude plugin install mobile-game-studio@mobile-game-studio
```

## What you get

- **Skills** — `game-factory` (any game, any style/stack), `create-mobile-game`, `create-3d-asset` (photo/text → game-ready .glb), `build-android-aab`,
  `game-studio-team` (invoke as `/mobile-game-studio:create-mobile-game`)
- **Agents** — `game-designer`, `mobile-game-engineer`, `release-manager`
- **MCP server** — `mobile-game-studio` tools to inspect the project,
  scaffold a new game and plan the Android build (see `../../mcp-server/`)

The plugin works best inside the
[mobile-game-studio](https://github.com/misma-commits/mobile-game-studio)
repository, which also carries 5 bundled skills, plus 237 external specialist skills in
`.agents/skills/` for Codex, Cursor, Antigravity and other AI tools.
Install guides for every environment live in `docs/install/`.

## License

MIT
