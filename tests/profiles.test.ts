import { Linter } from 'eslint'
import { describe, expect, it } from 'vitest'
import plugin, { createConfig } from '../src'
import { targets } from './fixtures/profiles'

describe('profile integration', () => {
  it('isolates output schemas and native Tool diagnostics across targets and presets', () => {
    const linter = new Linter()
    const code = `
      document.modelContext.registerTool({name: 'inspect', description: 'Inspect state', execute() {}, outputSchema: null})
      document.modelContext.executeTool({name: 'inspect', description: 'Inspect state', window, origin}, {})
    `

    for (const preset of ['recommended', 'strict'] as const) {
      for (const {
        target,
        supportsOutputSchema,
        requiresNativeTool,
        requiresJsonText,
      } of [...targets, ...targets.toReversed()]) {
        const expected: { ruleId: string; messageId: string }[] = []

        if (supportsOutputSchema) {
          expected.push({
            ruleId: 'webmcp/valid-output-schema',
            messageId: 'object',
          })
        } else if (preset === 'strict') {
          expected.push({
            ruleId: 'webmcp/no-unknown-tool-properties',
            messageId: 'unknown',
          })
        }

        if (requiresNativeTool) {
          expected.push({
            ruleId: 'webmcp/valid-registered-tool',
            messageId: 'native',
          })
        }

        if (requiresJsonText) {
          expected.push({
            ruleId: 'webmcp/no-incompatible-execute-arguments',
            messageId: 'text',
          })
        }

        expect(
          linter
            .verify(code, createConfig({ target, preset }))
            .map(message => ({
              ruleId: message.ruleId,
              messageId: message.messageId,
            })),
        ).toStrictEqual(expected)
      }
    }
  })

  it.each(targets)(
    'applies both presets to the historical API on $target',
    ({ target, requiresNativeTool, requiresJsonText }) => {
      const linter = new Linter()
      const attribute = target === 'chrome-2026-11-07' ? 'window' : 'source'
      const code = `
        const ctx = document.modelContext
        ctx.ontoolchange = refresh
        document.modelContext.ontoolactivated = start
        window.ontoolcancel = cancel
        ctx.registerTool({name: 'search', description, execute})
        ctx.registerTool({name: 'search', description, execute})
        const [tool] = await ctx.getTools()
        tool.${attribute} = other
        tool.name = "other"
        document.modelContext.executeTool(otherTool, ${requiresJsonText ? '"{}"' : '{}'})
      `
      const readonly = requiresNativeTool
        ? [
            ['webmcp/no-mutating-discovered-tool', 'readonly', 2],
            ['webmcp/no-mutating-discovered-tool', 'readonly', 2],
          ]
        : []
      const september =
        target === 'draft-2026-09-04' || target === 'chrome-2026-09-01'
      const diagnostics = (config: Linter.Config) =>
        linter
          .verify(code, config)
          .map(({ ruleId, messageId, severity }) => [
            ruleId,
            messageId,
            severity,
          ])

      expect(diagnostics(createConfig({ target }))).toStrictEqual(readonly)
      expect(
        diagnostics(createConfig({ target, preset: 'strict' })),
      ).toStrictEqual([
        ...(september
          ? []
          : [['webmcp/no-misplaced-event-handlers', 'misplaced', 1]]),
        ['webmcp/no-duplicate-registration', 'duplicate', 1],
        ...readonly,
      ])
    },
  )

  it('allows legacy files to defer the new checks while retaining existing diagnostics', () => {
    const files = ['legacy/**/*.js']
    const config = [
      createConfig({ target: 'draft-2026-12-10', preset: 'strict', files }),
      {
        files,
        rules: {
          'webmcp/no-mutating-discovered-tool': 'off',
          'webmcp/no-duplicate-registration': 'off',
          'webmcp/no-misplaced-event-handlers': 'off',
        },
      },
    ] satisfies Linter.Config[]
    const code = `
      document.modelContext.registerTool({name: 'search', description, execute})
      document.modelContext.registerTool({name: 'search', description, execute})
      window.ontoolcancel = cancel
      const [tool] = await document.modelContext.getTools()
      tool.title = title
      document.modelContext.executeTool(otherTool, false)
    `

    expect(
      new Linter()
        .verify(code, config, { filename: 'legacy/app.js' })
        .map(message => message.ruleId),
    ).toStrictEqual(['webmcp/no-incompatible-execute-arguments'])
  })

  it.each(targets)(
    'checks JSON serialization for $target',
    ({ target, requiresJsonObject, requiresJsonText }) => {
      const code = `
        document.modelContext.registerTool({
          name: 'inspect', description: 'Inspect state', execute() {},
          inputSchema: { toJSON() { return 1 } },
          outputSchema: { toJSON: () => null },
        })
        document.modelContext.executeTool(tool, { toJSON: () => false })
        document.modelContext.executeTool(tool, { query: [1n] })
      `

      expect(
        new Linter()
          .verify(code, createConfig({ target }))
          .map(({ ruleId, messageId }) => [ruleId, messageId]),
      ).toStrictEqual(
        requiresJsonObject
          ? [
              ['webmcp/valid-input-schema', 'serializedObject'],
              ['webmcp/valid-output-schema', 'serializedObject'],
              ['webmcp/no-incompatible-execute-arguments', 'serializedObject'],
              ['webmcp/no-incompatible-execute-arguments', 'serialization'],
            ]
          : requiresJsonText
            ? [
                ['webmcp/no-incompatible-execute-arguments', 'text'],
                ['webmcp/no-incompatible-execute-arguments', 'text'],
              ]
            : [],
      )
    },
  )

  it('uses the December 18 draft for both presets and manual configurations', () => {
    for (const config of [
      plugin.configs.recommended,
      plugin.configs.strict,
      createConfig(),
    ]) {
      expect(config.settings?.['webmcp']).toStrictEqual({
        target: 'draft-2026-12-18',
      })
    }

    expect(
      new Linter().verify(
        'window.toolManager.addEventListener("toolactivated", refresh)',
        {
          plugins: { webmcp: plugin },
          rules: { 'webmcp/no-unknown-model-context-events': 'error' },
        },
      ),
    ).toStrictEqual([])
    expect(
      new Linter()
        .verify(
          'window.toolManager.registerTool({naturalLanguageProperties: {outputSchema: null}})',
          {
            plugins: { webmcp: plugin },
            rules: { 'webmcp/valid-output-schema': 'error' },
          },
        )
        .map(message => message.messageId),
    ).toStrictEqual(['object'])
    expect(
      new Linter()
        .verify(
          'document.modelContext.executeTool(tool); window.toolManager.waitForToolsUntil()',
          {
            plugins: { webmcp: plugin },
            rules: {
              'webmcp/no-unsupported-api': 'error',
              'webmcp/require-api-arguments': 'error',
            },
          },
        )
        .map(message => message.messageId),
    ).toStrictEqual(['moved', 'promise'])
  })

  it.each(targets)(
    'scopes tool readiness checks to $target',
    ({ target, supportsWaitForToolsUntil }) => {
      const code = `
        const context = document.modelContext
        context["waitForToolsUntil"]()
        const { waitForToolsUntil } = context
        waitForToolsUntil(pending)
        navigator.modelContext.waitForToolsUntil(pending)
        context.waitForToolsUntil(pending)
        context.waitForToolsUntil({ then: resolve => resolve() })
        context.waitForToolsUntil(undefined)
        context.waitForToolsUntil(...args)
        document.modelContext.waitForToolsUntil.call(document.modelContext, pending)
        document.modelContext.waitForToolsUntil.bind(document.modelContext)(pending)
        const escaped = document.modelContext
        use(escaped)
        escaped.waitForToolsUntil()
        function useOther(document) { document.modelContext.waitForToolsUntil() }
        other.waitForToolsUntil()
      `

      expect(
        new Linter()
          .verify(code, createConfig({ target, preset: 'strict' }))
          .map(({ ruleId, messageId }) => [ruleId, messageId]),
      ).toStrictEqual(
        supportsWaitForToolsUntil
          ? [
              ['webmcp/require-api-arguments', 'promise'],
              ['webmcp/no-unbound-api-call', 'unbound'],
              ['webmcp/no-unsupported-api', 'legacy'],
            ]
          : [],
      )
    },
  )

  it('keeps diagnostics isolated when switching between old and new targets', () => {
    const linter = new Linter()
    const code = `
      document.modelContext.registerTool({ name: 'inspect', description: 'Inspect state', execute() {}, annotations: { debugging: false } })
      document.modelContext.addEventListener('toolactivated', refresh)
      document.modelContext.executeTool(tool, {})
    `

    for (const { target, supportsDebugging, requiresJsonText } of [
      ...targets,
      ...targets.toReversed(),
    ]) {
      expect(
        linter
          .verify(code, createConfig({ target, preset: 'strict' }))
          .map(message => message.messageId),
      ).toStrictEqual([
        ...(supportsDebugging ? [] : ['unknown', 'unknown']),
        ...(requiresJsonText ? ['text'] : []),
      ])
    }
  })
})
