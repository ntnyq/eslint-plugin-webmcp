import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'no-unconstructible-webmcp-objects',
  rules['no-unconstructible-webmcp-objects'],
  {
    valid: [
      'if(error instanceof ToolExecutionError) console.error(error.cause)',
      'class Tool{};new Tool()',
      'new ToolSource(window)',
      {
        code: 'new Tool();new ToolManager()',
        settings: { webmcp: { target: 'draft-2026-11-02' } },
      },
      {
        code: 'new ToolExecutionError()',
        settings: { webmcp: { target: 'draft-2026-12-18' } },
      },
    ],
    invalid: [
      {
        code: 'new Tool();new ToolManager()',
        settings: { webmcp: { target: 'draft-2026-12-18' } },
        errors: [{ messageId: 'illegal' }, { messageId: 'illegal' }],
      },
      { code: 'new ToolExecutionError()', errors: [{ messageId: 'illegal' }] },
      { code: 'new window.ToolManager()', errors: [{ messageId: 'illegal' }] },
      {
        code: 'const T=globalThis.Tool;new T()',
        errors: [{ messageId: 'illegal' }],
      },
    ],
  },
)
