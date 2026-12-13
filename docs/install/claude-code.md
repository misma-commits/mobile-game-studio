# Claude Code

Install the studio as a plugin (skills + agents + MCP server):

```bash
claude plugin marketplace add misma-commits/mobile-game-studio
claude plugin install mobile-game-studio@mobile-game-studio
```

Then, inside Claude Code:

- `/mobile-game-studio:create-mobile-game` — create a 2D (Phaser) or
  3D (Three.js) mobile game
- `/mobile-game-studio:build-android-aab` — build and sign the Play
  Store `.aab`
- `/mobile-game-studio:game-studio-team` — run design, engineering, QA
  and release as a coordinated team
- Agents: `game-designer`, `mobile-game-engineer`, `release-manager`
- MCP tools: `studio_info`, `list_skills`, `scaffold_game`,
  `android_build_plan`

For the full studio (app template, Android project, specialist skills (237 external after the AGENTS.md install step)), also clone the repo and open it in Claude Code:

```bash
git clone https://github.com/misma-commits/mobile-game-studio.git
cd mobile-game-studio && claude
```

Claude reads `AGENTS.md` for the studio rules and `.agents/skills/` for
specialist knowledge.
