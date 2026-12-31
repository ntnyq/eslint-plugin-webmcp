import parser from '@typescript-eslint/parser'
import { Linter } from 'eslint'
import { describe, expect, it } from 'vitest'
import plugin, { createConfig } from '../src'
import type { WebMcpConfigOptions } from '../src'
import { PROFILES } from '../src/constants'
import { rules } from '../src/rules'

const validTool =
  'window.toolManager.registerTool({name: "search", naturalLanguageProperties: {description: "Search products", inputSchema: {}, outputSchema: {}}, execute() { return "ok" }})'

describe('public plugin and config', () => {
  it('exports versioned metadata, all implemented rules and self-referencing presets', () => {
    expect(plugin.meta?.name).toBe('eslint-plugin-webmcp')
    expect(Object.keys(plugin.rules)).toHaveLength(47)
    expect(plugin.configs.recommended.plugins?.['webmcp']).toBe(plugin)
    expect(plugin.configs.strict.plugins?.['webmcp']).toBe(plugin)
    expect(plugin.configs.recommended.languageOptions).toBeUndefined()
    expect(plugin.configs.recommended.rules?.['webmcp/valid-tool-name']).toBe(
      'error',
    )
    expect(
      plugin.configs.recommended.rules?.['webmcp/valid-output-schema'],
    ).toBe('error')
    expect(plugin.configs.strict.rules?.['webmcp/no-unknown-api-options']).toBe(
      'warn',
    )
    expect(
      plugin.configs.strict.rules?.['webmcp/tool-name-convention'],
    ).toBeUndefined()
  })

  it.each([
    ['no-ignored-registration-options', 'error', 'error'],
    ['no-duplicate-registration', undefined, 'warn'],
    ['no-misplaced-event-handlers', undefined, 'warn'],
    ['no-mutating-discovered-tool', 'error', 'error'],
    ['prefer-execution-signal', undefined, undefined],
    ['no-duplicate-origins', undefined, 'warn'],
    ['no-misplaced-execution-options', undefined, 'warn'],
    ['no-misused-wait-for-tools-until', undefined, 'warn'],
    ['no-preaborted-execution-signal', 'error', 'error'],
    ['prefer-registration-signal', undefined, undefined],
  ] as const)('sets preset severities for %s', (name, recommended, strict) => {
    const id = `webmcp/${name}`

    expect(plugin.rules[name]).toBeDefined()
    expect(plugin.configs.recommended.rules?.[id]).toBe(recommended)
    expect(plugin.configs.strict.rules?.[id]).toBe(strict)
  })

  it('checks aliases across attribute writes and leaves execution signals optional', () => {
    const code = `
      const manager = window.toolManager
      manager.ontoolchange = refresh
      manager.registerTool({name: 'search', execute})
      manager.registerTool({name: 'search', execute})
      const source = new ToolSource(window)
      source.onchange = refresh
      const [tool] = source.tools
      tool.name = 'other'
      tool.execute(false)
    `
    const linter = new Linter()
    const { recommended, strict } = plugin.configs
    const signal = {
      rules: { 'webmcp/prefer-execution-signal': 'warn' },
    } satisfies Linter.Config
    const diagnostics = (configs: Linter.Config[]) =>
      linter
        .verify(code, configs)
        .map(({ ruleId, severity }) => [ruleId, severity])
    const readonly = ['webmcp/no-mutating-discovered-tool', 2]
    const strictMessages = [
      ['webmcp/no-misplaced-event-handlers', 1],
      ['webmcp/no-duplicate-registration', 1],
      ['webmcp/no-immediate-tool-access', 1],
      readonly,
    ]

    expect(diagnostics([recommended])).toStrictEqual([readonly])
    expect(diagnostics([strict])).toStrictEqual(strictMessages)

    for (const configs of [
      [strict, signal],
      [signal, strict],
    ]) {
      expect(diagnostics(configs)).toStrictEqual([
        ...strictMessages,
        ['webmcp/prefer-execution-signal', 1],
      ])
    }
  })

  it('accepts correct JavaScript through actual ESLint Flat Config', () => {
    expect(
      new Linter().verify(validTool, plugin.configs.recommended),
    ).toStrictEqual([])
  })

  it('accepts TypeScript without project services or implicit parser changes', () => {
    const messages = new Linter().verify(
      validTool.replace('})', '} satisfies object)'),
      [
        plugin.configs.recommended,
        { files: ['**/*.ts'], languageOptions: { parser } },
      ],
      { filename: 'example.ts' },
    )

    expect(messages).toStrictEqual([])
  })

  it('keeps ordinary methods and shadowed globals outside all rules', () => {
    const messages = new Linter().verify(
      'const server = {registerTool(){}}; server.registerTool({}); function f(document) { document.modelContext.registerTool({}) }',
      plugin.configs.strict,
    )

    expect(messages).toStrictEqual([])
  })

  it('uses latest for both presets and manual rules without settings', () => {
    const config = createConfig({ target: 'latest' })
    const code = 'navigator.modelContext.registerTool({})'
    const linter = new Linter()

    for (const preset of Object.values(plugin.configs)) {
      expect(preset.settings).toStrictEqual(config.settings)
    }

    expect(
      linter.verify(code, {
        plugins: { webmcp: plugin },
        rules: { 'webmcp/no-unsupported-api': 'error' },
      }),
    ).toStrictEqual(linter.verify(code, config))
  })

  it.each([
    ['latest', 'draft-'],
    ['chrome-latest', 'chrome-'],
  ] as const)(
    'resolves %s to the newest matching snapshot',
    (target, prefix) => {
      const snapshot = Object.keys(PROFILES)
        .filter(name => name.startsWith(prefix))
        .toSorted()
        .at(-1)
      const config = createConfig({ target })

      expect(config.settings?.['webmcp']).toStrictEqual({ target: snapshot })

      const linter = new Linter()
      const code = 'navigator.modelContext.registerTool({})'
      const manual: Linter.Config = {
        plugins: { webmcp: plugin },
        rules: { 'webmcp/no-unsupported-api': 'error' },
      }
      const messages = linter.verify(code, config)

      expect(messages[0]?.messageId).toBe('legacy')
      expect(messages[0]?.message).toContain(snapshot)
      expect(
        linter.verify(code, {
          ...manual,
          settings: { webmcp: { target } },
        }),
      ).toStrictEqual(messages)
    },
  )

  it('rejects unsupported target, preset and file options from JavaScript callers', () => {
    const sparseFiles: string[] = []

    sparseFiles.length = 1
    const badOptions: unknown[] = [
      { target: 'unknown' },
      { target: 'toString' },
      { target: '__proto__' },
      { preset: 'all' },
      { files: [] },
      { files: [123] },
      { files: sparseFiles },
    ]

    for (const options of badOptions) {
      expect(() => createConfig(options as WebMcpConfigOptions)).toThrow(
        'webmcp:',
      )
    }
  })

  it('rejects invalid manual settings even if the file contains no API calls', () => {
    const linter = new Linter()
    const sparseWrappers: unknown[] = []

    sparseWrappers.length = 1

    for (const settings of [
      { target: 'unknown' },
      { target: 'toString' },
      { target: '__proto__' },
      { wrappers: [{ module: '@app/webmcp' }] },
      { wrappers: sparseWrappers },
      null,
      [],
    ]) {
      expect(() =>
        linter.verify('const x = 1', [
          plugin.configs.recommended,
          { settings: { webmcp: settings } },
        ]),
      ).toThrow('webmcp:')
    }
  })

  it('creates independent target configurations and respects custom file globs', () => {
    const files = ['src/**/*.js']
    const config = createConfig({
      target: 'chrome-2026-09-01',
      preset: 'strict',
      files,
    })

    files.push('other/**/*.js')
    expect(config.files).toStrictEqual(['src/**/*.js'])
    expect(config.settings?.['webmcp']).toStrictEqual({
      target: 'chrome-2026-09-01',
    })
    expect(plugin.configs.recommended.settings).toStrictEqual(
      createConfig({ target: 'latest' }).settings,
    )
    expect(
      new Linter().verify('document.modelContext.registerTool({})', config, {
        filename: 'other/file.js',
      }),
    ).toStrictEqual([])
  })

  it('does not share analysis across target settings on repeated lint runs', () => {
    const linter = new Linter()
    const code = 'document.modelContext.executeTool(tool, "{}")'

    expect(linter.verify(code, createConfig())[0]?.ruleId).toBe(
      'webmcp/no-unsupported-api',
    )
    expect(
      linter.verify(code, createConfig({ target: 'chrome-2026-09-01' })),
    ).toStrictEqual([])
    expect(linter.verify(code, createConfig())[0]?.ruleId).toBe(
      'webmcp/no-unsupported-api',
    )
  })

  it('recognizes explicitly configured wrapper imports and their aliases', () => {
    const config = [
      plugin.configs.recommended,
      {
        settings: {
          webmcp: {
            wrappers: [
              {
                module: '@app/webmcp',
                imported: 'defineTool',
                toolArgument: 1,
                kind: 'definition',
              },
            ],
          },
        },
      },
    ]
    const linter = new Linter()
    const messages = linter.verify(
      'import {defineTool as define} from "@app/webmcp"; define("meta", {})',
      config,
    )

    expect(messages.map(message => message.ruleId)).toStrictEqual(
      Array.from({ length: 2 }, () => 'webmcp/require-tool-properties'),
    )
    expect(
      linter.verify(
        'import {defineTool as define} from "other"; define("meta", {})',
        config,
      ),
    ).toStrictEqual([])
    expect(
      linter.verify(
        'import {defineTool as define} from "@app/webmcp"; function f(define) { define("meta", {}) }',
        config,
      ),
    ).toStrictEqual([])
  })

  it('exposes no automatic fixes or suggestions that invent tool behavior', () => {
    for (const rule of Object.values(rules)) {
      expect(rule.meta.fixable).toBeUndefined()
      expect(rule.meta.hasSuggestions).toBeUndefined()
    }
  })

  it('links each rule to its documentation page', () => {
    for (const [name, rule] of Object.entries(rules)) {
      expect(rule.meta.docs?.url).toBe(
        `https://webmcp-plugin.ntnyq.dev/rules/${name}`,
      )
    }
  })

  it('reports dictionary and serialized schema omissions through Flat Config', () => {
    const messages = new Linter().verify(
      `
        document.modelContext.registerTool([])
        document.modelContext.executeTool([])
        document.modelContext.registerTool({
          name: 'search', description: 'Search', execute() {},
          inputSchema: {$schema: 42}, outputSchema: {$schema: null},
        })
        document.modelContext.registerTool({
          name: 'find', description: 'Find', execute() {},
          inputSchema: {properties: {query: {$ref: undefined, description: undefined}}},
        })
      `,
      [
        createConfig({ target: 'draft-2026-11-02', preset: 'strict' }),
        {
          rules: {
            'webmcp/valid-input-schema': [
              'error',
              { mode: 'json-schema', dialect: '2020-12' },
            ],
            'webmcp/valid-output-schema': [
              'error',
              { mode: 'json-schema', dialect: '2020-12' },
            ],
          },
        },
      ],
    )

    expect(messages.map(message => message.messageId)).toStrictEqual([
      ...Array.from({ length: 7 }, () => 'missing'),
      'schema',
      'schema',
      'missing',
    ])
    expect(messages.filter(message => message.severity === 2)).toHaveLength(9)
    expect(messages.filter(message => message.severity === 1)).toHaveLength(1)
  })
})
