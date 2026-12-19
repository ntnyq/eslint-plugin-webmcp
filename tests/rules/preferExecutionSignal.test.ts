import { rules } from '../../src/rules'
import { targets } from '../fixtures/profiles'
import { createRuleTester } from '../helpers'

const rule = rules['prefer-execution-signal']
const discover = 'const [tool] = await document.modelContext.getTools(); '

createRuleTester('draft-2026-12-18').run('prefer-execution-signal', rule, {
  valid: [
    discover + 'tool.execute(undefined, {signal: controller.signal})',
    discover + 'tool.execute(input, {signal: false})',
    discover + 'tool.execute(input, {...options})',
    discover + 'tool.execute(input, {signal: undefined, ...other})',
    discover + 'tool.execute(input, options)',
    discover + 'tool.execute = custom; tool.execute()',
    discover + 'tool[key] = custom; tool.execute()',
    discover + 'tool.execute(...args); tool.execute(input, ...options)',
    discover + 'const {execute} = tool; execute(input)',
    'document.modelContext.executeTool(tool, input)',
    'window.toolManager.registerTool({name, execute}); document.modelContext.getTools()',
    'tool.execute(input); other.execute()',
    'async function f(document) { const [tool] = await document.modelContext.getTools(); tool.execute() }',
  ],
  invalid: [
    ...[
      '',
      'input',
      '{signal}',
      'input, {}',
      'input, null',
      'input, undefined',
      'input, {...other, signal: void 0}',
    ].map(args => ({
      code: discover + `tool.execute(${args})`,
      errors: [{ messageId: 'missing' as const, data: { method: 'execute' } }],
    })),
    {
      code:
        discover +
        'const options = {signal: undefined}; tool?.execute(input, options)',
      errors: [{ messageId: 'missing' }],
    },
  ],
})

for (const { target, requiresJsonText } of targets) {
  const input = requiresJsonText ? '"{}"' : 'input'

  createRuleTester(target).run(target, rule, {
    valid: [
      `document.modelContext.executeTool(tool, ${input}, {signal})`,
      'document.modelContext.executeTool(tool, input, {...options})',
      'document.modelContext.executeTool(...args)',
      'document.modelContext.executeTool()',
      'const {executeTool} = document.modelContext; executeTool(tool, input)',
      discover + 'tool.execute(input)',
      ...(requiresJsonText ? ['document.modelContext.executeTool(tool)'] : []),
    ],
    invalid: [
      {
        code: `const ctx = document.modelContext; ctx.executeTool(tool${requiresJsonText ? ', "{}"' : ''})`,
        errors: [{ messageId: 'missing', data: { method: 'executeTool' } }],
      },
      {
        code: `document.modelContext.executeTool(tool, ${input}, {})`,
        errors: [{ messageId: 'missing' }],
      },
    ],
  })
}
