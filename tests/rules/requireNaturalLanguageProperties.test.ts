import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

const tester = createRuleTester('draft-2026-12-18')

tester.run(
  'require-natural-language-properties',
  rules['require-natural-language-properties'],
  {
    valid: [
      'window.toolManager.registerTool({name, execute, naturalLanguageProperties: {description, inputSchema, outputSchema}})',
      'toolManager.registerTool({name, execute, naturalLanguageProperties: data})',
      'window.toolManager.registerTool({name, execute, ...unknown})',
      'window.toolManager.registerTool({naturalLanguageProperties: undefined, ...other})',
      'window.toolManager.registerTool(factory())',
      'function local(window) { window.toolManager.registerTool({}) }',
      'function local(toolManager) { toolManager.registerTool({}) }',
      'custom.registerTool({})',
      {
        code: 'document.modelContext.registerTool({name, description, execute})',
        settings: { webmcp: { target: 'draft-2026-12-10' } },
      },
    ],
    invalid: [
      {
        code: 'window.toolManager.registerTool({name, execute})',
        errors: [{ messageId: 'missing' }],
      },
      {
        code: 'const manager = globalThis.toolManager; manager.registerTool({...tool, naturalLanguageProperties: undefined})',
        errors: [{ messageId: 'missing' }],
      },
    ],
  },
)
