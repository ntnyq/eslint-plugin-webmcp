import { rules } from '../../src/rules'
import { targets } from '../fixtures/profiles'
import { createRuleTester } from '../helpers'

const rule = rules['no-duplicate-registration']
const register = 'toolManager.registerTool({name: "search", execute})'
const legacy =
  'document.modelContext.registerTool({name: "search", description, execute})'

createRuleTester('draft-2026-12-18').run('no-duplicate-registration', rule, {
  valid: [
    `${register}; toolManager.registerTool({name: "Search", execute})`,
    `${register}; ${legacy}`,
    `if (condition) { ${register} } else { ${register} }`,
    `if (condition) ${register}; ${register}`,
    `function first() { ${register} } function second() { ${register} }`,
    `function f(toolManager) { ${register}; ${register} }`,
    `condition && ${register}; ${register}`,
    `toolManager.registerTool({name: "search", execute}, {signal}); controller.abort(); ${register}`,
    `toolManager.registerTool({name: "search", execute}, options); ${register}`,
    `toolManager.registerTool({name: "search", execute}, {...options}); ${register}`,
    `toolManager.registerTool({name: "search", execute}, ...args); ${register}`,
    `toolManager.registerTool({name: "search", execute, ...unknown}); ${register}`,
    `toolManager.registerTool({name: dynamic, execute}); ${register}`,
    `const {registerTool} = toolManager; registerTool({name: "search", execute}); ${register}`,
    `toolManager?.registerTool({name: "search", execute}); ${register}`,
    {
      code: `import {define} from "tools"; define({name: "search", execute}); ${register}`,
      settings: {
        webmcp: {
          wrappers: [
            {
              module: 'tools',
              imported: 'define',
              kind: 'definition',
              toolArgument: 0,
            },
          ],
        },
      },
    },
  ],
  invalid: [
    {
      code: `${register}\nwindow.toolManager.registerTool({name: "search", execute: other})`,
      errors: [
        { messageId: 'duplicate', line: 2, data: { name: 'search', line: 1 } },
      ],
    },
    {
      code: `const {toolManager: manager} = globalThis; const name = "search"; const definition = {...unknown, name, execute}; manager["registerTool"](definition); ${register}`,
      errors: [{ messageId: 'duplicate' }],
    },
    {
      code: `async function setup() { await ${register}; await ${register} }`,
      errors: [{ messageId: 'duplicate' }],
    },
    {
      code: `toolManager.registerTool({name: "search", execute}, {signal: undefined}); ${register}; ${register}`,
      errors: [{ messageId: 'duplicate' }, { messageId: 'duplicate' }],
    },
  ],
})

for (const { target } of targets) {
  createRuleTester(target).run(target, rule, {
    valid: [`${register}; ${register}`, `${register}; ${legacy}`],
    invalid: [
      {
        code: `${legacy}; ${legacy}`,
        errors: [{ messageId: 'duplicate' }],
      },
    ],
  })
}
