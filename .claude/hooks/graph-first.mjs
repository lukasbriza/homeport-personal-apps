#!/usr/bin/env node
// PreToolUse guard: code searches go through the graphify knowledge graph first.
// A rule in CLAUDE.md is advisory and the agent walks past it, so this hook enforces it.
// Applies to the Grep tool and to Bash search commands (grep, rg, ag, ack, git grep, find -name).
// Exit 2 blocks the call and shows stderr to Claude; exit 0 allows. Any error fails open.
//
// Rule: a search is denied until `graphify query|explain|path|affected` ran in this session within
// the last GRAPHIFY_GUARD_WINDOW_MIN minutes (default 15). After GRAPHIFY_GUARD_MAX_DENIALS denials
// in one window (default 2) searches pass, so a broken graph or CLI never deadlocks the session.
// Always allowed: no graph built, a search pinned to one file, a search restricted to non-code
// files, filtering piped output (`cmd | grep x`). Turn off with GRAPHIFY_GUARD=0.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const WINDOW_MS = Number(process.env.GRAPHIFY_GUARD_WINDOW_MIN ?? 15) * 60_000
const MAX_DENIALS = Number(process.env.GRAPHIFY_GUARD_MAX_DENIALS ?? 2)

const NON_CODE = new Set([
  'md', 'mdx', 'markdown', 'txt', 'json', 'jsonc', 'yml', 'yaml', 'toml', 'lock', 'env', 'log',
  'sql', 'css', 'scss', 'html', 'svg', 'xml',
])
const GRAPH_QUERY = /(?:^|[\s;&|(/\\"'])graphify(?:\.exe)?["']?\s+(?:query|explain|path|affected)\b/
const SEARCH_BIN = new Set(['grep', 'egrep', 'fgrep', 'rg', 'ag', 'ack'])
const VALUE_FLAGS = new Set([
  '-e', '-f', '-A', '-B', '-C', '-m', '-g', '-t', '-T', '-d', '--glob', '--type', '--type-not',
  '--include', '--exclude', '--max-count', '--context', '--after-context', '--before-context',
])

const extensionOf = (value) => /\.([A-Za-z0-9]+)$/.exec(value)?.[1]?.toLowerCase()
const hasGlob = (value) => /[*?[\]{}]/.test(value)
const isSingleFile = (value) => typeof value === 'string' && value.length > 0 && !hasGlob(value) && extensionOf(value) !== undefined

const grepToolIsExempt = (input) => {
  if (isSingleFile(input.path)) return true
  const type = typeof input.type === 'string' ? input.type.toLowerCase() : ''
  if (type && NON_CODE.has(type)) return true
  const globExtension = typeof input.glob === 'string' ? extensionOf(input.glob.replaceAll(/[{}]/g, '')) : undefined
  return globExtension !== undefined && NON_CODE.has(globExtension)
}

// Split on `&&`, `||`, `;` and newlines, not on a single `|`: a pipe filters output of another command.
const segmentsOf = (command) => command.split(/&&|\|\||;|\r?\n/).map((part) => part.trim()).filter(Boolean)

const tokensOf = (segment) =>
  [...segment.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3])

const withoutLeadingAssignments = (tokens) => {
  let index = 0
  while (index < tokens.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(tokens[index])) index += 1
  return tokens.slice(index)
}

const bashSegmentIsUnscopedSearch = (segment) => {
  const [first, ...rest] = withoutLeadingAssignments(tokensOf(segment))
  if (first === undefined) return false
  const bin = first.replaceAll('\\', '/').split('/').pop()?.replace(/\.exe$/, '')

  if (bin === 'find') return rest.some((token) => ['-name', '-iname', '-path', '-regex'].includes(token))

  const args = bin === 'git' && rest[0] === 'grep' ? rest.slice(1) : SEARCH_BIN.has(bin ?? '') ? rest : undefined
  if (args === undefined) return false

  const positional = []
  for (let index = 0; index < args.length; index += 1) {
    const token = args[index]
    if (token.startsWith('-')) {
      if (VALUE_FLAGS.has(token)) index += 1
    } else {
      positional.push(token)
    }
  }
  const paths = positional.slice(1) // first positional is the pattern
  return !(paths.length > 0 && paths.every((path) => isSingleFile(path)))
}

const graphBinaryHint = () => {
  const binary = join(homedir(), '.local', 'bin', process.platform === 'win32' ? 'graphify.exe' : 'graphify')
  return existsSync(binary)
    ? `If \`graphify\` is not found in the shell, call it by path: ${binary.replaceAll('\\', '/')}\n`
    : ''
}

/** Pure decision. `state` is { queriedAt?, windowStart?, denials? }; returns the next state. */
export const decide = ({ payload, state, now, graphExists, disabled = false }) => {
  const next = { ...state }
  if (disabled || !graphExists) return { action: 'allow', state: next }

  const tool = payload?.tool_name
  const input = payload?.tool_input ?? {}

  if (tool === 'Bash' && typeof input.command === 'string' && GRAPH_QUERY.test(input.command)) {
    return { action: 'allow', state: { ...next, queriedAt: now, denials: 0, windowStart: now } }
  }

  const isSearch =
    tool === 'Grep'
      ? !grepToolIsExempt(input)
      : tool === 'Bash' && typeof input.command === 'string' && segmentsOf(input.command).some((s) => bashSegmentIsUnscopedSearch(s))
  if (!isSearch) return { action: 'allow', state: next }

  if (next.queriedAt !== undefined && now - next.queriedAt <= WINDOW_MS) return { action: 'allow', state: next }

  if (next.windowStart === undefined || now - next.windowStart > WINDOW_MS) {
    next.windowStart = now
    next.denials = 0
  }
  if ((next.denials ?? 0) >= MAX_DENIALS) return { action: 'allow', state: next }

  next.denials = (next.denials ?? 0) + 1
  const message =
    `Search blocked (${next.denials}/${MAX_DENIALS}): the knowledge graph is built, ask it first.\n` +
    'Run one of these (code only, no token cost), then use Grep/Read on the files it points to:\n' +
    '  graphify query "<question about the code>"\n' +
    '  graphify explain <Node>\n' +
    '  graphify affected <Node>\n' +
    '  graphify path <A> <B>\n' +
    graphBinaryHint() +
    'A search pinned to one file, or limited to non-code files (md, json, yaml, sql, css), is allowed as is.\n' +
    'After a graph query this guard stays quiet for ' +
    `${Math.round(WINDOW_MS / 60_000)} minutes. Turn off: GRAPHIFY_GUARD=0.`
  return { action: 'deny', message, state: next }
}

const readStdin = () => {
  try {
    return readFileSync(0, 'utf8')
  } catch {
    return ''
  }
}

const main = () => {
  let payload
  try {
    payload = JSON.parse(readStdin())
  } catch {
    return 0 // no/invalid payload: don't block
  }

  const projectDir = process.env.CLAUDE_PROJECT_DIR ?? payload?.cwd ?? process.cwd()
  const stateDir = process.env.GRAPHIFY_GUARD_STATE_DIR ?? join(tmpdir(), 'claude-graph-first')
  const key = createHash('sha1').update(`${projectDir}|${payload?.session_id ?? 'no-session'}`).digest('hex')
  const stateFile = join(stateDir, `${key}.json`)

  let state = {}
  try {
    state = JSON.parse(readFileSync(stateFile, 'utf8'))
  } catch {
    state = {}
  }

  const result = decide({
    payload,
    state,
    now: Date.now(),
    graphExists: existsSync(join(projectDir, 'graphify-out', 'graph.json')),
    disabled: process.env.GRAPHIFY_GUARD === '0',
  })

  try {
    mkdirSync(stateDir, { recursive: true })
    writeFileSync(stateFile, JSON.stringify(result.state))
  } catch {
    // state is best effort
  }

  if (result.action === 'deny') {
    console.error(result.message)
    return 2
  }
  return 0
}

if (process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1])) {
  try {
    process.exit(main())
  } catch {
    process.exit(0) // fail open
  }
}
