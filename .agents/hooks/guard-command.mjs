#!/usr/bin/env node
// Cross-runtime PreToolUse guard that blocks clearly destructive shell commands.
// Runtimes (detected from the payload shape):
//   Antigravity       {"toolCall":{"name","args":{"CommandLine"}}}  -> JSON on stdout, exit 0 (allow or deny)
//   Claude Code, Copilot CLI {"tool_name","tool_input":{"command"}}   -> block: reason on stderr, exit 2; allow: silent, exit 0
// Any parse error, empty stdin or unknown shape fails open (exit 0): Copilot CLI denies the tool call on
// any non-zero exit, so a crashing guard would block every shell command.

import { pathToFileURL } from 'node:url'

const MAX_PAYLOAD_BYTES = 1024 * 1024

const BLOCK_RULES = [
  {
    id: 'unix-root-delete',
    pattern: /(?:^|[;&|]\s*)(?:sudo\s+)?rm\s+(?:-[A-Za-z]*r[A-Za-z]*f[A-Za-z]*|-[A-Za-z]*f[A-Za-z]*r[A-Za-z]*)\s+(?:--\s+)?\/(?:\*|\s|$)/i,
    message: 'recursive deletion of the filesystem root',
  },
  {
    id: 'filesystem-format',
    pattern: /(?:^|[;&|]\s*)(?:sudo\s+)?mkfs(?:\.[A-Za-z0-9_-]+)?\b/i,
    message: 'filesystem formatting command',
  },
  {
    id: 'raw-disk-overwrite',
    pattern: /\bdd\b[^\n]*\bof=\/dev\/(?:sd|nvme|vd|xvd)[A-Za-z0-9_-]*/i,
    message: 'raw disk overwrite',
  },
  {
    id: 'windows-drive-format',
    pattern: /(?:^|[;&|]\s*)format(?:\.com)?\s+[A-Za-z]:/i,
    message: 'Windows drive format',
  },
  {
    id: 'windows-root-delete',
    pattern: /remove-item\b[^\n]*-(?:recurse|r)\b[^\n]*-(?:force|fo)\b[^\n]*(?:[A-Za-z]:\\(?:\s|$)|[A-Za-z]:\\\*)/i,
    message: 'recursive deletion of a Windows drive root',
  },
]

function firstString(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

/** Antigravity payloads carry `toolCall`; everything else is treated as Claude Code / Copilot. */
export function detectRuntime(payload) {
  return payload && typeof payload === 'object' && payload.toolCall ? 'antigravity' : 'claude'
}

export function extractCommand(payload) {
  if (!payload || typeof payload !== 'object') return ''
  const call = payload.toolCall?.args ?? {}
  const input = payload.tool_input ?? payload.toolInput ?? {}
  const args = payload.toolArgs ?? payload.tool_args ?? {}
  return firstString(
    call.CommandLine,
    call.commandLine,
    call.command,
    input.command,
    input.cmd,
    args.command,
    args.CommandLine,
    payload.command,
  )
}

export function evaluateCommand(command) {
  for (const rule of BLOCK_RULES) {
    if (rule.pattern.test(command)) {
      return { allowed: false, rule: rule.id, reason: rule.message }
    }
  }
  return { allowed: true, rule: null, reason: 'no destructive command pattern matched' }
}

/**
 * Pure core: raw stdin text in, { stdout, stderr, code } out. No I/O, so tests can call it directly.
 * Contract: for Antigravity stdout is always exactly one JSON object; diagnostics go to stderr only.
 */
export function run(raw) {
  let payload
  try {
    payload = JSON.parse(raw || '')
  } catch {
    return { stdout: '', stderr: 'guard-command: unparseable hook payload; allowing the call.\n', code: 0 }
  }
  if (!payload || typeof payload !== 'object') {
    return { stdout: '', stderr: 'guard-command: unknown hook payload shape; allowing the call.\n', code: 0 }
  }

  const runtime = detectRuntime(payload)
  const command = extractCommand(payload)
  const result = command ? evaluateCommand(command) : { allowed: true, rule: null, reason: 'no command in payload' }

  if (runtime === 'antigravity') {
    const decision = result.allowed
      ? { decision: 'allow' }
      : { decision: 'deny', reason: `Blocked by guard-command (${result.rule}): ${result.reason}.` }
    return { stdout: `${JSON.stringify(decision)}\n`, stderr: '', code: 0 }
  }

  if (!result.allowed) {
    return { stdout: '', stderr: `Blocked by guard-command (${result.rule}): ${result.reason}.\n`, code: 2 }
  }
  return { stdout: '', stderr: '', code: 0 }
}

function readStdin() {
  return new Promise((resolve, reject) => {
    let input = ''
    process.stdin.setEncoding('utf8')
    process.stdin.on('data', (chunk) => {
      input += chunk
      if (input.length > MAX_PAYLOAD_BYTES) reject(new Error('hook payload exceeds 1 MiB'))
    })
    process.stdin.on('end', () => resolve(input))
    process.stdin.on('error', reject)
  })
}

async function main() {
  let raw
  try {
    raw = await readStdin()
  } catch (error) {
    process.stderr.write(`guard-command: ${error.message}; allowing the call.\n`)
    return 0
  }
  const { stdout, stderr, code } = run(raw)
  if (stdout) process.stdout.write(stdout)
  if (stderr) process.stderr.write(stderr)
  return code
}

// pathToFileURL handles Windows drive letters and URL-encoding; a `file://${argv[1]}` comparison does not.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main()
}
