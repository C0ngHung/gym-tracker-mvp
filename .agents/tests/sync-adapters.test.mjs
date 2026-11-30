import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { build, check, parseFrontmatter, sync } from '../scripts/sync-adapters.mjs'

const realRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const roots = []

function write(root, path, text) {
  const abs = join(root, path)
  mkdirSync(dirname(abs), { recursive: true })
  writeFileSync(abs, text)
}

/** Minimal valid SSOT. `eol` lets a test write the same sources with CRLF. */
function fixture(eol = '\n') {
  const root = mkdtempSync(join(tmpdir(), 'agents-sync-'))
  roots.push(root)
  const lf = (text) => text.replace(/\n/g, eol)
  write(root, '.agents/skills/alpha/SKILL.md', lf('---\nname: alpha\ndescription: Does alpha things. Use when alpha is needed.\n---\n\n# Alpha\n\nBody.\n'))
  write(root, '.agents/skills/beta/SKILL.md', lf('---\nname: beta\ndescription: "Beta: quoted, with a colon."\ndisable-model-invocation: true\n---\n\n# Beta\n'))
  write(root, '.agents/agents/helper.md', lf('---\nname: helper\ndescription: Helps.\ntools: Read, Grep, Glob, Bash, Edit, Write, ViewCodeItem\nmodel: inherit\nskills: alpha, beta\n---\n\n# Helper\n\nDo the work.\n'))
  write(root, '.agents/rules/ui.md', lf('---\nname: ui\ndescription: UI rule.\ntrigger: glob\nglobs: "src/**/*.tsx, src/**/*.css"\n---\n\n# UI rule\n\nRead DESIGN.md.\n'))
  write(root, '.agents/mcp_config.json', lf('{\n  "mcpServers": {\n    "docs": { "url": "https://example.com/mcp" },\n    "local": { "command": "npx", "args": ["-y", "pkg"] }\n  }\n}\n'))
  write(root, 'AGENTS.md', lf('# Agents\n\nSee [the README](.agents/README.md).\n'))
  write(root, '.agents/README.md', lf('# Toolkit\n'))
  write(root, 'CLAUDE.md', lf('@AGENTS.md\n'))
  return root
}

after(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true })
})

test('parseFrontmatter handles CRLF, quotes, and rejects non-flat YAML', () => {
  const { data, body } = parseFrontmatter('---\r\nname: a\r\ndescription: "x: y"\r\n---\r\n\r\nBody\r\n', 't')
  assert.deepEqual(data, { name: 'a', description: 'x: y' })
  assert.equal(body, 'Body\n')
  assert.throws(() => parseFrontmatter('no frontmatter', 't'), /missing frontmatter/)
  assert.throws(() => parseFrontmatter('---\nname: a\n  nested: b\n---\n', 't'), /unsupported frontmatter line/)
})

test('sync writes every adapter with LF line endings and no errors', () => {
  const root = fixture()
  const result = sync(root)
  assert.deepEqual(result.errors, [])
  for (const path of [
    '.claude/skills/alpha/SKILL.md',
    '.claude/skills/beta/SKILL.md',
    '.claude/agents/helper.md',
    '.github/agents/helper.agent.md',
    '.claude/rules/ui.md',
    '.github/instructions/ui.instructions.md',
    '.mcp.json',
  ]) {
    assert.ok(existsSync(join(root, path)), path)
    assert.equal(readFileSync(join(root, path), 'utf8').includes('\r'), false, `${path} must be LF`)
  }
})

test('CRLF sources produce byte-identical output to LF sources', () => {
  const lfRoot = fixture('\n')
  const crlfRoot = fixture('\r\n')
  const lf = build(lfRoot).files
  const crlf = build(crlfRoot).files
  assert.deepEqual([...crlf.keys()], [...lf.keys()])
  for (const [path, content] of lf) assert.equal(crlf.get(path), content, path)
})

test('skill stubs point at the SSOT and carry the invocation flags', () => {
  const root = fixture()
  sync(root)
  const stub = readFileSync(join(root, '.claude/skills/beta/SKILL.md'), 'utf8')
  assert.match(stub, /^name: beta$/m)
  assert.match(stub, /^description: "Beta: quoted, with a colon\."$/m)
  assert.match(stub, /^disable-model-invocation: true$/m)
  assert.match(stub, /Read `\.agents\/skills\/beta\/SKILL\.md`/)
  assert.doesNotMatch(stub, /# Beta/)
})

test('agents: Claude keeps tool names, Copilot gets aliases, both list skills; unknown tools warn', () => {
  const root = fixture()
  const { files, warnings } = build(root)
  const claude = files.get('.claude/agents/helper.md')
  const copilot = files.get('.github/agents/helper.agent.md')
  assert.match(claude, /^tools: Read, Grep, Glob, Bash, Edit, Write, ViewCodeItem$/m)
  assert.match(claude, /^model: inherit$/m)
  assert.match(copilot, /^tools: \['read', 'search', 'execute', 'edit'\]$/m)
  assert.doesNotMatch(copilot, /^model:/m)
  for (const text of [claude, copilot]) {
    assert.match(text, /- `\.agents\/skills\/alpha\/SKILL\.md`/)
    assert.match(text, /- `\.agents\/skills\/beta\/SKILL\.md`/)
    assert.match(text, /# Helper/)
  }
  assert.ok(warnings.some((w) => w.includes('ViewCodeItem')))
})

test('glob rules become Claude paths and Copilot applyTo', () => {
  const root = fixture()
  const { files } = build(root)
  assert.match(files.get('.claude/rules/ui.md'), /^paths:\n {2}- "src\/\*\*\/\*\.tsx"\n {2}- "src\/\*\*\/\*\.css"$/m)
  assert.match(files.get('.github/instructions/ui.instructions.md'), /^applyTo: "src\/\*\*\/\*\.tsx,src\/\*\*\/\*\.css"$/m)
})

test('mcp: url becomes http, legacy serverUrl is accepted, command becomes stdio', () => {
  const root = fixture()
  write(root, '.agents/mcp_config.json', '{"mcpServers":{"a":{"url":"https://a"},"b":{"serverUrl":"https://b"},"c":{"command":"npx","args":["x"],"env":{"K":"V"}}}}')
  const mcp = JSON.parse(build(root).files.get('.mcp.json'))
  assert.deepEqual(mcp.mcpServers.a, { type: 'http', url: 'https://a' })
  assert.deepEqual(mcp.mcpServers.b, { type: 'http', url: 'https://b' })
  assert.deepEqual(mcp.mcpServers.c, { type: 'stdio', command: 'npx', args: ['x'], env: { K: 'V' } })
})

test('check passes after sync, and detects edits, deletions, and orphans', () => {
  const root = fixture()
  sync(root)
  assert.deepEqual(check(root).problems, [])

  write(root, '.agents/skills/alpha/SKILL.md', '---\nname: alpha\ndescription: Changed description.\n---\n\nBody\n')
  assert.ok(check(root).problems.some((p) => p.startsWith('drift: .claude/skills/alpha/SKILL.md')))
  sync(root)
  assert.deepEqual(check(root).problems, [])

  writeFileSync(join(root, '.claude/agents/helper.md'), 'hand edited\n')
  assert.ok(check(root).problems.some((p) => p.startsWith('drift: .claude/agents/helper.md')))
  sync(root)

  rmSync(join(root, '.mcp.json'))
  assert.ok(check(root).problems.some((p) => p.includes('.mcp.json is missing')))
  sync(root)

  rmSync(join(root, '.agents/skills/beta'), { recursive: true })
  write(root, '.agents/agents/helper.md', '---\nname: helper\ndescription: Helps.\ntools: Read\nmodel: inherit\nskills: alpha\n---\n\n# Helper\n')
  assert.ok(check(root).problems.some((p) => p.startsWith('orphan: .claude/skills/beta/SKILL.md')))
  const result = sync(root)
  assert.deepEqual(result.removed, ['.claude/skills/beta/SKILL.md'])
  assert.equal(existsSync(join(root, '.claude/skills/beta')), false)
  assert.deepEqual(check(root).problems, [])
})

test('hand-written files next to generated ones are never treated as orphans', () => {
  const root = fixture()
  sync(root)
  write(root, '.github/instructions/mine.instructions.md', '---\napplyTo: "**"\n---\n\nHand written.\n')
  assert.deepEqual(check(root).problems, [])
  assert.deepEqual(sync(root).removed, [])
})

test('invalid sources abort sync before anything is written', () => {
  const cases = [
    ['skill name differs from folder', '.agents/skills/alpha/SKILL.md', '---\nname: other\ndescription: x\n---\n', /must equal the folder name/],
    ['skill description too long', '.agents/skills/alpha/SKILL.md', `---\nname: alpha\ndescription: ${'x'.repeat(1025)}\n---\n`, /max 1024/],
    ['non-portable skill key', '.agents/skills/alpha/SKILL.md', '---\nname: alpha\ndescription: x\nversion: 1.0.0\n---\n', /"version" is not portable/],
    ['skill using CLAUDE_SKILL_DIR', '.agents/skills/alpha/SKILL.md', '---\nname: alpha\ndescription: x\n---\n\nSee ${CLAUDE_SKILL_DIR}/a.md\n', /CLAUDE_SKILL_DIR/],
    ['skill using $ARGUMENTS', '.agents/skills/alpha/SKILL.md', '---\nname: alpha\ndescription: x\n---\n\nDo $ARGUMENTS\n', /\$ARGUMENTS/],
    ['agent referencing a missing skill', '.agents/agents/helper.md', '---\nname: helper\ndescription: x\ntools: Read\nskills: nope\n---\n', /skill "nope" does not exist/],
    ['agent name differs from file', '.agents/agents/helper.md', '---\nname: other\ndescription: x\n---\n', /must equal the file name/],
    ['agent with a relative link', '.agents/agents/helper.md', '---\nname: helper\ndescription: x\n---\n\nSee [a](../skills/alpha/SKILL.md)\n', /relative markdown link/],
    ['rule with brace globs', '.agents/rules/ui.md', '---\nname: ui\ntrigger: glob\nglobs: "**/*.{tsx,css}"\n---\n', /brace globs/],
    ['rule with a bad trigger', '.agents/rules/ui.md', '---\nname: ui\ntrigger: sometimes\n---\n', /trigger must be one of/],
    ['mcp server without url or command', '.agents/mcp_config.json', '{"mcpServers":{"x":{}}}', /needs url or command/],
  ]
  for (const [label, path, text, expected] of cases) {
    const root = fixture()
    write(root, path, text)
    const result = sync(root)
    assert.ok(result.errors.some((e) => expected.test(e)), `${label}: ${result.errors.join(' | ')}`)
    assert.deepEqual(result.written, [], label)
    assert.equal(existsSync(join(root, '.claude')), false, `${label}: nothing may be written`)
  }
})

test('check reports broken links, broken @imports, and dangling references to removed files', () => {
  const root = fixture()
  sync(root)
  write(root, 'AGENTS.md', '# Agents\n\nSee [gone](.agents/missing.md) and [ok](.agents/README.md).\n```\n[ignored](nope.md)\n```\n')
  write(root, 'CLAUDE.md', '@NOPE.md\n')
  write(root, '.agents/skills/alpha/extra.md', 'Run python .agents/skills/x/scripts/y.py and read .agents/memory/MEMORY.md\n')
  const problems = check(root).problems
  assert.ok(problems.some((p) => p.includes('AGENTS.md: broken link (.agents/missing.md)')))
  assert.ok(!problems.some((p) => p.includes('nope.md)')), 'links inside code fences are ignored')
  assert.ok(problems.some((p) => p.includes('CLAUDE.md: @import not found (NOPE.md)')))
  assert.ok(problems.some((p) => /extra\.md:1: Python script reference/.test(p)))
  assert.ok(problems.some((p) => /extra\.md:1: removed \.agents path/.test(p)))
})

test('sync-adapters.mjs itself may be referenced by path, but other .agents/scripts paths are dangling', () => {
  const root = fixture()
  sync(root)
  write(root, 'AGENTS.md', '# Agents\n\nRun `.agents/scripts/sync-adapters.mjs`.\n')
  assert.deepEqual(check(root).problems, [])
  write(root, 'AGENTS.md', '# Agents\n\nRun `.agents/scripts/checklist.sh`.\n')
  assert.ok(check(root).problems.some((p) => p.includes('removed .agents/scripts path')))
})

test('the real repository is in sync and free of dangling references', () => {
  const { problems } = check(realRoot)
  assert.deepEqual(problems, [])
})
