#!/usr/bin/env node
// Generates the per-tool adapters from the SSOT in `.agents/` and checks them for drift.
//
//   node .agents/scripts/sync-adapters.mjs           write adapters (fails first if the SSOT is invalid)
//   node .agents/scripts/sync-adapters.mjs --check   verify only: validation, drift, orphans, links, dangling refs
//
// SSOT                          ->  generated
//   .agents/agents/<n>.md       ->  .claude/agents/<n>.md, .github/agents/<n>.agent.md
//   .agents/skills/<n>/SKILL.md ->  .claude/skills/<n>/SKILL.md  (pointer stub; Antigravity, Codex, Cursor and
//                                   Copilot read .agents/skills natively)
//   .agents/rules/<n>.md        ->  .claude/rules/<n>.md, .github/instructions/<n>.instructions.md  (glob rules)
//   .agents/mcp_config.json     ->  .mcp.json  (Claude Code and Copilot)
//
// Dependency-free (Node built-ins only). Input is read CRLF-tolerant; output is always LF.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, posix, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_DESCRIPTION = 1024
const GENERATED_MARK = 'GENERATED from'
const TRIGGERS = ['always_on', 'model_decision', 'glob', 'manual']

const SKILL_KEYS = ['name', 'description', 'disable-model-invocation', 'user-invocable']
const AGENT_KEYS = ['name', 'description', 'tools', 'model', 'skills']
const RULE_KEYS = ['name', 'description', 'trigger', 'globs']

/** Claude tool name -> Copilot tool alias. Unknown names are dropped with a warning. */
const COPILOT_TOOLS = {
  Read: 'read',
  Edit: 'edit',
  Write: 'edit',
  MultiEdit: 'edit',
  Grep: 'search',
  Glob: 'search',
  Bash: 'execute',
  PowerShell: 'execute',
  Agent: 'agent',
  Task: 'agent',
  WebFetch: 'web',
  WebSearch: 'web',
  TodoWrite: 'todo',
}

/** References that must not exist anywhere in the toolkit after the AG Kit prune. */
const DANGLING = [
  [/\.agents\/(?:agent|memory|workflows|antigravity|manifest)\b/, 'removed .agents path'],
  [/\.agents\/scripts\/(?!sync-adapters\.mjs)/, 'removed .agents/scripts path'],
  [/antigravity\.json|manifest(?:\.lock)?\.json|\.ag-kit|DEPENDENCY_GRAPH/, 'removed AG Kit registry file'],
  [/\.py\b|checklist\.py|verify_all/, 'Python script reference'],
  [/@\[skills\//, 'AG Kit @[skills/...] syntax'],
  [/backend-specialist|mobile-developer/, 'removed agent'],
  [/check:agents|MIGRATION\.md|CODEBASE\.md|YOUR_API_KEY|serverUrl/, 'dead or legacy reference'],
]
const SHARED_FORBIDDEN = [
  [/\$\{CLAUDE_SKILL_DIR\}/, '${CLAUDE_SKILL_DIR} resolves to the stub folder, not the SSOT'],
  [/\$ARGUMENTS/, '$ARGUMENTS is not portable across tools'],
]

const toPosix = (p) => p.split(sep).join('/')
const normalize = (text) => text.replace(/\r\n/g, '\n')
const readText = (path) => normalize(readFileSync(path, 'utf8'))

/** Minimal frontmatter parser: flat `key: value` lines only. Anything else is an error. */
export function parseFrontmatter(text, label) {
  const src = normalize(text)
  if (!src.startsWith('---\n')) throw new Error(`${label}: missing frontmatter`)
  const end = src.indexOf('\n---\n', 4)
  if (end < 0) throw new Error(`${label}: unterminated frontmatter`)
  const data = {}
  for (const line of src.slice(4, end).split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const match = /^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/.exec(line)
    if (!match) throw new Error(`${label}: unsupported frontmatter line "${line}" (flat key: value only)`)
    let value = match[2].trim()
    if (value.startsWith('"')) {
      try {
        value = JSON.parse(value)
      } catch {
        throw new Error(`${label}: bad double-quoted value for "${match[1]}"`)
      }
    } else if (value.startsWith("'") && value.endsWith("'") && value.length >= 2) {
      value = value.slice(1, -1)
    }
    data[match[1]] = value
  }
  return { data, body: src.slice(end + 5).replace(/^\n+/, '') }
}

const yamlString = (value) => JSON.stringify(value)
const csv = (value) => (value ? value.split(',').map((s) => s.trim()).filter(Boolean) : [])
const stripCode = (md) => md.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '')

function listDirs(path) {
  return existsSync(path) ? readdirSync(path, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : []
}
function listFiles(path, suffix) {
  return existsSync(path) ? readdirSync(path).filter((f) => f.endsWith(suffix)).sort() : []
}
function walk(path, out = []) {
  if (!existsSync(path)) return out
  const stat = statSync(path)
  if (stat.isFile()) {
    out.push(path)
    return out
  }
  for (const entry of readdirSync(path)) {
    if (entry === 'node_modules' || entry === '.git') continue
    walk(join(path, entry), out)
  }
  return out
}

function checkKeys(data, allowed, label, errors) {
  for (const key of Object.keys(data)) {
    if (!allowed.includes(key)) errors.push(`${label}: frontmatter key "${key}" is not portable (allowed: ${allowed.join(', ')})`)
  }
}

function checkShared(body, label, errors) {
  for (const [pattern, why] of SHARED_FORBIDDEN) {
    if (pattern.test(body)) errors.push(`${label}: ${why}`)
  }
}

/** Reads the SSOT and returns the expected generated files plus any validation errors. */
export function build(root) {
  const errors = []
  const warnings = []
  const files = new Map()
  const agentsDir = join(root, '.agents')

  // Skills
  const skillNames = listDirs(join(agentsDir, 'skills'))
  const skills = new Map()
  for (const dir of skillNames) {
    const label = `.agents/skills/${dir}/SKILL.md`
    const file = join(agentsDir, 'skills', dir, 'SKILL.md')
    if (!existsSync(file)) {
      errors.push(`${label}: missing`)
      continue
    }
    let parsed
    try {
      parsed = parseFrontmatter(readFileSync(file, 'utf8'), label)
    } catch (error) {
      errors.push(error.message)
      continue
    }
    const { data, body } = parsed
    checkKeys(data, SKILL_KEYS, label, errors)
    if (data.name !== dir) errors.push(`${label}: name "${data.name}" must equal the folder name "${dir}"`)
    if (!SKILL_NAME.test(dir) || dir.length > 64) errors.push(`${label}: folder name must be 1-64 chars of [a-z0-9-]`)
    if (!data.description) errors.push(`${label}: description is required`)
    else if (data.description.length > MAX_DESCRIPTION) errors.push(`${label}: description is ${data.description.length} chars (max ${MAX_DESCRIPTION})`)
    checkShared(body, label, errors)
    skills.set(dir, data)
  }

  for (const [name, data] of skills) {
    const lines = ['---', `name: ${name}`, `description: ${yamlString(data.description ?? '')}`]
    for (const key of ['disable-model-invocation', 'user-invocable']) {
      if (data[key] !== undefined) lines.push(`${key}: ${data[key]}`)
    }
    lines.push(
      '---',
      '',
      `<!-- ${GENERATED_MARK} .agents/skills/${name}/SKILL.md by .agents/scripts/sync-adapters.mjs - edit the source, then run \`npm run agents:sync\`. -->`,
      '',
      `Read \`.agents/skills/${name}/SKILL.md\` and follow it exactly. Relative links inside it resolve against \`.agents/skills/${name}/\`.`,
      '',
    )
    files.set(`.claude/skills/${name}/SKILL.md`, lines.join('\n'))
  }

  // Agents
  for (const file of listFiles(join(agentsDir, 'agents'), '.md')) {
    const base = file.slice(0, -3)
    const label = `.agents/agents/${file}`
    let parsed
    try {
      parsed = parseFrontmatter(readFileSync(join(agentsDir, 'agents', file), 'utf8'), label)
    } catch (error) {
      errors.push(error.message)
      continue
    }
    const { data, body } = parsed
    checkKeys(data, AGENT_KEYS, label, errors)
    if (data.name !== base) errors.push(`${label}: name "${data.name}" must equal the file name "${base}"`)
    if (!data.description) errors.push(`${label}: description is required`)
    checkShared(body, label, errors)
    if (/\]\((?!https?:|mailto:|#|\/)[^)]+\)/.test(stripCode(body))) {
      errors.push(`${label}: relative markdown link in an agent body would break in the generated copies`)
    }

    const agentSkills = csv(data.skills)
    for (const skill of agentSkills) {
      if (!skills.has(skill)) errors.push(`${label}: skill "${skill}" does not exist in .agents/skills`)
    }
    const tools = csv(data.tools)
    const copilotTools = []
    for (const tool of tools) {
      const alias = COPILOT_TOOLS[tool]
      if (!alias) warnings.push(`${label}: tool "${tool}" has no Copilot alias; dropped from .github/agents`)
      else if (!copilotTools.includes(alias)) copilotTools.push(alias)
    }

    const skillSection = agentSkills.length
      ? ['Skills: read the `SKILL.md` of each relevant skill below before starting.', '', ...agentSkills.map((s) => `- \`.agents/skills/${s}/SKILL.md\``), '', ''].join('\n')
      : ''
    const mark = `<!-- ${GENERATED_MARK} .agents/agents/${file} by .agents/scripts/sync-adapters.mjs - edit the source, then run \`npm run agents:sync\`. -->`

    const claude = ['---', `name: ${data.name}`, `description: ${yamlString(data.description ?? '')}`]
    if (tools.length) claude.push(`tools: ${tools.join(', ')}`)
    if (data.model) claude.push(`model: ${data.model}`)
    claude.push('---', '', mark, '', skillSection + body)
    files.set(`.claude/agents/${file}`, claude.join('\n'))

    const copilot = ['---', `name: ${data.name}`, `description: ${yamlString(data.description ?? '')}`]
    if (copilotTools.length) copilot.push(`tools: [${copilotTools.map((t) => `'${t}'`).join(', ')}]`)
    copilot.push('---', '', mark, '', skillSection + body)
    files.set(`.github/agents/${base}.agent.md`, copilot.join('\n'))
  }

  // Rules (only glob rules have a per-tool equivalent; always_on content belongs in AGENTS.md)
  for (const file of listFiles(join(agentsDir, 'rules'), '.md')) {
    const base = file.slice(0, -3)
    const label = `.agents/rules/${file}`
    let parsed
    try {
      parsed = parseFrontmatter(readFileSync(join(agentsDir, 'rules', file), 'utf8'), label)
    } catch (error) {
      errors.push(error.message)
      continue
    }
    const { data, body } = parsed
    checkKeys(data, RULE_KEYS, label, errors)
    if (!TRIGGERS.includes(data.trigger)) errors.push(`${label}: trigger must be one of ${TRIGGERS.join(', ')}`)
    if (data.trigger === 'model_decision' && !data.description) errors.push(`${label}: model_decision rules need a description`)
    checkShared(body, label, errors)
    if (/\]\((?!https?:|mailto:|#|\/)[^)]+\)/.test(stripCode(body))) {
      errors.push(`${label}: relative markdown link in a rule body would break in the generated copies`)
    }
    if (data.trigger === 'always_on') {
      warnings.push(`${label}: always_on rules are not adapted (Antigravity reads it natively; put shared instructions in AGENTS.md)`)
    }
    if (data.trigger !== 'glob') continue
    if (!data.globs) {
      errors.push(`${label}: glob rules need globs`)
      continue
    }
    const globs = csv(data.globs)
    if (globs.some((g) => g.includes('{'))) errors.push(`${label}: brace globs are not portable; list each pattern separately`)
    const mark = `<!-- ${GENERATED_MARK} .agents/rules/${file} by .agents/scripts/sync-adapters.mjs - edit the source, then run \`npm run agents:sync\`. -->`
    files.set(
      `.claude/rules/${file}`,
      ['---', 'paths:', ...globs.map((g) => `  - ${yamlString(g)}`), '---', '', mark, '', body].join('\n'),
    )
    files.set(
      `.github/instructions/${base}.instructions.md`,
      ['---', `applyTo: ${yamlString(globs.join(','))}`, ...(data.description ? [`description: ${yamlString(data.description)}`] : []), '---', '', mark, '', body].join('\n'),
    )
  }

  // MCP
  const mcpPath = join(agentsDir, 'mcp_config.json')
  if (existsSync(mcpPath)) {
    try {
      const source = JSON.parse(readText(mcpPath))
      const servers = {}
      for (const [name, server] of Object.entries(source.mcpServers ?? {})) {
        const url = server.url ?? server.serverUrl // serverUrl is the legacy Antigravity key
        if (url) servers[name] = { type: 'http', url, ...(server.headers ? { headers: server.headers } : {}) }
        else if (server.command) servers[name] = { type: 'stdio', command: server.command, ...(server.args ? { args: server.args } : {}), ...(server.env ? { env: server.env } : {}) }
        else errors.push(`.agents/mcp_config.json: server "${name}" needs url or command`)
      }
      files.set('.mcp.json', JSON.stringify({ mcpServers: servers }, null, 2))
    } catch (error) {
      errors.push(`.agents/mcp_config.json: ${error.message}`)
    }
  }

  for (const [path, content] of files) files.set(path, content.replace(/\n*$/, '\n'))
  return { files, errors, warnings, skills: [...skills.keys()] }
}

/** Generated files that exist on disk but are no longer produced (marker-bearing files and whole skill stubs). */
function findOrphans(root, expected) {
  const orphans = []
  const dirs = [
    ['.claude/agents', (f) => f.endsWith('.md')],
    ['.claude/rules', (f) => f.endsWith('.md')],
    ['.github/agents', (f) => f.endsWith('.agent.md')],
    ['.github/instructions', (f) => f.endsWith('.instructions.md')],
  ]
  for (const [dir, match] of dirs) {
    for (const file of listFiles(join(root, dir), '')) {
      const rel = `${dir}/${file}`
      if (!match(file) || expected.has(rel)) continue
      if (readText(join(root, rel)).includes(GENERATED_MARK)) orphans.push(rel)
    }
  }
  for (const name of listDirs(join(root, '.claude/skills'))) {
    const rel = `.claude/skills/${name}/SKILL.md`
    const path = join(root, rel)
    if (!expected.has(rel) && existsSync(path) && readText(path).includes(GENERATED_MARK)) orphans.push(rel)
  }
  return orphans
}

/** Relative markdown links must resolve; `@path` imports in CLAUDE.md must exist. */
function checkLinks(root, mdFiles) {
  const problems = []
  for (const file of mdFiles) {
    const text = readText(file)
    const from = dirname(file)
    for (const match of stripCode(text).matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = match[1].split('#')[0]
      if (!target || /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(target)) continue
      if (!existsSync(resolve(from, decodeURIComponent(target)))) {
        problems.push(`${toPosix(relative(root, file))}: broken link (${match[1]})`)
      }
    }
    if (posix.basename(toPosix(file)) === 'CLAUDE.md') {
      for (const line of text.split('\n')) {
        const imp = /^@(\S+)\s*$/.exec(line)
        if (imp && !existsSync(resolve(from, imp[1]))) problems.push(`${toPosix(relative(root, file))}: @import not found (${imp[1]})`)
      }
    }
  }
  return problems
}

function toolkitFiles(root) {
  const selfFiles = new Set(['.agents/scripts/sync-adapters.mjs'])
  const out = []
  for (const entry of ['.agents', '.claude', '.github', 'AGENTS.md', 'CLAUDE.md', '.mcp.json', '.gitattributes']) {
    for (const file of walk(join(root, entry))) {
      const rel = toPosix(relative(root, file))
      if (selfFiles.has(rel) || rel.startsWith('.agents/tests/')) continue
      out.push(file)
    }
  }
  return out
}

function scanDangling(root, files) {
  const problems = []
  for (const file of files) {
    const rel = toPosix(relative(root, file))
    if (rel === '.agents/skills/design-spec/collection.md') continue // external catalogue of third-party links
    const lines = readText(file).split('\n')
    lines.forEach((line, i) => {
      for (const [pattern, why] of DANGLING) {
        if (pattern.test(line)) problems.push(`${rel}:${i + 1}: ${why} (${pattern.exec(line)[0]})`)
      }
    })
  }
  return problems
}

export function check(root) {
  const { files, errors, warnings } = build(root)
  const problems = [...errors]
  for (const [path, content] of files) {
    const abs = join(root, path)
    if (!existsSync(abs)) problems.push(`drift: ${path} is missing (run npm run agents:sync)`)
    else if (readText(abs) !== content) problems.push(`drift: ${path} differs from its source (run npm run agents:sync)`)
  }
  for (const orphan of findOrphans(root, files)) problems.push(`orphan: ${orphan} has no source (run npm run agents:sync)`)
  const scope = toolkitFiles(root)
  problems.push(...checkLinks(root, scope.filter((f) => f.endsWith('.md'))))
  problems.push(...scanDangling(root, scope))
  return { problems, warnings, generated: files.size }
}

export function sync(root) {
  const { files, errors, warnings } = build(root)
  if (errors.length) return { errors, warnings, written: [], removed: [] }
  const written = []
  for (const [path, content] of files) {
    const abs = join(root, path)
    if (existsSync(abs) && readText(abs) === content) continue
    mkdirSync(dirname(abs), { recursive: true })
    writeFileSync(abs, content)
    written.push(path)
  }
  const removed = []
  for (const orphan of findOrphans(root, files)) {
    rmSync(join(root, orphan))
    removed.push(orphan)
    const dir = dirname(join(root, orphan))
    if (orphan.startsWith('.claude/skills/') && readdirSync(dir).length === 0) rmSync(dir, { recursive: true })
  }
  return { errors, warnings, written, removed }
}

function main(argv) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
  if (argv.includes('--check')) {
    const { problems, warnings, generated } = check(root)
    for (const w of warnings) console.warn(`warning: ${w}`)
    if (problems.length) {
      for (const p of problems) console.error(`error: ${p}`)
      console.error(`\nagents:check failed with ${problems.length} problem(s).`)
      return 1
    }
    console.log(`agents:check ok (${generated} generated files in sync).`)
    return 0
  }
  const { errors, warnings, written, removed } = sync(root)
  for (const w of warnings) console.warn(`warning: ${w}`)
  if (errors.length) {
    for (const e of errors) console.error(`error: ${e}`)
    console.error('\nagents:sync aborted: fix the SSOT first. Nothing was written.')
    return 1
  }
  for (const p of written) console.log(`wrote   ${p}`)
  for (const p of removed) console.log(`removed ${p}`)
  console.log(written.length || removed.length ? '\nagents:sync done.' : 'agents:sync: already up to date.')
  return 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2))
}
