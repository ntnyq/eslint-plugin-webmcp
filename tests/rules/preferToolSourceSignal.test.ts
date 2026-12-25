import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'prefer-tool-source-signal',
  rules['prefer-tool-source-signal'],
  {
    valid: [
      'toolManager.ToolSource(window)',
      {
        code: 'document.modelContext.ToolSource(window)',
        settings: { webmcp: { target: 'draft-2026-12-10' } },
      },
      'const controller=new AbortController()\nnew ToolSource(window,{signal:controller.signal})',
      'new ToolSource(window,options)',
      'new ToolSource(window,{...options})',
      {
        code: 'new ToolSource(window)',
        settings: { webmcp: { target: 'draft-2026-12-18' } },
      },
    ],
    invalid: [
      { code: 'new ToolSource(window)', errors: [{ messageId: 'missing' }] },
      {
        code: 'new ToolSource(window,{signal:undefined})',
        errors: [{ messageId: 'missing' }],
      },
    ],
  },
)
