import { rules } from '../../src/rules'
import { createRuleTester, registerTool } from '../helpers'

const tester = createRuleTester()

tester.run('valid-execute', rules['valid-execute'], {
  valid: [
    registerTool('execute: false, ["exe" + "cute"]: callback'),
    registerTool('execute: false, ["exe" + suffix]: callback'),
    registerTool('execute: false, ["__pro" + "to__"]: base'),
    registerTool('execute: void getCallback()'),
    registerTool('execute: enabled && callback'),
    'function f(document) { document.modelContext["register" + "Tool"]({execute: false}) }',
    'document.modelContext["register" + suffix]({execute: false})',
    'function f(undefined) { document.modelContext.registerTool({execute: undefined}) }',
    registerTool('execute() { return "ok" }'),
    registerTool('execute: () => ({ ok: true })'),
    registerTool('execute: async () => "ok"'),
    registerTool('execute: callback'),
    registerTool('execute: callback.bind(receiver)'),
    registerTool('execute: undefined'),
    registerTool('get execute() { return callback }'),
    registerTool('execute: false, ...unknown'),
  ],
  invalid: [
    {
      code: 'document.modelContext["register" + "Tool"]({["exe" + "cute"]: false})',
      errors: [{ messageId: 'invalid' }],
    },
    {
      code: 'toolManager[`register${"Tool"}`]({ ...unknown, [`exe${"cute"}`]: false })',
      settings: { webmcp: { target: 'latest' } },
      errors: [{ messageId: 'invalid' }],
    },
    ...[
      '`run-${id}`',
      '!enabled',
      'typeof callback',
      '"run" + "Tool"',
      'null',
      'false',
      '123',
      "'execute'",
      '{}',
      '[]',
      '/pattern/',
      'class {}',
    ].map(value => ({
      code: registerTool(`execute: ${value}`),
      errors: [{ messageId: 'invalid' as const }],
    })),
  ],
})
