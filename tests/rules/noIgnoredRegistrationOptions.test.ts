import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'no-ignored-registration-options',
  rules['no-ignored-registration-options'],
  {
    valid: [
      'toolManager.registerTool({ name, execute, signal, exposedToOrigins: [], composedUnderAncestorOrigins: [] })',
      'toolManager.registerTool(tool)',
      'toolManager.registerTool(...args, options)',
      'toolManager.registerTool(tool, ...args)',
      'function register(toolManager) { toolManager.registerTool(tool, options) }',
      'other.registerTool(tool, options)',
      'const { registerTool } = toolManager; registerTool(tool, options)',
      'new ToolSource(window, {signal}).tools[0].execute(input, {signal})',
      ...(['draft-2026-12-18', 'draft-2026-12-24'] as const).map(target => ({
        code: 'toolManager.registerTool(tool, {signal})',
        settings: { webmcp: { target } },
      })),
      {
        code: 'document.modelContext.registerTool(tool, {signal})',
        settings: { webmcp: { target: 'draft-2026-12-10' } },
      },
    ],
    invalid: [
      {
        code: 'toolManager.registerTool(tool,\n {signal, exposedToOrigins: []})',
        errors: [
          {
            messageId: 'ignoredOptions',
            line: 2,
            data: { target: 'draft-2026-12-29' },
          },
        ],
      },
      {
        code: 'const manager = window.toolManager; manager.registerTool(tool, options)',
        errors: [{ messageId: 'ignoredOptions' }],
      },
      {
        code: 'globalThis.toolManager["registerTool"](tool, {}, ...rest)',
        settings: { webmcp: { target: 'chrome-latest' } },
        errors: [
          {
            messageId: 'ignoredOptions',
            data: { target: 'chrome-2026-12-24' },
          },
        ],
      },
    ],
  },
)
