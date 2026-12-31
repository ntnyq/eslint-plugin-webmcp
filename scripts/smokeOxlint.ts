import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { configs, createConfig } from 'eslint-plugin-webmcp/oxlint'
import { defineConfig } from 'oxlint'

const cwd = mkdtempSync(join(tmpdir(), 'webmcp-oxlint-'))
const modules = join(cwd, 'node_modules')
const plugin = join(modules, 'eslint-plugin-webmcp')

function lint(config: string, code: string, file: string, expected: string[]) {
  writeFileSync(
    join(cwd, 'oxlint.config.ts'),
    `
    import { defineConfig } from 'oxlint'
    import { configs, createConfig } from 'eslint-plugin-webmcp/oxlint'
    export default defineConfig(${config})
  `,
  )
  writeFileSync(join(cwd, file), code)
  const result = spawnSync(
    process.execPath,
    [
      join(modules, 'oxlint/bin/oxlint'),
      '-c',
      'oxlint.config.ts',
      '-f',
      'json',
      file,
    ],
    { cwd, encoding: 'utf8' },
  )

  assert.ifError(result.error)
  assert.equal(
    result.status,
    expected.some(message => message.startsWith('error ')) ? 1 : 0,
    result.stderr + result.stdout,
  )
  const { diagnostics, number_of_files: count } = JSON.parse(result.stdout) as {
    diagnostics: { code: string; severity: string }[]
    number_of_files: number
  }

  assert.equal(count, 1)
  assert.deepEqual(
    diagnostics.map(item => `${item.severity} ${item.code}`).toSorted(),
    expected,
  )
}

try {
  // Only expose the production dependency and the selected host.
  mkdirSync(plugin, { recursive: true })
  cpSync('package.json', join(plugin, 'package.json'))
  cpSync('dist', join(plugin, 'dist'), { recursive: true })

  for (const name of ['ajv', 'oxlint']) {
    symlinkSync(resolve('node_modules', name), join(modules, name), 'junction')
  }

  writeFileSync(join(cwd, 'package.json'), '{"type":"module"}')
  assert.deepEqual(defineConfig(configs.recommended), createConfig())
  lint(
    'configs.recommended',
    'window.toolManager.registerTool({ name: "search", execute() {} })',
    'valid.js',
    [],
  )
  lint(
    'configs.recommended',
    'toolManager.registerTool({name: "search", execute}, {signal})',
    'registration.js',
    ['error webmcp(no-ignored-registration-options)'],
  )
  lint(
    'configs.strict',
    'const [tool] = new ToolSource(window).tools; tool.execute("{}", {signal: false} as const)',
    'invalid.ts',
    [
      'error webmcp(no-incompatible-execute-arguments)',
      'error webmcp(valid-abort-signal)',
      'warning webmcp(no-immediate-tool-access)',
    ],
  )
  lint(
    "createConfig({ target: 'chrome-latest', preset: 'strict' })",
    'toolManager.registerTool({name: "search", execute, exposedToOrigins: ["*"]}, {signal})',
    'chrome.js',
    [
      'error webmcp(no-ignored-registration-options)',
      'error webmcp(valid-origin-list)',
    ],
  )
  lint(
    "createConfig({ target: 'draft-2026-12-18' })",
    'const [tool] = await document.modelContext.getTools(); tool.execute({count:1n})',
    'historical.js',
    ['error webmcp(no-incompatible-execute-arguments)'],
  )
  lint(
    `{
      ...configs.recommended,
      rules: { 'webmcp/max-title-length': ['warn', { schema: 3 }] },
    }`,
    "window.toolManager.registerTool({ naturalLanguageProperties: { inputSchema: { title: 'Query' } } })",
    'options.js',
    ['warning webmcp(max-title-length)'],
  )
  console.log('Oxlint presets and custom target verified without ESLint.')
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
