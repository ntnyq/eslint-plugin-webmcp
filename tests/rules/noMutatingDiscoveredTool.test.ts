import { rules } from '../../src/rules'
import { targets } from '../fixtures/profiles'
import { createRuleTester } from '../helpers'

const rule = rules['no-mutating-discovered-tool']
const discover = 'const [tool] = await document.modelContext.getTools(); '

createRuleTester('draft-2026-12-18').run('no-mutating-discovered-tool', rule, {
  valid: [
    discover + 'const copy = {...tool}; copy.name = "copy"',
    discover +
      'tool.extra = 1; tool.window = window; tool.execute = fn; tool[key] = value',
    discover +
      'tool.inputSchema.title = title; tool.annotations.debugging = true; read(tool.name)',
    discover + 'consume(tool); tool.name = name',
    'const [tool] = await other.getTools(); tool.name = name',
    'const [tool = fallback] = await document.modelContext.getTools(); tool.name = name',
    'let [tool] = await document.modelContext.getTools(); tool = other; tool.name = name',
    'const tools = await document.modelContext.getTools(); tools[0] = other; tools[0].name = name',
    'async function f(document) { const [tool] = await document.modelContext.getTools(); tool.name = name }',
    'const get = document.modelContext.getTools; const [tool] = await get(); tool.name = name',
    'const tool = {name, execute}; tool.name = "search"',
  ],
  invalid: [
    ...[
      'name',
      'description',
      'title',
      'source',
      'origin',
      'inputSchema',
      'outputSchema',
      'annotations',
    ].map(property => ({
      code: discover + `tool.${property} = value`,
      errors: [{ messageId: 'readonly' as const, data: { property } }],
    })),
    {
      code:
        discover +
        'const alias = tool; if (alias) alias!["name"] += suffix; delete tool.title',
      errors: [{ messageId: 'readonly' }, { messageId: 'readonly' }],
    },
    {
      code: 'const tools = await document.modelContext.getTools(); tools[1]!.title++',
      errors: [{ messageId: 'readonly' }],
    },
    {
      code: 'for (const tool of await document.modelContext.getTools()) ({origin: tool.origin} = data)',
      errors: [{ messageId: 'readonly' }],
    },
    {
      code: 'const ctx = document.modelContext; (await ctx.getTools())[0].outputSchema = {}',
      errors: [{ messageId: 'readonly' }],
    },
  ],
})

for (const { target, requiresNativeTool } of targets) {
  const early = target === 'chrome-2026-11-07'

  createRuleTester(target).run(target, rule, {
    valid: [
      discover + (early ? 'tool.source = other' : 'tool.window = other'),
      ...(requiresNativeTool
        ? []
        : [discover + 'tool.name = name; tool.origin = origin']),
    ],
    invalid: requiresNativeTool
      ? [
          {
            code:
              discover +
              (early ? 'tool.window = other' : 'tool.source = other'),
            errors: [{ messageId: 'readonly' }],
          },
        ]
      : [],
  })
}
