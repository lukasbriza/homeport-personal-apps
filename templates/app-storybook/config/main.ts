import { existsSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { StorybookConfig } from '@storybook/react-vite'

const require = createRequire(import.meta.url)

// Resolve an addon/framework package to an absolute path (pnpm-safe).
const getAbsolutePath = (value: string): string => path.dirname(require.resolve(path.join(value, 'package.json')))

// Stories come from every `packages/<name>/stories` folder, whatever the package is called here.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const packagesDir = path.join(repoRoot, 'packages')

const packages = existsSync(packagesDir)
  ? readdirSync(packagesDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(path.join(packagesDir, entry.name, 'stories')))
      .map((entry) => `packages/${entry.name}`)
  : []

const titlePrefix = (workspace: string) => {
  const [, name] = workspace.split('/')
  return name.charAt(0).toUpperCase() + name.slice(1)
}

const config: StorybookConfig = {
  stories: packages.map((workspace) => ({
    directory: `../../../${workspace}/stories`,
    files: '**/*.@(mdx|stories.ts|stories.tsx)',
    titlePrefix: titlePrefix(workspace),
  })),
  addons: [getAbsolutePath('@storybook/addon-links'), getAbsolutePath('@storybook/addon-docs')],
  framework: {
    name: getAbsolutePath('@storybook/react-vite'),
    options: { strictMode: true },
  },
  typescript: {
    check: false,
    reactDocgen: 'react-docgen-typescript',
  },
}

export default config
