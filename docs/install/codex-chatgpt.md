# Codex / ChatGPT

Codex reads `AGENTS.md` at the repo root and the specialist skills (237 external, installed via AGENTS.md; 4 bundled in the plugin) in
`.agents/skills/` automatically. Just clone and start:

```bash
git clone https://github.com/misma-commits/mobile-game-studio.git
cd mobile-game-studio
codex
```

## Add the MCP server

The repo ships `.codex/config.toml` with the studio MCP server already
declared. If your Codex version needs it in the global config instead,
add this to `~/.codex/config.toml`:

```toml
[mcp_servers.mobile-game-studio]
command = "node"
args = ["mcp-server/server.mjs"]
```

Run Codex from the repository root so the relative path resolves. The
tools `studio_info`, `list_skills`, `scaffold_game` and
`android_build_plan` become available to the agent.

In ChatGPT, connect the same server through **Settings → Connectors →
Add MCP server** (where available on your plan), or paste `AGENTS.md`
into a Project's instructions so the model follows the studio rules.
