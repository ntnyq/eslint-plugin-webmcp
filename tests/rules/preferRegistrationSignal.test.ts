import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

const chrome = { webmcp: { target: 'chrome-latest' } }

createRuleTester('latest').run(
  'prefer-registration-signal',
  rules['prefer-registration-signal'],
  {
    valid: [
      'toolManager.registerTool(tool,{signal})',
      'toolManager.registerTool(tool,{signal:undefined,...options})',
      'toolManager.registerTool(tool,options)',
      'toolManager.registerTool(...args)',
      'toolManager.registerTool()',
      'function f(toolManager){toolManager.registerTool(tool)}',
      'const {registerTool}=toolManager;registerTool(tool)',
      'other.registerTool(tool)',
      {
        code: 'toolManager.registerTool({name,execute,signal})',
        settings: chrome,
      },
      { code: 'toolManager.registerTool(tool)', settings: chrome },
      {
        code: 'toolManager.registerTool({name,execute,...options})',
        settings: chrome,
      },
    ],
    invalid: [
      ...[
        'tool',
        'tool,null',
        'tool,{}',
        'tool,{...options,signal:void 0}',
        '{name,execute,signal}',
      ].map(args => ({
        code: 'toolManager.registerTool(' + args + ')',
        errors: [
          {
            messageId: 'missing' as const,
            data: { location: 'the second argument' },
          },
        ],
      })),
      {
        code: 'toolManager.registerTool({name,execute},{signal})',
        settings: chrome,
        errors: [
          { messageId: 'missing', data: { location: 'the tool definition' } },
        ],
      },
      {
        code: 'const ctx=document.modelContext;ctx.registerTool(tool)',
        settings: { webmcp: { target: 'draft-2026-12-10' } },
        errors: [{ messageId: 'missing' }],
      },
    ],
  },
)
