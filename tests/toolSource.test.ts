import parser from '@typescript-eslint/parser'
import { Linter } from 'eslint'
import { describe, expect, it } from 'vitest'
import plugin, { createConfig } from '../src'
import { targets } from './fixtures/profiles'

function lint(code: string, config: Linter.Config = plugin.configs.strict) {
  return new Linter()
    .verify(code, [config, { languageOptions: { parser } }])
    .map(({ ruleId, messageId }) => [ruleId, messageId])
}

const early = ['webmcp/no-immediate-tool-access', 'early']
const input = ['webmcp/no-incompatible-execute-arguments', 'object']
const origin = ['webmcp/valid-origin-list', 'url']
const option = ['webmcp/no-unknown-api-options', 'unknown']
const signal = ['webmcp/valid-abort-signal', 'invalid']
const event = ['webmcp/no-unknown-model-context-events', 'unknown']

describe('ToolSource', () => {
  const previousDraft = createConfig({
    target: 'draft-2026-12-24',
    preset: 'strict',
  })

  it.each([
    ...targets.map(({ target }) => target),
    'draft-2026-12-18' as const,
  ])('keeps ToolSource diagnostics off on %s', target => {
    const code = `const source = new ToolSource(document, {signal: AbortSignal.abort()})
      const list = source.tools
      list[0].execute(false)
      list.push(tool)
      source.onchange = () => render(list)
      new ToolSource()
      new ToolExecutionError()`

    for (const preset of ['recommended', 'strict'] as const) {
      const config = createConfig({ target, preset })

      expect(
        lint(code, {
          ...config,
          rules: {
            ...config.rules,
            'webmcp/prefer-tool-source-signal': 'warn',
          },
        }),
      ).toStrictEqual([])
    }
  })

  it('checks constructor arguments, static options and the two registration lists independently', () => {
    expect(
      lint(
        `
      new ToolSource()
      new window.ToolSource(frame, { fromOrigins:['*'], signal:null, exposedToOrigins:[] })
      new globalThis['ToolSource'](...args)
      toolManager.registerTool(tool, { exposedTo:[], exposedToOrigins:['*'], composedUnderAncestorOrigins:['*','https://example.com/path'] })
      toolManager.registerTool(tool, { exposedToOrigins:false, composedUnderAncestorOrigins:['/'] })
    `,
        previousDraft,
      ),
    ).toStrictEqual([
      ['webmcp/valid-tool-source', 'window'],
      origin,
      signal,
      option,
      option,
      origin,
      origin,
      ['webmcp/prefer-canonical-origin', 'canonical'],
      ['webmcp/valid-origin-list', 'list'],
      origin,
    ])
  })

  it('accepts the singleton ancestor wildcard and preserves uncertain spreads', () => {
    expect(
      lint(
        `
      const wildcard = '*'
      toolManager.registerTool(tool, { exposedToOrigins:['https://example.com'], composedUnderAncestorOrigins:[wildcard] })
      toolManager.registerTool(other, { composedUnderAncestorOrigins:['*',...others] })
      new ToolSource(window, {fromOrigins:[],signal:controller.signal})
    `,
        previousDraft,
      ),
    ).toStrictEqual([])
  })

  it('follows sources captured by change callbacks and local aliases', () => {
    expect(
      lint(`
      const Constructor = window.ToolSource
      const source = new Constructor(frame)
      const alias = source
      alias.onchange = () => {
        const tool = alias.tools.find(t => t.name === 'search')
        if (tool) tool.execute(false, {signal:1})
      }
      const list = source['tools']
      const [first] = list
      first.execute('text' as const)
      for (const tool of source.tools) tool.execute(null)
      source.tools[0]?.execute(42)
      source.tools.at(-1)?.execute({}, {fromOrigins:[]})
      const {execute} = source.tools[0]
      execute()
    `),
    ).toStrictEqual([
      input,
      signal,
      early,
      input,
      input,
      input,
      option,
      ['webmcp/no-unbound-api-call', 'unbound'],
    ])
  })

  it('recognizes destructured lists and repeated reads of frozen arrays', () => {
    expect(
      lint(`
      const {tools: handles} = new globalThis.ToolSource(window)
      handles[0].execute(false)
      const [tool] = handles
      tool.execute('text')
    `),
    ).toStrictEqual([early, input, early, input])
  })

  it('recognizes renamed global constructors and skips destructuring defaults', () => {
    expect(
      lint(`
      const {ToolSource: Source} = window
      const {ToolSource: Maybe = fallback} = globalThis
      new Source(window, {signal: false})
      new Maybe(window, {signal: false})
    `),
    ).toStrictEqual([signal])
  })

  it('keeps December 18 registrations and discovery isolated', () => {
    const previous = createConfig({
      target: 'draft-2026-12-18',
      preset: 'strict',
    })

    expect(
      lint(
        `
      toolManager.registerTool(definition, {exposedTo:['https://example.com'],exposedToOrigins:[],composedUnderAncestorOrigins:[]})
      const [tool] = await document.modelContext.getTools({fromOrigins:[],signal:false})
      tool.execute({count:1n})
    `,
        previous,
      ),
    ).toStrictEqual([
      option,
      option,
      option,
      ['webmcp/no-incompatible-execute-arguments', 'serialization'],
    ])
  })

  it('checks read-only source and tool attributes', () => {
    expect(
      lint(`
      const source = new ToolSource(window)
      source.tools = []
      delete source.source
      source.tools[0].name = 'other'
    `),
    ).toStrictEqual([
      ['webmcp/no-mutating-tool-source', 'readonly'],
      ['webmcp/no-mutating-tool-source', 'readonly'],
      early,
      ['webmcp/no-mutating-discovered-tool', 'readonly'],
    ])
  })

  it('reports removed discovery and events while preserving DOM change handlers', () => {
    expect(
      lint(`
      document.modelContext.getTools({fromOrigins:false})
      const source = new ToolSource(window)
      source.addEventListener('change', refresh)
      source.removeEventListener('toolchange', refresh)
      document.modelContext.addEventListener('toolchange',refresh)
      window.toolManager.addEventListener('toolcancel',cancel)
      toolManager.addEventListener('change',refresh)
      toolManager.ontoolactivated = start
      document.modelContext.ontoolchange = refresh
      toolManager.onchange = refresh
      window.onchange = document.onchange = refresh
    `),
    ).toStrictEqual([
      ['webmcp/no-unsupported-api', 'moved'],
      event,
      ['webmcp/no-unsupported-api', 'eventTarget'],
      ['webmcp/no-unsupported-api', 'eventTarget'],
      ['webmcp/no-unsupported-api', 'eventTarget'],
      ['webmcp/no-misplaced-event-handlers', 'removed'],
      ['webmcp/no-misplaced-event-handlers', 'removed'],
      ['webmcp/no-misplaced-event-handlers', 'misplaced'],
    ])
  })

  it('skips shadowed globals, escapes, unrelated lists and historical targets', () => {
    const code = `
      function local(ToolSource,window,globalThis) {
        new ToolSource().tools[0].execute(false)
        new window.ToolSource()
        new globalThis.ToolSource()
      }
      const escaped = new ToolSource(window)
      use(escaped)
      escaped.tools[0].execute(false)
      other.tools[0].execute(false)
    `

    expect(lint(code)).toStrictEqual([])
    expect(
      lint(
        'new ToolSource().tools[0].execute(false)',
        createConfig({ target: 'draft-2026-12-18' }),
      ),
    ).toStrictEqual([])
  })

  it('allows cloneable BigInt inputs and keeps schema JSON checks', () => {
    expect(
      lint(`
      const [tool] = new ToolSource(window).tools
      tool.execute({count:1n})
      tool.execute({toJSON:()=>false})
      tool.execute({toJSON:()=>({count:1n})})
      toolManager.registerTool({name:'search',execute,naturalLanguageProperties:{
        description:'Search products',inputSchema:{count:1n},outputSchema:{toJSON:()=>false}
      }})
    `),
    ).toStrictEqual([
      early,
      ['webmcp/no-incompatible-execute-arguments', 'serializedObject'],
      ['webmcp/no-incompatible-execute-arguments', 'serialization'],
      ['webmcp/valid-input-schema', 'serialization'],
      ['webmcp/valid-output-schema', 'serializedObject'],
    ])
  })
})

describe.each(['draft-2026-12-29', 'chrome-2026-12-24'] as const)(
  '%s',
  target => {
    const config = createConfig({ target, preset: 'strict' })

    it('checks inline options once and keeps nested metadata separate', () => {
      expect(
        lint(
          `
      const tool = {
        name: 'search', execute() { return 1n },
        signal: false, exposedToOrigins: ['*'], composedUnderAncestorOrigins: ['*'],
        exposedTo: [],
        naturalLanguageProperties: {
          description: 'Search products', inputSchema: {}, outputSchema: {},
          annotations: {effectHint: true}
        }
      }
      window.toolManager.registerTool(tool)
    `,
          config,
        ),
      ).toStrictEqual([
        ['webmcp/valid-execute-result', 'json'],
        signal,
        origin,
        ['webmcp/no-unknown-tool-properties', 'unknown'],
        ['webmcp/valid-annotations', 'enum'],
      ])
    })

    it('checks composition, cancellation and origin formatting on the tool', () => {
      expect(
        lint(
          `
      toolManager.registerTool({
        name: 'search', execute() { return 1n },
        signal: AbortSignal.abort(),
        composedUnderAncestorOrigins: ['*'],
        exposedToOrigins: ['https://example.com/path']
      })
    `,
          config,
        ),
      ).toStrictEqual([
        ['webmcp/no-preaborted-registration-signal', 'aborted'],
        ['webmcp/no-ineffective-composition-options', 'ineffective'],
        ['webmcp/prefer-canonical-origin', 'canonical'],
      ])
    })

    it('uses only the inline signal for duplicate registration checks', () => {
      expect(
        lint(
          `
      toolManager.registerTool({name:'a', execute, signal})
      toolManager.registerTool({name:'a', execute})
      toolManager.registerTool({name:'b', execute}, {signal:false})
      toolManager.registerTool({name:'b', execute})
      toolManager.registerTool({...options, name:'c', execute})
      toolManager.registerTool({name:'c', execute})
    `,
          config,
        ),
      ).toStrictEqual([
        ['webmcp/no-ignored-registration-options', 'ignoredOptions'],
        ['webmcp/no-duplicate-registration', 'duplicate'],
      ])
    })

    it('preserves discovery and execution option positions', () => {
      expect(
        lint(
          `
      const source = new ToolSource(window, {fromOrigins: ['*']})
      source.onchange = () => {
        const [tool] = source.tools
        tool.execute(false, {signal: 1})
      }
    `,
          config,
        ),
      ).toStrictEqual([origin, input, signal])
    })
  },
)
