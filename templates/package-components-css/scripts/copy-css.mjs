// Copies the stylesheets next to the compiled sources: `tsc` leaves them out. With `--watch` it stays, runs the watching
// compiler beside it and copies them again on a change.
import { spawn } from 'node:child_process'
import { cpSync, readdirSync, watch } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const source = path.join(root, 'src')

const copyStylesheets = () => {
  const files = readdirSync(source, { recursive: true, encoding: 'utf8' })

  for (const file of files.filter((name) => name.endsWith('.css'))) {
    cpSync(path.join(source, file), path.join(root, 'dist', file))
  }
}

copyStylesheets()

if (process.argv.includes('--watch')) {
  watch(source, { recursive: true }, (_, file) => {
    if (file?.endsWith('.css')) copyStylesheets()
  })
  spawn('tsc --build tsconfig.build.json --watch --preserveWatchOutput', { cwd: root, shell: true, stdio: 'inherit' })
}
