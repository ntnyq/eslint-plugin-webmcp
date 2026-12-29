import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

const discover = 'const [tool]=new ToolSource(window).tools; '
const controller = discover + 'const c=new AbortController(); '

createRuleTester('latest').run(
  'no-misplaced-execution-options',
  rules['no-misplaced-execution-options'],
  {
    valid: [
      controller + 'tool.execute(undefined,{signal:c.signal})',
      controller + 'tool.execute({signal:c.signal},undefined)',
      controller + 'tool.execute({signal:c.signal,query})',
      controller + 'tool.execute({...other,signal:c.signal})',
      controller + 'tool.execute({signal:c.signal,...other})',
      controller + 'tool.execute({[key]:value,signal:c.signal})',
      discover + 'tool.execute({signal:controller.signal})',
      discover + 'tool.execute({signal:"green"})',
      discover + 'tool.execute(...args)',
      'function f(AbortSignal){' +
        discover +
        'tool.execute({signal:AbortSignal.abort()})}',
      'function f(AbortController){' +
        controller +
        'tool.execute({signal:c.signal})}',
      'other.execute({signal:AbortSignal.timeout(50)})',
      {
        code: 'document.modelContext.executeTool(tool,{signal:AbortSignal.abort()})',
        settings: { webmcp: { target: 'draft-2026-12-10' } },
      },
    ],
    invalid: [
      {
        code: controller + 'tool.execute({signal:c.signal})',
        errors: [{ messageId: 'misplaced' }],
      },
      {
        code:
          discover +
          'const signal=AbortSignal.timeout(50);const options={signal};tool?.execute(options)',
        errors: [{ messageId: 'misplaced' }],
      },
      {
        code:
          discover +
          'tool.execute({...{signal:window.AbortSignal.any(signals)}})',
        errors: [{ messageId: 'misplaced' }],
      },
      {
        code: discover + 'tool.execute({signal:new AbortController().signal})',
        errors: [{ messageId: 'misplaced' }],
      },
      {
        code: 'const [tool]=await document.modelContext.getTools();tool.execute({signal:AbortSignal.abort()})',
        settings: { webmcp: { target: 'draft-2026-12-18' } },
        errors: [{ messageId: 'misplaced' }],
      },
    ],
  },
)
