@AGENTS.md

## Claude Code notes

- Project guidance is in `AGENTS.md` (imported above); do not duplicate it here.
- Skills and subagents are generated into `.claude/skills/` and `.claude/agents/` from `.agents/`. Edit the source in `.agents/`, then run `npm run agents:sync`.
- A `PreToolUse` hook (`.claude/settings.json`) runs `.agents/hooks/guard-command.mjs` on `Bash` and `PowerShell` and blocks clearly destructive commands (exit code 2).
- The `context7` MCP server is declared in `.mcp.json`; Claude Code asks for approval the first time it is used.
