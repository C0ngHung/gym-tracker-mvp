# `.agents/` - shared AI toolkit

The single source of truth (SSOT) for AI tooling in this repo. Project instructions live in the root [AGENTS.md](../AGENTS.md); this folder holds the skills, agents, rules, hook, and MCP config that every tool shares.

Originally installed from AG Kit; it is now a project-owned toolkit pruned to what this Vite + React PWA needs. There is no upstream registry, lock file, or version to keep in sync.

## Layout

```
.agents/
├── skills/<name>/SKILL.md      task knowledge (14 skills)
├── agents/<name>.md            specialist roles (frontend, test, debugger, performance)
├── rules/design-rules.md       path-scoped rule: read DESIGN.md before touching UI
├── hooks/guard-command.mjs     PreToolUse guard against destructive shell commands
├── hooks.json                  hook registration for Antigravity
├── mcp_config.json             MCP servers (context7), no secrets
├── scripts/sync-adapters.mjs   generates and checks the per-tool adapters
└── tests/                      Node tests for the hook and the generator
```

## Who reads what

| Tool | Instructions | Skills | Agents | Path rule | Hook | MCP |
|---|---|---|---|---|---|---|
| Claude Code | `CLAUDE.md` (imports `AGENTS.md`) | `.claude/skills` (generated stubs) | `.claude/agents` | `.claude/rules` | `.claude/settings.json` | `.mcp.json` |
| GitHub Copilot | `AGENTS.md` | `.agents/skills` (also sees `.claude/skills`) | `.github/agents` | `.github/instructions` | `.claude/settings.json` (Copilot CLI) | `.mcp.json` |
| Antigravity | `AGENTS.md` | `.agents/skills` | none | `.agents/rules` | `.agents/hooks.json` | `.agents/mcp_config.json` |
| Codex, Cursor | `AGENTS.md` | `.agents/skills` | none | none | none | none |

Everything generated is marked `GENERATED` and must not be edited by hand.

## Editing workflow

1. Edit the source here (a skill, an agent, a rule, or `mcp_config.json`).
2. `npm run agents:sync` regenerates `.claude/`, `.github/` and `.mcp.json`.
3. `npm run agents:check` must pass (it also runs in a fresh checkout). It verifies:
   - frontmatter is portable (see below) and every agent's `skills:` exist
   - generated files match their source, with no orphans
   - relative markdown links resolve
   - no references to removed AG Kit files remain
4. `npm run agents:test` runs the hook and generator tests.

### Portable frontmatter

| File | Allowed keys |
|---|---|
| Skill `SKILL.md` | `name` (must equal the folder name), `description` (at most 1024 chars, say what it does and when to use it), optional `disable-model-invocation`, `user-invocable` |
| Agent `.md` | `name` (must equal the file name), `description`, `tools` (Claude tool names), `model`, `skills` (comma-separated skill names) |
| Rule `.md` | `name`, `description`, `trigger` (`always_on`, `model_decision`, `glob`, `manual`), `globs` (comma-separated, no braces) |

Do not use `${CLAUDE_SKILL_DIR}` or `$ARGUMENTS` in shared files; they are not portable.

## Safety hook

`hooks/guard-command.mjs` blocks only high-confidence destructive commands (deleting a filesystem root, formatting a drive, overwriting a raw disk). It does not replace each tool's permission prompts and is not a sandbox. Normal cleanup such as deleting `dist/` is allowed.

- Claude Code and Copilot CLI: a block prints the reason on stderr and exits with code 2.
- Antigravity: the hook always prints exactly one JSON object (`{"decision":"allow"}` or `{"decision":"deny",...}`) and exits 0.
- An unparseable or unknown payload is allowed (fail open), because Copilot CLI denies the tool call on any non-zero exit.

Test it by hand:

```bash
printf '%s' '{"tool_name":"Bash","tool_input":{"command":"rm -rf /"}}' | node .agents/hooks/guard-command.mjs; echo $?
```

## MCP

`mcp_config.json` declares `context7` (up-to-date library docs) over its remote endpoint, with no key committed. The generator writes the same servers to `.mcp.json`. If you need a higher rate limit, add an API key as a header in your own user-scope MCP config, never in these files.
