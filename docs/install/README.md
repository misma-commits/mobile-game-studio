# Install the Mobile Game Studio in your AI environment

One studio, every agent. The same skills, agents and MCP server work in
Claude Code, Codex / ChatGPT, Antigravity, Cursor, VS Code, Manus and any
other MCP-capable tool.

| Environment | Guide | What you get |
|---|---|---|
| **Claude Code** | [claude-code.md](claude-code.md) | Plugin: skills + agents + MCP, one-command install |
| **Codex / ChatGPT** | [codex-chatgpt.md](codex-chatgpt.md) | `AGENTS.md` + skills (5 bundled + 237 external in `.agents/skills/` after install) + MCP |
| **Antigravity** | [antigravity.md](antigravity.md) | Rules + skills + MCP |
| **Cursor / VS Code** | [cursor-vscode.md](cursor-vscode.md) | Rules + MCP config committed in the repo |
| **Manus & others** | [manus-and-others.md](manus-and-others.md) | Clone the repo and point the agent at `AGENTS.md` + MCP |

Start by cloning the studio:

```bash
git clone https://github.com/misma-commits/mobile-game-studio.git
cd mobile-game-studio
npm install
npm run dev
```

Every agent should read [`AGENTS.md`](../../AGENTS.md) first — it is the
studio rulebook (stack, performance budget, release process).
