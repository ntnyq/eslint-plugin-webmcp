import { rules } from '../../src/rules'
import { targets } from '../fixtures/profiles'
import { createRuleTester } from '../helpers'

const rule = rules['no-misplaced-event-handlers']

createRuleTester('draft-2026-12-18').run('no-misplaced-event-handlers', rule, {
  valid: [
    'document.modelContext.ontoolchange = refresh',
    'toolManager.ontoolactivated = start; globalThis.toolManager.ontoolcancel = null',
    'window.toolManager.oncustom = callback; document.modelContext[key] = fn',
    'if (document.modelContext.ontoolcancel) start()',
    'function f(document, window, globalThis, toolManager) { document.modelContext.ontoolcancel = fn; window.ontoolactivated = fn; globalThis.ontoolchange = fn; toolManager.ontoolchange = fn }',
    'const context = document.modelContext; consume(context); context.ontoolcancel = fn',
    'other.ontoolactivated = fn',
    'document.modelContext.addEventListener("toolcancel", fn)',
  ],
  invalid: [
    {
      code: 'document.modelContext.ontoolactivated = start',
      errors: [
        {
          messageId: 'misplaced',
          data: {
            handler: 'ontoolactivated',
            receiver: 'window.toolManager',
            target: 'draft-2026-12-18',
          },
        },
      ],
    },
    {
      code: 'const {toolManager: manager} = window; manager["ontoolchange"] = fn',
      errors: [
        {
          messageId: 'misplaced',
          data: {
            handler: 'ontoolchange',
            receiver: 'document.modelContext',
            target: 'draft-2026-12-18',
          },
        },
      ],
    },
    {
      code: 'const context = window.document.modelContext; const alias = context; alias!.ontoolcancel = fn; context.ontoolactivated = fn',
      errors: [{ messageId: 'misplaced' }, { messageId: 'misplaced' }],
    },
    {
      code: 'window.ontoolcancel = fn; globalThis.ontoolactivated = fn; document.ontoolchange = refresh',
      errors: [
        { messageId: 'misplaced' },
        { messageId: 'misplaced' },
        { messageId: 'misplaced' },
      ],
    },
  ],
})

for (const { target, supportsDebugging } of targets) {
  createRuleTester(target).run(target, rule, {
    valid: [
      'document.modelContext.ontoolchange = fn; document.modelContext.ontoolactivated = fn; document.modelContext.ontoolcancel = fn',
      'window.toolManager.ontoolchange = fn',
      ...(supportsDebugging
        ? []
        : ['window.ontoolactivated = fn; window.ontoolcancel = fn']),
    ],
    invalid: [
      {
        code: supportsDebugging
          ? 'window.ontoolcancel = fn'
          : 'window.ontoolchange = fn',
        errors: [
          {
            messageId: 'misplaced',
            data: {
              handler: supportsDebugging ? 'ontoolcancel' : 'ontoolchange',
              target,
              receiver: 'document.modelContext',
            },
          },
        ],
      },
    ],
  })
}
