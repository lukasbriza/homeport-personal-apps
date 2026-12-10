// Copies the stylesheets to `dist/`, which the package exports. With `--watch` it stays and copies them again on a change.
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
}
