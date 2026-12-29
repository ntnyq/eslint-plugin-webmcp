import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

const rule = rules['no-preaborted-execution-signal']
const discover = 'const [tool]=new ToolSource(window).tools; '
const controller = discover + 'const c=new AbortController(); '
const execute = 'tool.execute({}, {signal:c.signal})'

createRuleTester('latest').run('no-preaborted-execution-signal', rule, {
  valid: [
    controller + execute + ';c.abort()',
    controller + 'if(cancel)c.abort();' + execute,
    controller + 'c.abort=noop;c.abort();' + execute,
    controller + 'share(c);c.abort();' + execute,
    controller + 'c.abort();function run(){' + execute + '}',
    discover + 'tool.execute({signal:AbortSignal.abort()})',
    discover + 'tool.execute(input,{signal:AbortSignal.abort(),...options})',
    discover + 'tool.execute(input,{signal:AbortSignal.timeout(100)})',
    discover + 'tool.execute(...args,{signal:AbortSignal.abort()})',
    'function f(AbortSignal){' +
      discover +
      'tool.execute(input,{signal:AbortSignal.abort()})}',
    'function f(AbortController){' + controller + 'c.abort();' + execute + '}',
    'tool.execute(input,{signal:AbortSignal.abort()})',
    'toolManager.registerTool(tool,{signal:AbortSignal.abort()})',
    'document.modelContext.executeTool(tool,input,{signal:AbortSignal.abort()})',
  ],
  invalid: [
    {
      code: controller + 'c.abort();' + execute,
      errors: [{ messageId: 'aborted' }],
    },
    {
      code:
        discover +
        'const signal=globalThis.AbortSignal.abort();tool?.execute(input,{...other,signal})',
      errors: [{ messageId: 'aborted' }],
    },
    {
      code: 'const [tool]=await document.modelContext.getTools();tool.execute(input,{signal:AbortSignal.abort()})',
      settings: { webmcp: { target: 'draft-2026-12-18' } },
      errors: [{ messageId: 'aborted' }],
    },
    {
      code: 'document.modelContext.executeTool(tool,"{}",{signal:AbortSignal.abort()})',
      settings: { webmcp: { target: 'chrome-2026-09-01' } },
      errors: [{ messageId: 'aborted' }],
    },
  ],
})
