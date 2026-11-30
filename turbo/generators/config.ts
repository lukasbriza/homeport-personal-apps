import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import type { PlopTypes } from '@turbo/gen'

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// Artifacts that must never be copied from an (installed) template into a new workspace.
const isCopyable = (entry: string): boolean => {
  const base = path.basename(entry)
  const skip = ['node_modules', '.next', '.turbo', '.eslintcache', 'dist', 'build']
  return !skip.includes(base) && !base.endsWith('.tsbuildinfo')
}

// Unreadable or invalid JSON yields null. Callers cast the result to the shape they expect.
const readJson = (file: string): unknown => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

// --- Prisma 7 (optional, app-nest) ---------------------------------------------
// Runtime connection uses a driver adapter (@prisma/adapter-pg); Migrate reads the
// URL from prisma.config.ts. The schema no longer carries `url` (removed in v7).

const PRISMA_DEPENDENCIES = {
  '@prisma/adapter-pg': '7.8.0',
  '@prisma/client': '7.8.0',
  prisma: '7.8.0',
}

const PRISMA_SCRIPTS = {
  postinstall: 'prisma generate',
  'prisma:generate': 'prisma generate',
  'prisma:migrate': 'prisma migrate dev',
  'prisma:deploy': 'prisma migrate deploy',
  'prisma:studio': 'prisma studio',
}

const PRISMA_SCHEMA = `generator client {
  provider     = "prisma-client"
  output       = "../src/modules/prisma/generated"
  moduleFormat = "cjs"
}

datasource db {
  provider = "postgresql"
}

model Model {
  id String @id @default(uuid())
}
`

const PRISMA_CONFIG = `import 'dotenv/config'
import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    // eslint-disable-next-line turbo/no-undeclared-env-vars
    url: process.env.DATABASE_URL ?? '',
  },
})
`

const PRISMA_SERVICE = `import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common'
import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from './generated/client'

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    // eslint-disable-next-line turbo/no-undeclared-env-vars
    super({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })
  }

  async onModuleInit(): Promise<void> {
    await this.$connect()
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect()
  }
}
`

const PRISMA_MODULE = `import { Global, Module } from '@nestjs/common'

import { PrismaService } from './prisma.service'

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
`

const PRISMA_ENV_EXAMPLE = 'DATABASE_URL="postgresql://user:password@localhost:5432/db?schema=public"\n'

// --- Storybook theme variant (optional, app-storybook) -------------------------

const STORYBOOK_THEME_PREVIEW = `import { ThemeProvider, useTheme, webTheme, type WebTheme } from '@lukasbriza/theme'
import { INITIAL_VIEWPORTS, MINIMAL_VIEWPORTS } from '@storybook/addon-viewport'
import type { Decorator, Preview, ReactRenderer } from '@storybook/react'
import type { PartialStoryFn, StoryContext } from '@storybook/types'
import { useEffect, type FunctionComponent } from 'react'

declare global {
  interface Window {
    theme: WebTheme
  }
}

const RootStory: FunctionComponent<{ context: StoryContext; story: PartialStoryFn<ReactRenderer> }> = ({
  context,
  story: Story,
}) => {
  const theme = useTheme()

  useEffect(() => {
    window.parent.window.theme = theme
  }, [theme])

  return <Story {...context} />
}

const RootDecorator: Decorator = (story, context) => (
  <ThemeProvider>
    <RootStory context={context} story={story} />
  </ThemeProvider>
)

const preview: Preview = {
  decorators: [RootDecorator],
  parameters: {
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: webTheme.palette.surface.inverse },
        { name: 'dark', value: webTheme.palette.surface.background },
      ],
    },
    viewport: {
      viewports: {
        ...INITIAL_VIEWPORTS,
        ...MINIMAL_VIEWPORTS,
      },
    },
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: ['*', ['Docs', 'Overview', '*']],
      },
    },
  },
}

export default preview
`

const storybookThemeTsconfig = (themeDir: string): string => `{
  "extends": "@lukasbriza/ts-config/app",
  "include": ["**/*.js", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules", "storybook-static"],
  "references": [{ "path": "../../packages/${themeDir}/tsconfig.build.json" }]
}
`

/**
 * Turborepo generators.
 *
 * Scaffolding copies a canonical workspace from `templates/<type>` into `apps/` or
 * `packages/`, then post-processes it (rename, dependency rewiring, optional variants)
 * and optionally runs install + lint:fix. Templates are real, installed workspaces
 * (single source of truth); generators copy verbatim minus build artifacts.
 *
 * Because `templates/*` is a pnpm workspace glob, every copy — app or package — is
 * renamed. A copy that kept its canonical name would be a second workspace with the
 * same name, and consumers would resolve to the template instead of the copy. Package
 * generators therefore also rewrite the workspace dependencies of the copy to whatever
 * those packages are actually called here.
 */
export default function generator(plop: PlopTypes.NodePlopAPI): void {
  // `turbo gen` returns the generators directory (`turbo/generators`) here.
  const generatorsDir = plop.getPlopfilePath()
  const repoRoot = path.resolve(generatorsDir, '..', '..')
  const templatesDir = path.join(repoRoot, 'templates')

  const copyTemplate = (template: string, destinationRelative: string): string => {
    const source = path.join(templatesDir, template)
    const destination = path.join(repoRoot, destinationRelative)

    if (existsSync(destination)) {
      throw new Error(`${destinationRelative} already exists — choose another name or remove it first.`)
    }

    cpSync(source, destination, { recursive: true, filter: isCopyable })
    return destination
  }

  const renamePackage = (destination: string, from: string, to: string): void => {
    const packageJsonPath = path.join(destination, 'package.json')
    writeFileSync(packageJsonPath, readFileSync(packageJsonPath, 'utf8').replace(from, to))
  }

  // --- workspace identity -------------------------------------------------------
  // `templates/*` is a pnpm workspace glob, so every template is a live workspace under
  // its canonical name (@lukasbriza/theme and so on). A scaffolded copy that keeps that
  // name is a duplicate workspace: pnpm resolves consumers to the template instead of the
  // copy, and turbo fails. So a package copy MUST be renamed, and every reference to the
  // names it depends on MUST be rewritten to whatever those packages are actually called
  // in this repo.

  const SCOPE = '@lukasbriza'
  const TEXT_FILE = /\.(?:json|ts|tsx|js|jsx|mjs|cjs|md|mdx|css|ya?ml)$/

  type Workspace = { dir: string; location: string; name: string; role?: string | undefined }

  const listWorkspaces = (location: 'apps' | 'packages' | 'templates'): Workspace[] => {
    const root = path.join(repoRoot, location)
    if (!existsSync(root)) return []
    return readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .flatMap((entry) => {
        const manifest = readJson(path.join(root, entry.name, 'package.json')) as {
          name?: string
          scaffoldedFrom?: string
        } | null
        return manifest?.name ? [{ dir: entry.name, location, name: manifest.name, role: manifest.scaffoldedFrom }] : []
      })
  }

  const allWorkspaceNames = (): Set<string> =>
    new Set((['apps', 'packages', 'templates'] as const).flatMap((l) => listWorkspaces(l)).map((w) => w.name))

  // `coffra-app` -> `coffra`, so the default name is `coffra-theme` rather than a collision.
  const namePrefix = (): string => {
    const rootManifest = readJson(path.join(repoRoot, 'package.json')) as { name?: string } | null
    const rootName = rootManifest?.name ?? ''
    const bare = rootName.replace(`${SCOPE}/`, '').replace(/-(?:app|monorepo|repo)$/, '')
    return KEBAB_CASE.test(bare) ? bare : ''
  }

  // Candidates in packages/ for a role, newest convention first: the marker this generator
  // writes, then a name that still ends in the canonical word.
  const candidatesForRole = (role: string): Workspace[] => {
    const packages = listWorkspaces('packages')
    const marked = packages.filter((w) => w.role === `package-${role}`)
    if (marked.length > 0) return marked
    return packages.filter((w) => w.name === `${SCOPE}/${role}` || w.name.endsWith(`-${role}`))
  }

  const packageNamePrompt = (role: string): PlopTypes.PromptQuestion => ({
    type: 'input',
    name: 'name',
    message: `Package name (kebab-case) — becomes packages/<name> and ${SCOPE}/<name>:`,
    default: () => {
      const prefix = namePrefix()
      return prefix ? `${prefix}-${role}` : ''
    },
    validate: (value: string) => {
      if (!KEBAB_CASE.test(value)) return 'Use kebab-case: a-z, 0-9 and single dashes.'
      if (allWorkspaceNames().has(`${SCOPE}/${value}`)) {
        return `${SCOPE}/${value} already exists in this repo (apps, packages or templates). Pick another name.`
      }
      return true
    },
  })

  // One prompt per workspace dependency, so the copy points at the real package.
  // Always shown when a candidate exists, never conditionally: `turbo gen --args` maps answers
  // positionally, and a prompt that sometimes disappears would shift every later argument.
  // Hidden only when there is nothing to pick, where the action fails with a clear message.
  const dependencyPrompt = (role: string): PlopTypes.PromptQuestion => ({
    type: 'list',
    name: `dep_${role}`,
    message: `Which package provides "${role}"?`,
    choices: () => candidatesForRole(role).map((w) => ({ name: `${w.name}  (packages/${w.dir})`, value: w.name })),
    default: () => candidatesForRole(role)[0]?.name,
    when: () => candidatesForRole(role).length > 0,
  })

  const resolveDependency = (role: string, answers: Record<string, unknown>): string => {
    const chosen = answers[`dep_${role}`]
    if (typeof chosen === 'string') return chosen
    const candidates = candidatesForRole(role)
    if (candidates.length === 1) return candidates[0].name
    throw new Error(
      candidates.length === 0
        ? `No "${role}" package found in packages/. Scaffold it first: pnpm turbo gen package-${role}`
        : `Several "${role}" packages found: ${candidates.map((c) => c.name).join(', ')}. Pass one explicitly.`,
    )
  }

  // Rewrite every reference to a renamed workspace, across manifests, tsconfigs and sources.
  const rewriteNames = (destination: string, mapping: Record<string, string>): void => {
    const entries = Object.entries(mapping).filter(([from, to]) => from !== to)
    if (entries.length === 0) return

    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (!isCopyable(full)) continue
        if (entry.isDirectory()) {
          walk(full)
          continue
        }
        if (!TEXT_FILE.test(entry.name)) continue
        const before = readFileSync(full, 'utf8')
        let after = before
        for (const [from, to] of entries) after = after.split(from).join(to)
        if (after !== before) writeFileSync(full, after)
      }
    }

    walk(destination)
  }

  // Record which template this came from, so a later generator resolves roles exactly
  // instead of guessing from the name.
  const markOrigin = (destination: string, template: string): void => {
    const packageJsonPath = path.join(destination, 'package.json')
    const pkg = readJson(packageJsonPath) as Record<string, unknown> | null
    if (!pkg) return
    const { name, version, ...rest } = pkg as { name?: unknown; version?: unknown }
    writeFileSync(packageJsonPath, `${JSON.stringify({ name, version, scaffoldedFrom: template, ...rest }, null, 2)}\n`)
  }

  /**
   * Copy a package template, rename it, and repoint every workspace dependency at the
   * package that actually provides it in this repo.
   */
  const scaffoldPackage = (
    template: string,
    role: string,
    name: string,
    dependencyRoles: string[],
    answers: Record<string, unknown>,
  ): string => {
    const mapping: Record<string, string> = { [`${SCOPE}/${role}`]: `${SCOPE}/${name}` }
    for (const dependency of dependencyRoles) {
      mapping[`${SCOPE}/${dependency}`] = resolveDependency(dependency, answers)
    }

    const destination = copyTemplate(template, path.join('packages', name))
    rewriteNames(destination, mapping)
    markOrigin(destination, template)
    return destination
  }

  const addPrisma = (destination: string): void => {
    const packageJsonPath = path.join(destination, 'package.json')
    const pkg = JSON.parse(readFileSync(packageJsonPath, 'utf8')) as {
      dependencies?: Record<string, string>
      scripts?: Record<string, string>
    }
    pkg.dependencies = { ...pkg.dependencies, ...PRISMA_DEPENDENCIES }
    pkg.scripts = { ...pkg.scripts, ...PRISMA_SCRIPTS }
    writeFileSync(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`)

    const prismaDir = path.join(destination, 'prisma')
    mkdirSync(prismaDir, { recursive: true })
    writeFileSync(path.join(prismaDir, 'schema.prisma'), PRISMA_SCHEMA)
    writeFileSync(path.join(destination, 'prisma.config.ts'), PRISMA_CONFIG)
    writeFileSync(path.join(destination, '.env.example'), PRISMA_ENV_EXAMPLE)

    const moduleDir = path.join(destination, 'src', 'modules', 'prisma')
    mkdirSync(moduleDir, { recursive: true })
    writeFileSync(path.join(moduleDir, 'prisma.service.ts'), PRISMA_SERVICE)
    writeFileSync(path.join(moduleDir, 'prisma.module.ts'), PRISMA_MODULE)

    const appModulePath = path.join(destination, 'src', 'app.module.ts')
    const appModule = readFileSync(appModulePath, 'utf8')
      .replace(
        "import { AppService } from './app.service'\n",
        "import { AppService } from './app.service'\nimport { PrismaModule } from './modules/prisma/prisma.module'\n",
      )
      .replace('imports: [],', 'imports: [PrismaModule],')
    writeFileSync(appModulePath, appModule)
  }

  // The theme package may have been renamed, so take its real name and folder.
  const addStorybookTheme = (destination: string, themeName: string, themeDir: string): void => {
    writeFileSync(
      path.join(destination, 'config', 'preview.tsx'),
      STORYBOOK_THEME_PREVIEW.split(`${SCOPE}/theme`).join(themeName),
    )
    writeFileSync(path.join(destination, 'tsconfig.json'), storybookThemeTsconfig(themeDir))
    const packageJsonPath = path.join(destination, 'package.json')
    const pkg = JSON.parse(readFileSync(packageJsonPath, 'utf8')) as { dependencies?: Record<string, string> }
    pkg.dependencies = { [themeName]: 'workspace:*', ...pkg.dependencies }
    writeFileSync(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`)
  }

  // Install + format the new workspace (mirrors the old CLI's post-create flow).
  // lint:fix runs through turbo so the shared eslint-config is built first.
  const finalize = (packageName: string, install: boolean): string => {
    if (!install) {
      return [
        'Skipped install. To finish:',
        '  pnpm install',
        `  pnpm turbo run lint:fix --filter ${packageName}`,
      ].join('\n')
    }
    execSync('pnpm install', { cwd: repoRoot, stdio: 'inherit' })
    try {
      execSync(`pnpm turbo run lint:fix --filter ${packageName}`, { cwd: repoRoot, stdio: 'inherit' })
    } catch {
      return `Installed dependencies. lint:fix reported issues — run "pnpm turbo run lint --filter ${packageName}".`
    }
    return `Installed dependencies and formatted ${packageName}.`
  }

  const kebabPrompt: PlopTypes.PromptQuestion = {
    type: 'input',
    name: 'name',
    message: 'Workspace name (kebab-case) — becomes the folder and @lukasbriza/<name>:',
    validate: (value: string) => KEBAB_CASE.test(value) || 'Use kebab-case: a-z, 0-9 and single dashes.',
  }

  const installPrompt: PlopTypes.PromptQuestion = {
    type: 'confirm',
    name: 'install',
    message: 'Run pnpm install + lint:fix for the new workspace now?',
    default: true,
  }

  plop.setGenerator('app-next', {
    description: 'Scaffold a Next.js app from templates/app-next into apps/<name>',
    prompts: [kebabPrompt, installPrompt],
    actions: [
      (answers) => {
        const { name } = answers as { name: string }
        const destination = copyTemplate('app-next', path.join('apps', name))
        renamePackage(destination, '@lukasbriza/next-template', `@lukasbriza/${name}`)
        return `Created apps/${name} from templates/app-next`
      },
      (answers) => {
        const { name, install } = answers as { name: string; install: boolean }
        const message = finalize(`@lukasbriza/${name}`, install)
        return `${message}\nRemember: cp apps/${name}/.env.example apps/${name}/.env.local`
      },
    ],
  })

  plop.setGenerator('app-react', {
    description: 'Scaffold a React Router (framework, SSR) app from templates/app-react into apps/<name>',
    prompts: [kebabPrompt, installPrompt],
    actions: [
      (answers) => {
        const { name } = answers as { name: string }
        const destination = copyTemplate('app-react', path.join('apps', name))
        renamePackage(destination, '@lukasbriza/react-template', `@lukasbriza/${name}`)
        return `Created apps/${name} from templates/app-react`
      },
      (answers) => {
        const { name, install } = answers as { name: string; install: boolean }
        return finalize(`@lukasbriza/${name}`, install)
      },
    ],
  })

  plop.setGenerator('app-mobile', {
    description: 'Scaffold an Expo (Expo Router, RN) app from templates/app-mobile into apps/<name>',
    prompts: [kebabPrompt, installPrompt],
    actions: [
      (answers) => {
        const { name } = answers as { name: string }
        const destination = copyTemplate('app-mobile', path.join('apps', name))
        renamePackage(destination, '@lukasbriza/mobile-template', `@lukasbriza/${name}`)
        return `Created apps/${name} from templates/app-mobile`
      },
      (answers) => {
        const { name, install } = answers as { name: string; install: boolean }
        const message = finalize(`@lukasbriza/${name}`, install)
        return `${message}\nNext: cd apps/${name} && add the router runtime deps: pnpm exec expo install expo-linking expo-constants expo-status-bar expo-system-ui react-native-safe-area-context react-native-screens react-native-reanimated react-native-worklets react-native-gesture-handler react-native-web — then pnpm exec expo install --fix to lock everything to the SDK`
      },
    ],
  })

  plop.setGenerator('app-nest', {
    description: 'Scaffold a NestJS app from templates/app-nest into apps/<name> (optional Prisma 7)',
    prompts: [
      kebabPrompt,
      {
        type: 'confirm',
        name: 'withPrisma',
        message: 'Include Prisma 7 (schema, prisma.config.ts, PrismaService + pg adapter)?',
        default: false,
      },
      installPrompt,
    ],
    actions: [
      (answers) => {
        const { name, withPrisma } = answers as { name: string; withPrisma: boolean }
        const destination = copyTemplate('app-nest', path.join('apps', name))
        renamePackage(destination, '@lukasbriza/nestjs', `@lukasbriza/${name}`)
        if (withPrisma) {
          addPrisma(destination)
        }
        return `Created apps/${name} from templates/app-nest${withPrisma ? ' (+ Prisma 7)' : ''}`
      },
      (answers) => {
        const { name, withPrisma, install } = answers as { name: string; withPrisma: boolean; install: boolean }
        let message = finalize(`@lukasbriza/${name}`, install)
        if (withPrisma) {
          message += `\nRemember: cp apps/${name}/.env.example apps/${name}/.env   # set DATABASE_URL`
        }
        return message
      },
    ],
  })

  plop.setGenerator('app-storybook', {
    description: 'Scaffold the Storybook host from templates/app-storybook into apps/storybook (optional theme)',
    prompts: [
      {
        type: 'confirm',
        name: 'withTheme',
        message: 'Wire the theme package into Storybook (ThemeProvider preview + backgrounds)?',
        default: false,
      },
      {
        ...dependencyPrompt('theme'),
        when: (answers) =>
          Boolean((answers as { withTheme?: boolean }).withTheme) && candidatesForRole('theme').length > 0,
      },
      installPrompt,
    ],
    actions: [
      (answers) => {
        const { withTheme } = answers as { withTheme: boolean }
        const themeName = withTheme ? resolveDependency('theme', answers) : null
        const destination = copyTemplate('app-storybook', path.join('apps', 'storybook'))
        if (themeName) {
          const themeDir = listWorkspaces('packages').find((w) => w.name === themeName)?.dir ?? 'theme'
          addStorybookTheme(destination, themeName, themeDir)
        }
        return `Created apps/storybook from templates/app-storybook${themeName ? ` (+ ${themeName})` : ''}`
      },
      (answers) => {
        const { install } = answers as { install: boolean }
        return finalize('@lukasbriza/storybook', install)
      },
    ],
  })

  // --- packages ------------------------------------------------------------------
  // Each takes a name, because `templates/*` is a workspace glob: keeping the canonical
  // name would create a duplicate workspace and consumers would link to the template.

  type PackageSpec = { template: string; role: string; dependencies: string[]; description: string }

  const packageSpecs: PackageSpec[] = [
    {
      template: 'package-tokens',
      role: 'tokens',
      dependencies: [],
      description: 'Scaffold the framework-free design tokens package from templates/package-tokens',
    },
    {
      template: 'package-api',
      role: 'api',
      dependencies: [],
      description: 'Scaffold the shared API package (openapi-fetch + $api) from templates/package-api',
    },
    {
      template: 'package-theme',
      role: 'theme',
      dependencies: ['tokens'],
      description: 'Scaffold the shared MUI theme package from templates/package-theme (needs tokens)',
    },
    {
      template: 'package-styles',
      role: 'styles',
      dependencies: ['theme'],
      description: 'Scaffold the shared styles package from templates/package-styles (needs theme)',
    },
    {
      template: 'package-components',
      role: 'components',
      dependencies: ['theme', 'styles'],
      description: 'Scaffold the component library from templates/package-components (needs theme + styles)',
    },
  ]

  for (const spec of packageSpecs) {
    plop.setGenerator(spec.template, {
      description: `${spec.description} into packages/<name>`,
      prompts: [
        packageNamePrompt(spec.role),
        ...spec.dependencies.map((dependency) => dependencyPrompt(dependency)),
        installPrompt,
      ],
      actions: [
        (answers) => {
          const { name } = answers as { name: string }
          scaffoldPackage(spec.template, spec.role, name, spec.dependencies, answers)
          const wired = spec.dependencies
            .map((dependency) => resolveDependency(dependency, answers as Record<string, unknown>))
            .join(', ')
          return `Created packages/${name} as ${SCOPE}/${name} from templates/${spec.template}${
            wired ? `, wired to ${wired}` : ''
          }`
        },
        (answers) => {
          const { name, install } = answers as { name: string; install: boolean }
          return finalize(`${SCOPE}/${name}`, install)
        },
      ],
    })
  }
}
