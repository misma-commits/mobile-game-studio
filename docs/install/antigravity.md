# Antigravity

Clone the studio and open the folder in Antigravity:

```bash
git clone https://github.com/misma-commits/mobile-game-studio.git
```

Antigravity picks up:

- `.agent/rules/mobile-game-studio.md` — the studio rules
- `.agents/skills/` — specialist skills (237 external, installed via AGENTS.md; 4 bundled in the plugin) (gamedev, Capacitor, UI/UX,
  studio production)
- `AGENTS.md` — the full studio rulebook

## Add the MCP server

Open Antigravity's MCP settings (Agent panel → MCP Servers → Manage →
View raw config) and add:

```json
{
  "mcpServers": {
    "mobile-game-studio": {
      "command": "node",
      "args": ["/absolute/path/to/mobile-game-studio/mcp-server/server.mjs"],
      "env": { "MOBILE_GAME_STUDIO_ROOT": "/absolute/path/to/mobile-game-studio" }
    }
  }
}
```

Replace the path with where you cloned the repo. The agent gains the
`studio_info`, `list_skills`, `scaffold_game` and `android_build_plan`
tools.
