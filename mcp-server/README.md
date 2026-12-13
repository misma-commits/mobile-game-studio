# Mobile Game Studio — MCP server

Zero-dependency MCP server (stdio) that lets any AI agent work with the
studio: inspect the project, list the specialist skills (237 external, installed via AGENTS.md; 4 bundled in the plugin), scaffold a
new Phaser/Three.js game and plan the signed Android `.aab` build.

## Run

```bash
node mcp-server/server.mjs
```

Run it from the repository root (or set `MOBILE_GAME_STUDIO_ROOT`).

## Tools

| Tool | What it does |
|---|---|
| `studio_info` | Stack, games present, studio rules, build path |
| `list_skills` | Lists every skill in `.agents/skills/` |
| `scaffold_game` | Creates `src/games/<name>.ts` (2D Phaser or 3D Three.js) |
| `android_build_plan` | Exact CI steps and secrets for the signed `.aab` |

## Connect

Copy the config for your environment from `docs/install/` — Claude Code,
Codex / ChatGPT, Antigravity, Cursor, VS Code and generic MCP clients
(Manus and others) are all covered.
