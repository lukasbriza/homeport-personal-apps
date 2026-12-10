// Run: node --test .claude/hooks/graph-first.test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { decide } from './graph-first.mjs'

const NOW = 1_000_000_000
const grep = (input) => ({ tool_name: 'Grep', tool_input: input })
const bash = (command) => ({ tool_name: 'Bash', tool_input: { command } })
const run = (payload, state = {}, extra = {}) => decide({ payload, state, now: NOW, graphExists: true, ...extra })
const action = (payload, state, extra) => run(payload, state, extra).action

describe('allowed without a graph query', () => {
  test('no graph built', () => assert.equal(action(grep({ pattern: 'foo' }), {}, { graphExists: false }), 'allow'))
  test('disabled by GRAPHIFY_GUARD=0', () => assert.equal(action(grep({ pattern: 'foo' }), {}, { disabled: true }), 'allow'))
  test('other tools', () => assert.equal(action({ tool_name: 'Read', tool_input: { file_path: 'a.ts' } }), 'allow'))
  test('Grep pinned to one file', () => assert.equal(action(grep({ pattern: 'foo', path: 'src/a.ts' })), 'allow'))
  test('Grep limited to markdown by glob', () => assert.equal(action(grep({ pattern: 'foo', glob: '*.md' })), 'allow'))
  test('Grep limited to json by type', () => assert.equal(action(grep({ pattern: 'foo', type: 'json' })), 'allow'))
  test('plain commands', () => {
    for (const command of ['pnpm test', 'ls -la', 'git status', 'cat src/a.ts', 'pnpm build 2>&1 | tail -50']) {
      assert.equal(action(bash(command)), 'allow', command)
    }
  })
  test('filtering piped output', () => {
    assert.equal(action(bash('pnpm test 2>&1 | grep FAIL')), 'allow')
    assert.equal(action(bash('git log --oneline | rg fix')), 'allow')
  })
  test('Bash grep pinned to files', () => {
    assert.equal(action(bash('grep -n foo src/a.ts')), 'allow')
    assert.equal(action(bash('rg -e foo src/a.ts src/b.ts')), 'allow')
  })
})

describe('denied until the graph is asked', () => {
  test('Grep over the repo', () => {
    const result = run(grep({ pattern: 'foo' }))
    assert.equal(result.action, 'deny')
    assert.match(result.message, /graphify query/)
    assert.match(result.message, /1\/2/)
  })
  test('Grep over a directory with a code glob', () => assert.equal(action(grep({ pattern: 'foo', path: 'src', glob: '*.ts' })), 'deny'))
  test('Bash search commands', () => {
    for (const command of [
      'rg foo',
      'grep -rn foo .',
      'grep -rn foo src',
      'git grep foo',
      'find . -name "*.ts"',
      'cd apps/x && rg "createUser" --glob "*.ts"',
      'FORCE_COLOR=0 rg foo',
    ]) {
      assert.equal(action(bash(command)), 'deny', command)
    }
  })
  test('a flag value is not mistaken for a path', () => assert.equal(action(bash('rg -e foo -g "*.ts"')), 'deny'))
})

describe('graph query unlocks searching', () => {
  test('query is allowed and recorded', () => {
    for (const command of ['graphify query "who calls X"', 'graphify explain Foo', 'graphify affected Foo', 'graphify path A B', 'C:/Users/x/.local/bin/graphify.exe query "x"']) {
      const result = run(bash(command))
      assert.equal(result.action, 'allow', command)
      assert.equal(result.state.queriedAt, NOW)
    }
  })
  test('a search right after a query', () => assert.equal(action(grep({ pattern: 'foo' }), { queriedAt: NOW - 60_000 }), 'allow'))
  test('a search after the window', () => assert.equal(action(grep({ pattern: 'foo' }), { queriedAt: NOW - 16 * 60_000 }), 'deny'))
  test('graphify build is not a query', () => assert.equal(action(bash('graphify update .')), 'allow'))
})

describe('never deadlocks', () => {
  test('third denial in one window passes', () => {
    let state = {}
    const outcomes = []
    for (let index = 0; index < 4; index += 1) {
      const result = run(grep({ pattern: 'foo' }), state)
      outcomes.push(result.action)
      state = result.state
    }
    assert.deepEqual(outcomes, ['deny', 'deny', 'allow', 'allow'])
  })
  test('counter resets after the window', () => {
    const state = { windowStart: NOW - 20 * 60_000, denials: 2 }
    assert.equal(action(grep({ pattern: 'foo' }), state), 'deny')
  })
})

describe('as a process', () => {
  const root = mkdtempSync(join(tmpdir(), 'graph-first-'))
  after(() => rmSync(root, { recursive: true, force: true }))
  const project = join(root, 'project')
  mkdirSync(join(project, 'graphify-out'), { recursive: true })
  writeFileSync(join(project, 'graphify-out', 'graph.json'), '{}')
  const script = fileURLToPath(new URL('./graph-first.mjs', import.meta.url))
  const call = (payload, input = JSON.stringify(payload)) =>
    spawnSync(process.execPath, [script], {
      input,
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: project, GRAPHIFY_GUARD_STATE_DIR: join(root, 'state'), GRAPHIFY_GUARD: '' },
    })

  test('denies with exit code 2, then allows after a query', () => {
    const base = { session_id: 's1' }
    const denied = call({ ...base, ...grep({ pattern: 'foo' }) })
    assert.equal(denied.status, 2)
    assert.match(denied.stderr, /graphify query/)
    assert.equal(call({ ...base, ...bash('graphify query "foo"') }).status, 0)
    assert.equal(call({ ...base, ...grep({ pattern: 'foo' }) }).status, 0)
  })
  test('state is per session', () => assert.equal(call({ session_id: 's2', ...grep({ pattern: 'foo' }) }).status, 2))
  test('fails open on garbage input', () => assert.equal(call(undefined, 'not json').status, 0))
})
