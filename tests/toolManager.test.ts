import parser from '@typescript-eslint/parser'
import { Linter } from 'eslint'
import { describe, expect, it } from 'vitest'
import plugin, { createConfig } from '../src'
import { targets } from './fixtures/profiles'

function lint(
  code: string,
  config: Linter.Config = createConfig({
    target: 'draft-2026-12-18',
    preset: 'strict',
  }),
) {
  return new Linter()
    .verify(code, [config, { languageOptions: { parser } }])
    .map(({ ruleId, messageId }) => [ruleId, messageId])
}

describe('draft-2026-12-18', () => {
  it('keeps metadata optional and selects the correct event targets', () => {
    expect(
      lint(`
      const { toolManager: manager } = window
      manager.registerTool({name: 'internal', execute})
      globalThis['toolManager']?.registerTool({name: 'other', execute, naturalLanguageProperties: undefined})
      manager.waitForToolsUntil(pending)
      manager.addEventListener('toolactivated', start)
      manager.removeEventListener('toolcancel', cancel)
      document.modelContext.addEventListener('toolchange', refresh)
      const [tool] = await document.modelContext.getTools({fromOrigins: ['https://example.org']})
      tool.execute()
      tool.execute(undefined, {signal: controller.signal})
      tool.execute(...args)
      tool.execute({signal: false})
    `),
    ).toStrictEqual([])
  })

  it('identifies moved APIs without applying the old argument rules', () => {
    expect(
      lint(`
      const context = document.modelContext
      context.registerTool({})
      context.waitForToolsUntil()
      context.executeTool({}, false, {signal: 1})
      window.toolManager.getTools()
      window.toolManager.executeTool(tool)
      context.addEventListener('toolactivated', refresh)
      window.toolManager.removeEventListener('toolchange', refresh)
    `),
    ).toStrictEqual([
      ...Array.from({ length: 5 }, () => [
        'webmcp/no-unsupported-api',
        'moved',
      ]),
      ['webmcp/no-unknown-model-context-events', 'misplaced'],
      ['webmcp/no-unknown-model-context-events', 'misplaced'],
    ])
  })

  it('checks required fields and nested dictionaries independently', () => {
    expect(
      lint(`
      const manager = window.toolManager
      manager.registerTool({name: 'search', execute, naturalLanguageProperties: null})
      manager.registerTool({name, execute, naturalLanguageProperties: {description, inputSchema: undefined}})
      manager.registerTool({name, execute, naturalLanguageProperties: { ...unknown, outputSchema: undefined }})
      manager.registerTool({name, execute, naturalLanguageProperties: {...unknown}})
      manager.registerTool({name, execute, naturalLanguageProperties: {get description() {return ''}}})
      manager.registerTool({name, execute, naturalLanguageProperties: dynamic})
    `),
    ).toStrictEqual([
      ['webmcp/require-tool-properties', 'invalidMetadata'],
      ...Array.from({ length: 3 }, () => [
        'webmcp/require-tool-properties',
        'missing',
      ]),
    ])
  })

  it('routes all metadata checks to the nested dictionary', () => {
    expect(
      lint(`
      const metadata = {
        description: ' ',
        inputSchema: {properties: {query: {type: 'string'}}},
        outputSchema: {toJSON: () => 42},
        annotations: {debugging: 'false'},
        extra: true
      }
      window.toolManager.registerTool({
        name: 'search', execute, inputSchema: null, naturalLanguageProperties: metadata
      })
    `),
    ).toStrictEqual([
      ['webmcp/no-empty-description', 'empty'],
      ['webmcp/prefer-parameter-descriptions', 'missing'],
      ['webmcp/valid-output-schema', 'serializedObject'],
      ['webmcp/valid-annotations', 'boolean'],
      ['webmcp/no-unknown-tool-properties', 'unknown'],
      ['webmcp/no-unknown-tool-properties', 'misplaced'],
    ])
  })

  it('checks registration options, readiness and extracted methods', () => {
    expect(
      lint(`
      const manager = window.toolManager!
      manager.registerTool()
      manager.registerTool(definition, {exposedTo: ['*'], signal: AbortSignal.abort(), invalid: true})
      manager.waitForToolsUntil()
      const { registerTool: register } = manager
      register({})
      const [tool] = await document.modelContext.getTools()
      const { execute } = tool
      execute(false)
    `),
    ).toStrictEqual([
      ['webmcp/require-api-arguments', 'missing'],
      ['webmcp/valid-origin-list', 'url'],
      ['webmcp/no-preaborted-registration-signal', 'aborted'],
      ['webmcp/no-unknown-api-options', 'unknown'],
      ['webmcp/require-api-arguments', 'promise'],
      ['webmcp/no-unbound-api-call', 'unbound'],
      ['webmcp/no-unbound-api-call', 'unbound'],
    ])
  })

  it('checks the input and options on discovered Tool receivers', () => {
    expect(
      lint(`
      const context = document.modelContext
      const [tool] = await context.getTools()
      if (tool) await tool.execute('text', {signal: false, exposedTo: []})
      const list = await context.getTools()
      const second = list[1]!
      second?.['execute']({toJSON: () => false})
      ;(await context.getTools())[0].execute({value: 1n})
      for (const handle of await context.getTools()) handle.execute(null)
    `),
    ).toStrictEqual([
      ['webmcp/no-incompatible-execute-arguments', 'object'],
      ['webmcp/valid-abort-signal', 'invalid'],
      ['webmcp/no-unknown-api-options', 'unknown'],
      ['webmcp/no-incompatible-execute-arguments', 'serializedObject'],
      ['webmcp/no-incompatible-execute-arguments', 'serialization'],
      ['webmcp/no-incompatible-execute-arguments', 'object'],
    ])
  })

  it('ignores uncertain origins, shadowed globals, mutations and escapes', () => {
    expect(
      lint(`
      function local(window, globalThis, document, toolManager) {
        window.toolManager.registerTool({})
        globalThis.toolManager.waitForToolsUntil()
        toolManager.registerTool({})
        document.modelContext.registerTool({})
      }
      async function localDocument(document) {
        const [tool] = await document.modelContext.getTools()
        tool.execute(1)
      }
      const manager = window.toolManager
      manager.registerTool = custom
      manager.registerTool({})
      const [tool] = await other.getTools()
      tool.execute('text')
      const [escaped, changed, defaulted = fallback] = await document.modelContext.getTools()
      consume(escaped)
      escaped.execute(1)
      changed.execute = custom
      changed.execute(1)
      defaulted.execute(1)
      const list = await document.modelContext.getTools()
      list[0] = other
      list[0].execute(1)
      arbitrary.execute(false)
    `),
    ).toStrictEqual([])
  })

  it('applies nested metadata to configured definition wrappers and optional policies', () => {
    expect(
      lint(
        `
      import {define} from 'tools'
      define({name, execute})
      define({name, execute, naturalLanguageProperties: { description: 'TODO', inputSchema: {}, outputSchema: false }})
    `,
        {
          ...plugin.configs.strict,
          settings: {
            webmcp: {
              target: 'draft-2026-12-18',
              wrappers: [
                {
                  module: 'tools',
                  imported: 'define',
                  toolArgument: 0,
                  kind: 'definition',
                },
              ],
            },
          },
          rules: {
            ...plugin.configs.strict.rules,
            'webmcp/prefer-tool-title': 'warn',
            'webmcp/max-description-length': ['warn', { tool: 2 }],
            'webmcp/require-explicit-annotations': [
              'warn',
              { fields: ['debugging'] },
            ],
          },
        },
      ),
    ).toStrictEqual([
      ['webmcp/prefer-tool-title', 'title'],
      ['webmcp/require-explicit-annotations', 'missing'],
      ['webmcp/no-placeholder-description', 'placeholder'],
      ['webmcp/max-description-length', 'long'],
      ['webmcp/valid-output-schema', 'object'],
    ])
  })

  it('keeps old and new registrations separate within one flat config', () => {
    const linter = new Linter()
    const configs = [
      createConfig({ target: 'draft-2026-12-10', files: ['legacy/*.js'] }),
      createConfig({ target: 'draft-2026-12-18', files: ['current/*.js'] }),
    ]
    const code = `
      document.modelContext.registerTool({name, description, execute})
      window.toolManager.registerTool({ name, execute, naturalLanguageProperties: {description} })
    `

    for (const filename of [
      'legacy/app.js',
      'current/app.js',
      'legacy/other.js',
    ]) {
      const messages = linter.verify(code, configs, { filename })

      expect(messages.map(message => message.messageId)).toStrictEqual(
        filename.startsWith('legacy/') ? [] : ['moved', 'missing', 'missing'],
      )
    }
  })

  it.each(targets)(
    'leaves ToolManager and Tool.execute untouched on $target',
    ({ target }) => {
      const code = `
      window.toolManager.registerTool({})
      const [tool] = await document.modelContext.getTools()
      tool.execute(1)
    `

      expect(
        lint(code, createConfig({ target, preset: 'strict' })),
      ).toStrictEqual([])
    },
  )
})
