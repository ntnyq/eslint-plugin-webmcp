import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

const tester = createRuleTester()

tester.run('no-unsupported-api', rules['no-unsupported-api'], {
  valid: [
    'document.modelContext.getTools()',
    'custom.unregisterTool(name)',
    'function f(navigator) { navigator.modelContext.registerTool(tool) }',
    'document.modelContext.dispatchEvent(event)',
  ],
  invalid: [
    {
      code: 'navigator.modelContext.registerTool(tool)',
      errors: [{ messageId: 'legacy' }],
    },
    {
      code: 'window.navigator.modelContext.registerTool(tool)',
      errors: [{ messageId: 'legacy' }],
    },
    ...['provideContext', 'clearContext', 'unregisterTool'].map(method => ({
      code: `document.modelContext.${method}(tool)`,
      errors: [{ messageId: 'removed' as const }],
    })),
    {
      code: 'const context = navigator.modelContext; context.registerTool(tool)',
      errors: [{ messageId: 'legacy' }],
    },
  ],
})

const legacyEvents = `
  const Activated = window.ToolActivatedEvent
  new Activated('toolactivated')
  new globalThis['ToolCancelEvent']('toolcancel')
  const manager = window.toolManager
  manager.ontoolactivated = start
  manager.addEventListener(name, start)
  manager.removeEventListener('toolcancel', cancel)
  manager.dispatchEvent(event)
  document.modelContext.addEventListener('toolchange', refresh)
`

createRuleTester('draft-2026-12-18').run(
  'no-unsupported-api',
  rules['no-unsupported-api'],
  {
    valid: [legacyEvents],
    invalid: [],
  },
)

createRuleTester('draft-2026-12-24').run(
  'no-unsupported-api',
  rules['no-unsupported-api'],
  {
    valid: [
      'function local(ToolActivatedEvent, window) { new ToolActivatedEvent(); new window.ToolCancelEvent() }',
      'const source = new ToolSource(frame); source.addEventListener(name, refresh); source.dispatchEvent(event)',
    ],
    invalid: [
      {
        code: 'const {getTools}=document.modelContext;getTools()',
        errors: [{ messageId: 'moved' }],
      },
      ...[
        'const get = document.modelContext.getTools',
        'const get = document.modelContext.getTools.bind(null)',
        'const ctx = document.modelContext; consume(ctx); ctx.getTools()',
        'const ctx=document.modelContext; const get=ctx.getTools',
      ].map(code => ({
        code,
        errors: [{ messageId: 'removedInterface' as const }],
      })),
      ...[
        'const get=document.modelContext.getTools; get()',
        'const ctx=document.modelContext; const alias=ctx; alias.getTools()',
        '(0, document.modelContext.getTools)()',
        'document.modelContext!.getTools()',
      ].map(code => ({ code, errors: [{ messageId: 'moved' as const }] })),
      {
        code: 'const context=document.modelContext',
        errors: [{ messageId: 'removedInterface' }],
      },
      {
        code: 'const context=document.modelContext;context.getTools()',
        errors: [{ messageId: 'moved' }],
      },
      {
        code: legacyEvents,
        errors: [
          { messageId: 'removedInterface' },
          { messageId: 'removedInterface' },
          ...Array.from({ length: 4 }, () => ({
            messageId: 'eventTarget' as const,
          })),
        ],
      },
    ],
  },
)
