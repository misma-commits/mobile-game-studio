# Manus and other AI agents

Any agent that can clone a repository and read files can run this studio:

1. Clone `https://github.com/misma-commits/mobile-game-studio.git`
2. Read `AGENTS.md` — the studio rulebook (stack, rules, release flow)
3. Use the specialist skills in `.agents/skills/` (237 external skills after install: gamedev,
   Phaser, Three.js, Capacitor, UI/UX, studio production)
4. If the agent supports MCP, connect the studio server:

```json
{
  "mcpServers": {
    "mobile-game-studio": {
      "command": "node",
      "args": ["mcp-server/server.mjs"]
    }
  }
}
```

Run it from the repository root. Tools: `studio_info`, `list_skills`,
`scaffold_game`, `android_build_plan`.

Suggested first prompt for any agent:

> Read AGENTS.md and act as my mobile game studio. Create a new 2D
> Phaser game in src/games/, register it in src/main.ts with a lazy
> import, keep it touch-first at 60 fps, and make sure
> `npm run build` passes.
