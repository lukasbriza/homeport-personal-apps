import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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

// --- Styling variants ----------------------------------------------------------
// `emotion` is MUI + Emotion (client components, the default). `css-modules` is CSS Modules + CSS custom properties,
// with Base UI for the headless components, so pages stay server components.
//
// The variant picks the package templates (`package-theme` or `package-theme-css`, and the same for styles and
// components) and, for an app, an overlay: files in `templates/variants/<template>/<variant>/` laid over a copy of the
// template. Tokens and api are shared by both variants.

type Variant = 'css-modules' | 'emotion'

const VARIANTS: ReadonlySet<unknown> = new Set<Variant>(['emotion', 'css-modules'])

// Roles of packages that come in both variants. The others (tokens, api) are shared.
const VARIANT_ROLES = new Set(['components', 'styles', 'theme'])

const CSS_SUFFIX = '-css'

const isVariant = (value: unknown): value is Variant => VARIANTS.has(value)

const templateFor = (role: string, variant: Variant): string =>
  `package-${role}${VARIANT_ROLES.has(role) && variant === 'css-modules' ? CSS_SUFFIX : ''}`

// An overlay is described by `variant.json`: what to delete from the copy, which dependencies to drop or add, and text to
// patch in files the overlay would otherwise have to duplicate (docs). A patch that no longer matches fails loudly, so a
// template that drifted from its overlay is noticed at scaffold time.
type OverlayPatch = {
  file: string
  to: string
  // The exact text to replace. Or `section`: a `## ` heading whose whole section is replaced.
  from?: string
  section?: string
}

type OverlayManifest = {
  addDependencies?: Record<string, string>
  remove?: string[]
  removeDependencies?: string[]
  replace?: OverlayPatch[]
}

const eolOf = (text: string): string => (text.includes('\r\n') ? '\r\n' : '\n')

const withEol = (text: string, eol: string): string => text.replaceAll(/\r?\n/g, eol)

const patchText = (text: string, patch: OverlayPatch, where: string): string => {
  const eol = eolOf(text)
  const to = withEol(patch.to, eol)

  if (patch.from !== undefined) {
    const from = withEol(patch.from, eol)
    if (!text.includes(from)) throw new Error(`${where}: the text to replace in ${patch.file} was not found.`)
    return text.replace(from, () => to)
  }

  const lines = text.split(eol)
  const start = patch.section === undefined ? -1 : lines.indexOf(patch.section)
  if (start === -1) throw new Error(`${where}: the section "${patch.section}" was not found in ${patch.file}.`)
  const next = lines.findIndex((line, index) => index > start && line.startsWith('## '))
  return [...lines.slice(0, start), ...to.split(eol), ...(next === -1 ? [] : lines.slice(next))].join(eol)
}

const sortedByKey = (record: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(record).toSorted(([a], [b]) => a.localeCompare(b)))

const escapeRegExp = (text: string): string => text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)

const chosenPackages = (answers: Record<string, unknown>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(answers).flatMap(([key, value]) =>
      key.startsWith('dep_') && typeof value === 'string' && value !== '' ? [[key.slice('dep_'.length), value]] : [],
    ),
  )

// The base template is the `emotion` variant: only `css-modules` lays an overlay over it.
const overlayOf = (styling: unknown): Variant | undefined => (styling === 'css-modules' ? 'css-modules' : undefined)

type PackageSpec = { dependencies: string[]; description: string; role: string; styling?: boolean }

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
 *
 * Styling variants (see "Styling variants" above): a package chain and an app is either `emotion` or `css-modules`, and a
 * generator never links packages of different variants.
 */
export default function generator(plop: PlopTypes.NodePlopAPI): void {
  // `turbo gen` returns the generators directory (`turbo/generators`) here.
  const generatorsDir = plop.getPlopfilePath()
  const repoRoot = path.resolve(generatorsDir, '..', '..')
  const templatesDir = path.join(repoRoot, 'templates')

  // Lay `templates/variants/<template>/<variant>` over the copy of the template.
  const applyOverlay = (template: string, variant: Variant, destination: string): void => {
    const where = `templates/variants/${template}/${variant}`
    const overlayDir = path.join(templatesDir, 'variants', template, variant)
    const manifest = readJson(path.join(overlayDir, 'variant.json')) as OverlayManifest | null
    if (!manifest) throw new Error(`${where}/variant.json is missing or is not valid JSON.`)

    for (const relative of manifest.remove ?? []) {
      const target = path.join(destination, relative)
      if (!existsSync(target)) throw new Error(`${where}: ${relative} is not in the template any more.`)
      rmSync(target, { recursive: true })
    }

    cpSync(overlayDir, destination, {
      recursive: true,
      filter: (entry) => path.basename(entry) !== 'variant.json' && isCopyable(entry),
    })

    if (manifest.removeDependencies || manifest.addDependencies) {
      const packageJsonPath = path.join(destination, 'package.json')
      const text = readFileSync(packageJsonPath, 'utf8')
      const pkg = JSON.parse(text) as {
        dependencies?: Record<string, string>
        devDependencies?: Record<string, string>
      }
      const removed = new Set(manifest.removeDependencies)
      for (const name of removed) {
        if (!(name in (pkg.dependencies ?? {})) && !(name in (pkg.devDependencies ?? {}))) {
          throw new Error(`${where}: ${name} is not a dependency of the template any more.`)
        }
      }
      const keep = (record: Record<string, string> | undefined): Record<string, string> =>
        Object.fromEntries(Object.entries(record ?? {}).filter(([name]) => !removed.has(name)))

      pkg.dependencies = sortedByKey({ ...keep(pkg.dependencies), ...manifest.addDependencies })
      if (pkg.devDependencies) pkg.devDependencies = keep(pkg.devDependencies)
      writeFileSync(packageJsonPath, withEol(`${JSON.stringify(pkg, null, 2)}\n`, eolOf(text)))
    }

    for (const patch of manifest.replace ?? []) {
      const file = path.join(destination, patch.file)
      if (!existsSync(file)) throw new Error(`${where}: ${patch.file} is not in the template any more.`)
      writeFileSync(file, patchText(readFileSync(file, 'utf8'), patch, where))
    }
  }

  // `variant` is the overlay to lay over the copy; the base template is the `emotion` variant, so it takes none.
  const copyTemplate = (template: string, destinationRelative: string, variant?: Variant): string => {
    const source = path.join(templatesDir, template)
    const destination = path.join(repoRoot, destinationRelative)

    if (existsSync(destination)) {
      throw new Error(`${destinationRelative} already exists — choose another name or remove it first.`)
    }

    cpSync(source, destination, { recursive: true, filter: isCopyable })
    if (variant) applyOverlay(template, variant, destination)
    return destination
  }

  const renamePackage = (destination: string, from: string, to: string): void => {
    const packageJsonPath = path.join(destination, 'package.json')
    writeFileSync(packageJsonPath, readFileSync(packageJsonPath, 'utf8').replace(from, to))
  }

  // The name a template has as a workspace: `@lukasbriza/theme-css`, not the folder.
  const templateName = (template: string): string => {
    const manifest = readJson(path.join(templatesDir, template, 'package.json')) as { name?: string } | null
    if (!manifest?.name) throw new Error(`templates/${template}/package.json has no name.`)
    return manifest.name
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

  // The variant of a scaffolded package is in its marker (`package-theme-css`). A package without a marker predates the
  // variants, and every package then was `emotion`.
  const variantOf = (workspace: Workspace): Variant =>
    workspace.role?.endsWith(CSS_SUFFIX) ? 'css-modules' : 'emotion'

  const variantOfPackage = (name: string): Variant => {
    const workspace = listWorkspaces('packages').find((w) => w.name === name)
    return workspace ? variantOf(workspace) : 'emotion'
  }

  // Candidates in packages/ for a role (of one variant, when it is given), newest convention first: the marker this
  // generator writes, then a name that still ends in the canonical word.
  const candidatesForRole = (role: string, variant?: Variant): Workspace[] => {
    const inVariant = (workspace: Workspace): boolean => variant === undefined || variantOf(workspace) === variant
    const packages = listWorkspaces('packages')
    const marked = packages.filter(
      (w) => (w.role === `package-${role}` || w.role === `package-${role}${CSS_SUFFIX}`) && inVariant(w),
    )
    if (marked.length > 0) return marked
    return packages.filter((w) => inVariant(w) && (w.name === `${SCOPE}/${role}` || w.name.endsWith(`-${role}`)))
  }

  // Do the chosen packages of the variant roles (`{ theme: '@lukasbriza/x-theme' }`) belong to one variant?
  const chainOf = (chosen: Record<string, string>): { conflict?: string; variant?: Variant } => {
    const entries = Object.entries(chosen)
      .filter(([role]) => VARIANT_ROLES.has(role))
      .map(([role, name]) => ({ name, role, variant: variantOfPackage(name) }))
    const first = entries.at(0)
    const clash = entries.find((entry) => entry.variant !== first?.variant)
    if (first && clash) {
      return {
        conflict: `${first.role} "${first.name}" is ${first.variant} but ${clash.role} "${clash.name}" is ${clash.variant}. Packages of one chain must use the same styling.`,
      }
    }
    return first ? { variant: first.variant } : {}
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
  // `turbo gen --args` maps answers positionally, so the prompt is never conditional (a `when` cannot be bypassed) and
  // its choices are a plain list (a function does not work with --args). The list holds every variant. With nothing to
  // pick there is a single empty choice, and the action fails with a clear message. A pick that clashes with an earlier
  // one is refused by `validate` (with --args) and by the action (an interactive list does not validate), so a chain never
  // links two variants.
  const dependencyPrompt = (role: string): PlopTypes.PromptQuestion => {
    const candidates = candidatesForRole(role)
    return {
      type: 'list',
      name: `dep_${role}`,
      message: `Which package provides "${role}"?`,
      choices:
        candidates.length > 0
          ? candidates.map((w) => ({ name: `${w.name}  (packages/${w.dir}, ${variantOf(w)})`, value: w.name }))
          : [{ name: `none found — scaffold the "${role}" package first`, value: '' }],
      default: (answers: Record<string, unknown>) => {
        const { variant } = chainOf(chosenPackages(answers))
        return (candidatesForRole(role, variant).at(0) ?? candidates.at(0))?.name
      },
      validate: (value: unknown, answers?: Record<string, unknown>) => {
        if (typeof value !== 'string' || value === '') return true
        const { conflict } = chainOf({ ...chosenPackages(answers ?? {}), [role]: value })
        return conflict ?? true
      },
    }
  }

  const resolveDependency = (role: string, answers: Record<string, unknown>, variant?: Variant): string => {
    const chosen = answers[`dep_${role}`]
    if (typeof chosen === 'string' && chosen !== '') return chosen
    const candidates = candidatesForRole(role, variant)
    if (candidates.length === 1) return candidates[0].name
    const kind = variant ? ` (${variant})` : ''
    throw new Error(
      candidates.length === 0
        ? `No "${role}" package${kind} found in packages/. Scaffold it first: pnpm turbo gen package-${role}`
        : `Several "${role}" packages found: ${candidates.map((c) => c.name).join(', ')}. Pass one explicitly.`,
    )
  }

  // Rewrite every reference to a renamed workspace, across manifests, tsconfigs and sources. In one pass, longest name
  // first, and never into the css variant of the same package: `@lukasbriza/theme` must not touch
  // `@lukasbriza/theme-css`. A longer name that merely starts with it (`@lukasbriza/api-billing`) is still followed.
  const rewriteNames = (destination: string, mapping: Record<string, string>): void => {
    const entries = Object.entries(mapping).filter(([from, to]) => from !== to)
    if (entries.length === 0) return

    const target = new Map(entries)
    const names = entries.map(([from]) => from).toSorted((a, b) => b.length - a.length)
    const pattern = new RegExp(`(?:${names.map((name) => escapeRegExp(name)).join('|')})(?!${CSS_SUFFIX})`, 'g')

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
        const after = before.replace(pattern, (match) => target.get(match) ?? match)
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
   * package that actually provides it in this repo. A package that has a variant takes it from the packages it depends
   * on, or from `styling` when it is the head of the chain (the theme).
   */
  const scaffoldPackage = (spec: PackageSpec, name: string, answers: Record<string, unknown>): string => {
    const chosen = Object.fromEntries(spec.dependencies.map((role) => [role, resolveDependency(role, answers)]))
    const chain = chainOf(chosen)
    if (chain.conflict) throw new Error(chain.conflict)

    const styling = isVariant(answers.styling) ? answers.styling : 'emotion'
    const variant = chain.variant ?? styling
    const template = templateFor(spec.role, variant)

    const mapping: Record<string, string> = { [templateName(template)]: `${SCOPE}/${name}` }
    for (const [role, packageName] of Object.entries(chosen)) {
      mapping[templateName(templateFor(role, variant))] = packageName
    }

    const destination = copyTemplate(template, path.join('packages', name))
    rewriteNames(destination, mapping)
    markOrigin(destination, template)
    return `Created packages/${name} as ${SCOPE}/${name} from templates/${template}${
      Object.values(chosen).length > 0 ? `, wired to ${Object.values(chosen).join(', ')}` : ''
    }`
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

  // Always the LAST prompt of a generator, so the `--args` of a generator that gained it keep their positions.
  const stylingPrompt: PlopTypes.PromptQuestion = {
    type: 'list',
    name: 'styling',
    message: 'Styling?',
    choices: [
      { name: 'emotion — MUI + Emotion (client components)', value: 'emotion' },
      { name: 'css-modules — CSS Modules + CSS variables + Base UI (server components)', value: 'css-modules' },
    ],
    default: 'emotion',
  }

  plop.setGenerator('app-next', {
    description: 'Scaffold a Next.js app from templates/app-next into apps/<name> (styling: emotion or css-modules)',
    prompts: [kebabPrompt, installPrompt, stylingPrompt],
    actions: [
      (answers) => {
        const { name, styling } = answers as { name: string; styling?: unknown }
        const variant = overlayOf(styling)
        const destination = copyTemplate('app-next', path.join('apps', name), variant)
        renamePackage(destination, '@lukasbriza/next-template', `@lukasbriza/${name}`)
        return `Created apps/${name} from templates/app-next${variant ? ` (${variant})` : ''}`
      },
      (answers) => {
        const { name, install } = answers as { name: string; install: boolean }
        const message = finalize(`@lukasbriza/${name}`, install)
        return `${message}\nRemember: cp apps/${name}/.env.example apps/${name}/.env.local`
      },
    ],
  })

  plop.setGenerator('app-react', {
    description:
      'Scaffold a React Router (framework, SSR) app from templates/app-react into apps/<name> (styling: emotion or css-modules)',
    prompts: [kebabPrompt, installPrompt, stylingPrompt],
    actions: [
      (answers) => {
        const { name, styling } = answers as { name: string; styling?: unknown }
        const variant = overlayOf(styling)
        const destination = copyTemplate('app-react', path.join('apps', name), variant)
        renamePackage(destination, '@lukasbriza/react-template', `@lukasbriza/${name}`)
        return `Created apps/${name} from templates/app-react${variant ? ` (${variant})` : ''}`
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

  // A theme package to wire in, or `none`. Its variant picks the Storybook overlay, so a story library never meets the
  // other variant's theme. A list of plain choices, so that `--args none true` works.
  const NO_THEME = 'none'

  plop.setGenerator('app-storybook', {
    description: 'Scaffold the Storybook host from templates/app-storybook into apps/storybook (optional theme)',
    prompts: [
      {
        type: 'list',
        name: 'theme',
        message: 'Which theme package should Storybook wrap the stories in?',
        choices: [
          { name: 'none — stories render without a theme', value: NO_THEME },
          ...candidatesForRole('theme').map((w) => ({
            name: `${w.name}  (packages/${w.dir}, ${variantOf(w)})`,
            value: w.name,
          })),
        ],
        default: NO_THEME,
      },
      installPrompt,
    ],
    actions: [
      (answers) => {
        const { theme } = answers as { theme?: string }
        if (!theme || theme === NO_THEME) {
          const plain = copyTemplate('app-storybook', path.join('apps', 'storybook'))
          renamePackage(plain, '@lukasbriza/storybook-template', '@lukasbriza/storybook')
          return 'Created apps/storybook from templates/app-storybook'
        }

        const workspace = listWorkspaces('packages').find((w) => w.name === theme)
        if (!workspace) throw new Error(`No theme package ${theme} in packages/.`)
        const variant = variantOf(workspace)

        const destination = copyTemplate('app-storybook', path.join('apps', 'storybook'), variant)
        // The overlay is written for the canonical theme; the package may have been renamed.
        renamePackage(destination, '@lukasbriza/storybook-template', '@lukasbriza/storybook')
        rewriteNames(destination, { [templateName(templateFor('theme', variant))]: theme })
        writeFileSync(path.join(destination, 'tsconfig.json'), storybookThemeTsconfig(workspace.dir))
        return `Created apps/storybook from templates/app-storybook (+ ${theme}, ${variant})`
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

  const packageSpecs: PackageSpec[] = [
    {
      role: 'tokens',
      dependencies: [],
      description: 'Scaffold the framework-free design tokens package from templates/package-tokens',
    },
    {
      role: 'api',
      dependencies: [],
      description: 'Scaffold the shared API package (openapi-fetch + $api) from templates/package-api',
    },
    {
      role: 'theme',
      dependencies: ['tokens'],
      description:
        'Scaffold the shared theme package from templates/package-theme or package-theme-css (needs tokens; styling: emotion or css-modules)',
      styling: true,
    },
    {
      role: 'styles',
      dependencies: ['theme'],
      description:
        'Scaffold the shared styles package from templates/package-styles or package-styles-css (needs theme; styling follows it)',
    },
    {
      role: 'components',
      dependencies: ['theme', 'styles'],
      description:
        'Scaffold the component library from templates/package-components or package-components-css (needs theme + styles of one styling)',
    },
  ]

  for (const spec of packageSpecs) {
    plop.setGenerator(`package-${spec.role}`, {
      description: `${spec.description} into packages/<name>`,
      // `styling` only for the head of a chain (the theme); the rest follow the packages they depend on.
      prompts: [
        packageNamePrompt(spec.role),
        ...spec.dependencies.map((dependency) => dependencyPrompt(dependency)),
        installPrompt,
        ...(spec.styling ? [stylingPrompt] : []),
      ],
      actions: [
        (answers) => scaffoldPackage(spec, (answers as { name: string }).name, answers),
        (answers) => {
          const { name, install } = answers as { name: string; install: boolean }
          return finalize(`${SCOPE}/${name}`, install)
        },
      ],
    })
  }
}
