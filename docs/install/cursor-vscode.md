# Cursor / VS Code

Clone the studio and open the folder — the configs are committed:

```bash
git clone https://github.com/misma-commits/mobile-game-studio.git
```

**Cursor** reads `.cursor/rules/mobile-game-studio.mdc` (studio rules)
and `.cursor/mcp.json` (MCP server). Enable the `mobile-game-studio`
server in Settings → MCP.

**VS Code** (Copilot agent mode) reads
`.github/muse-instructions.md` and `.vscode/mcp.json`. Start the
`mobile-game-studio` server from the MCP panel.

Both get the same MCP tools — `studio_info`, `list_skills`,
`scaffold_game`, `android_build_plan` — and should read `AGENTS.md`
before writing code. The specialist skills (237 external, installed via AGENTS.md; 5 bundled in the plugin) live in `.agents/skills/`.
