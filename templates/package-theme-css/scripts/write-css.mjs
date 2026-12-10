// Writes the stylesheets of the package into `dist/`, after `tsc`: `theme.css` generated from the compiled sources and
// `base.css` copied. With `--watch` it stays, runs the watching compiler beside it and writes them again on a change.
import { spawn, spawnSync } from 'node:child_process'
import { copyFileSync, watch, writeFileSync } from 'node:fs'
import { register } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// The compiled packages are written for bundlers: their relative imports have no extension, which Node needs.
const ADD_EXTENSION = `export const resolve = (specifier, context, next) =>
  next(specifier, context).catch((error) => {
    if (specifier.startsWith('.')) return next(specifier + '.js', context)
    throw error
  })`

const root = path.resolve(import.meta.dirname, '..')
const source = path.join(root, 'src')
const output = path.join(root, 'dist')

const writeStylesheets = async () => {
  register(`data:text/javascript,${encodeURIComponent(ADD_EXTENSION)}`)

  // A path built at run time: the file does not exist before this package is built, when the linter runs.
  const compiled = new URL('../dist/theme-css.js', import.meta.url)
  const { buildThemeCss } = await import(compiled.href)

  writeFileSync(path.join(output, 'theme.css'), buildThemeCss())
  copyFileSync(path.join(source, 'base.css'), path.join(output, 'base.css'))
}

// A new process each time: Node keeps the modules it has imported.
const writeAgain = () => spawnSync(process.execPath, [import.meta.filename], { stdio: 'inherit' })

const watchFor = (directory, extension) =>
  watch(directory, { recursive: true }, (_, file) => {
    if (file?.endsWith(extension)) writeAgain()
  })

const watchStylesheets = () => {
  const tokens = path.dirname(fileURLToPath(import.meta.resolve('@lukasbriza/tokens')))

  // `dev` starts from an empty `dist/`, and the watching compiler writes nothing while the build is up to date.
  writeAgain()
  watchFor(source, '.css')
  watchFor(output, '.js')
  watchFor(tokens, '.js')
  spawn('tsc --build tsconfig.build.json --watch --preserveWatchOutput', { cwd: root, shell: true, stdio: 'inherit' })
}

if (process.argv.includes('--watch')) {
  watchStylesheets()
} else {
  await writeStylesheets()
}
