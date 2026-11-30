#!/usr/bin/env node
// headersHelper for MCP servers behind the homeport gateway (mcp.lukasbriza.eu).
// Claude Code runs it when it connects and reads the headers from stdout as JSON.
// The token is fetched from Infisical every time and never written to disk.
//
// Usage in .mcp.json:  "headersHelper": "node .claude/hooks/mcp-token.mjs <server>"
// <server> is the path segment of the server (ssh, email, donetick).
// Optional second argument: Infisical key name, when it is not MCP_<SERVER>_TOKEN.
//
// Needs the Infisical CLI (`pnpm add -w @infisical/cli`, or one on PATH) and a prior login.
// Self-hosted Infisical: set INFISICAL_API_URL (e.g. https://<host>/api) in your environment.
import { execFileSync } from 'node:child_process'

// Values of apps/mcp-servers/k8s/chart/values-prod.yaml in homeport-personal-apps (not secret).
const PROJECT_ID = '701566fc-6192-4ca5-b01b-b9e5a4c31214'
const ENVIRONMENT = 'prod'
const BASE_PATH = '/mcp-servers'
const HEADER = 'X-Auth-Token'

const [server, keyArg] = process.argv.slice(2)
if (!server || !/^[a-z0-9-]+$/.test(server)) {
  console.error('mcp-token: first argument must be the server name, e.g. ssh')
  process.exit(1)
}
const key = keyArg ?? `MCP_${server.toUpperCase().replace(/-/g, '_')}_TOKEN`
if (!/^[A-Z0-9_]+$/.test(key)) {
  console.error('mcp-token: invalid key name')
  process.exit(1)
}

const infisicalArgs = [
  'secrets', 'get', key, '--plain', '--silent',
  '--projectId', PROJECT_ID,
  '--env', ENVIRONMENT,
  '--path', `${BASE_PATH}/${server}`,
]
// shell: Windows resolves pnpm.cmd / infisical.exe only through the shell.
const run = (command, args) =>
  execFileSync(command, args, {
    encoding: 'utf8',
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()

try {
  let token
  try {
    // The CLI pinned in the repo's package.json (@infisical/cli) ...
    token = run('pnpm', ['exec', 'infisical', ...infisicalArgs])
  } catch {
    // ... or an `infisical` installed on the machine, for repos that do not have the dependency.
    token = run('infisical', infisicalArgs)
  }
  if (!token) throw new Error('empty secret')
  process.stdout.write(JSON.stringify({ [HEADER]: token }))
} catch (error) {
  console.error(`mcp-token: could not read ${key} from Infisical (${error.message.split('\n')[0]}). Run: pnpm exec infisical login`)
  process.exit(1)
}