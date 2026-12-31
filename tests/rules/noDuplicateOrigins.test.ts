import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

const list = '["https://example.com","https://EXAMPLE.com:443/path"]'

createRuleTester('latest').run(
  'no-duplicate-origins',
  rules['no-duplicate-origins'],
  {
    valid: [
      'new ToolSource(window,{fromOrigins:["https://a","http://a","https://a:444",dynamic,...others]})',
      'new ToolSource(window,{fromOrigins:["data:,a","data:,a","bad","bad",origin,origin]})',
      'toolManager.registerTool({name,execute,exposedToOrigins:["https://a"],composedUnderAncestorOrigins:["https://a"]})',
      'toolManager.registerTool({name,execute,composedUnderAncestorOrigins:["*","*"]})',
      'toolManager.registerTool({name,execute,exposedToOrigins:' +
        list +
        ',...options})',
      'function f(ToolSource){new ToolSource(window,{fromOrigins:' +
        list +
        '})}',
      'other.registerTool(tool,{exposedToOrigins:' + list + '})',
    ],
    invalid: [
      {
        code:
          'const fromOrigins=' + list + ';new ToolSource(window,{fromOrigins})',
        errors: [
          {
            messageId: 'duplicate',
            data: { name: 'fromOrigins', origin: 'https://example.com' },
          },
        ],
      },
      {
        code: 'const url="https://a";toolManager.registerTool({name,execute,exposedToOrigins:[url,...other,url,url]})',
        errors: [{ messageId: 'duplicate' }, { messageId: 'duplicate' }],
      },
      {
        code:
          'toolManager.registerTool({name,execute,composedUnderAncestorOrigins:' +
          list +
          '})',
        settings: { webmcp: { target: 'chrome-latest' } },
        errors: [{ messageId: 'duplicate' }],
      },
      {
        code:
          'document.modelContext.registerTool(tool,{exposedTo:' +
          list +
          '});document.modelContext.getTools({fromOrigins:' +
          list +
          '})',
        settings: { webmcp: { target: 'draft-2026-12-10' } },
        errors: [{ messageId: 'duplicate' }, { messageId: 'duplicate' }],
      },
    ],
  },
)
