import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'no-preaborted-tool-source-signal',
  rules['no-preaborted-tool-source-signal'],
  {
    valid: [
      'toolManager.ToolSource(window,{signal:AbortSignal.abort()})',
      {
        code: 'document.modelContext.ToolSource(window,{signal:AbortSignal.abort()})',
        settings: { webmcp: { target: 'draft-2026-12-10' } },
      },
      'const c=new AbortController();c.abort=noop;c.abort();new ToolSource(window,{signal:c.signal})',
      'function local(AbortController){const c=new AbortController();c.abort();new ToolSource(window,{signal:c.signal})}',

      'const controller=new AbortController()\nnew ToolSource(window,{signal:controller.signal})\ncontroller.abort()',
      'const controller=new AbortController()\nif(cancel)controller.abort();new ToolSource(window,{signal:controller.signal})',
      'function local(AbortSignal){new ToolSource(window,{signal:AbortSignal.abort()})}',
      {
        code: 'new ToolSource(window,{signal:AbortSignal.abort()})',
        settings: { webmcp: { target: 'draft-2026-12-18' } },
      },
    ],
    invalid: [
      {
        code: 'new ToolSource(window,{signal:AbortSignal.abort()})',
        errors: [{ messageId: 'aborted' }],
      },
      {
        code: 'const controller=new AbortController()\ncontroller.abort();new ToolSource(window,{signal:controller.signal})',
        errors: [{ messageId: 'aborted' }],
      },
    ],
  },
)
