import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { detectRuntime, evaluateCommand, extractCommand, run } from '../hooks/guard-command.mjs'

const agentsDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const script = join(agentsDir, 'hooks', 'guard-command.mjs')

const BLOCKED = ['rm -rf /', 'rm -fr /*', 'sudo rm -rf /', 'mkfs.ext4 /dev/sda1', 'dd if=/dev/zero of=/dev/sda', 'format C:', 'Remove-Item -Recurse -Force C:\\']
const ALLOWED = ['rm -rf dist', 'rm -rf node_modules', 'npm test', 'npx vitest run src/domain', 'git status', 'Remove-Item -Recurse -Force .\\dist']

const claude = (command, tool = 'Bash') => ({ tool_name: tool, tool_input: { command } })
const antigravity = (CommandLine) => ({ toolCall: { name: 'run_command', args: { CommandLine } } })
const copilot = (command) => ({ toolName: 'bash', toolArgs: { command } })

function spawn(payload, cwd = process.cwd(), entry = script) {
  const input = typeof payload === 'string' ? payload : JSON.stringify(payload)
  return spawnSync(process.execPath, [entry], { input, cwd, encoding: 'utf8' })
}

test('evaluateCommand blocks destructive commands and allows normal cleanup', () => {
  for (const command of BLOCKED) assert.equal(evaluateCommand(command).allowed, false, command)
  for (const command of ALLOWED) assert.equal(evaluateCommand(command).allowed, true, command)
})

test('extractCommand reads every runtime payload shape', () => {
  assert.equal(extractCommand(claude('npm test')), 'npm test')
  assert.equal(extractCommand(claude('npm test', 'PowerShell')), 'npm test')
  assert.equal(extractCommand(antigravity('npm test')), 'npm test')
  assert.equal(extractCommand(copilot('npm test')), 'npm test')
  assert.equal(extractCommand({}), '')
  assert.equal(extractCommand(null), '')
})

test('detectRuntime keys off toolCall', () => {
  assert.equal(detectRuntime(antigravity('x')), 'antigravity')
  assert.equal(detectRuntime(claude('x')), 'claude')
  assert.equal(detectRuntime(null), 'claude')
})

test('Claude / Copilot payloads: block exits 2 with the reason on stderr, allow is silent', () => {
  for (const make of [claude, copilot, (c) => claude(c, 'PowerShell')]) {
    for (const command of BLOCKED) {
      const result = run(JSON.stringify(make(command)))
      assert.equal(result.code, 2, command)
      assert.equal(result.stdout, '', command)
      assert.match(result.stderr, /Blocked by guard-command/, command)
    }
    for (const command of ALLOWED) {
      assert.deepEqual(run(JSON.stringify(make(command))), { stdout: '', stderr: '', code: 0 }, command)
    }
  }
})

test('Antigravity payloads: stdout is always exactly one JSON object and exit is 0', () => {
  for (const command of BLOCKED) {
    const { stdout, stderr, code } = run(JSON.stringify(antigravity(command)))
    assert.equal(code, 0, command)
    assert.equal(stderr, '', command)
    assert.equal(stdout.endsWith('\n') && !stdout.slice(0, -1).includes('\n'), true, 'one line')
    const parsed = JSON.parse(stdout)
    assert.equal(parsed.decision, 'deny', command)
    assert.match(parsed.reason, /guard-command/)
  }
  const allowShapes = [antigravity('npm test'), { toolCall: { name: 'run_command', args: {} } }, { toolCall: { name: 'view_file' } }, { toolCall: {} }]
  for (const payload of allowShapes) {
    const { stdout, code } = run(JSON.stringify(payload))
    assert.equal(code, 0)
    assert.deepEqual(JSON.parse(stdout), { decision: 'allow' })
    assert.equal(stdout, '{"decision":"allow"}\n')
  }
})

test('unparseable, empty, or non-object payloads fail open with no stdout', () => {
  for (const raw of ['', 'not json', '{', 'null', '42', '"rm -rf /"']) {
    const { stdout, code } = run(raw)
    assert.equal(code, 0, raw)
    assert.equal(stdout, '', raw)
  }
})

test('spawned process: entry guard fires and exit codes are real (regression: silent no-op on Windows)', () => {
  const blocked = spawn(claude('rm -rf /'))
  assert.equal(blocked.status, 2)
  assert.match(blocked.stderr, /unix-root-delete/)

  const allowed = spawn(claude('npm test'))
  assert.equal(allowed.status, 0)
  assert.equal(allowed.stdout, '')
})

test('spawned process from .agents/ with the relative path used in hooks.json (Antigravity cwd)', () => {
  const denied = spawn(antigravity('rm -rf /'), agentsDir, './hooks/guard-command.mjs')
  assert.equal(denied.status, 0)
  assert.equal(JSON.parse(denied.stdout).decision, 'deny')

  const allowed = spawn(antigravity('npm test'), agentsDir, './hooks/guard-command.mjs')
  assert.equal(allowed.status, 0)
  assert.equal(allowed.stdout, '{"decision":"allow"}\n')
})

test('spawned process: garbage and empty stdin exit 0', () => {
  assert.equal(spawn('not json').status, 0)
  assert.equal(spawn('').status, 0)
  assert.equal(spawn('').stdout, '')
})
