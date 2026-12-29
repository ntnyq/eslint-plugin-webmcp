import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

const notify = 'toolManager.waitForToolsUntil(pending)'

createRuleTester('latest').run(
  'no-misused-wait-for-tools-until',
  rules['no-misused-wait-for-tools-until'],
  {
    valid: [
      notify + ';await pending',
      'toolManager.waitForToolsUntil(pending.then(onReady))',
      notify + '.then',
      notify + '.custom()',
      'consume(' + notify + ').then(onReady)',
      'await document.modelContext.waitForToolsUntil(pending)',
      'async function f(toolManager){await ' + notify + '}',
      'const {waitForToolsUntil}=toolManager;await waitForToolsUntil(pending)',
      {
        code: 'await document.modelContext.waitForToolsUntil(pending)',
        settings: { webmcp: { target: 'draft-2026-11-02' } },
      },
    ],
    invalid: [
      ...[
        'await ' + notify,
        notify + '.then(onReady)',
        notify + '["catch"](onError)',
        notify + '?.finally?.(cleanup)',
        'async function run(){const manager=window.toolManager;await (manager?.waitForToolsUntil(pending) as any)}',
      ].map(code => ({ code, errors: [{ messageId: 'misused' as const }] })),
      {
        code: 'await document.modelContext.waitForToolsUntil(pending)',
        settings: { webmcp: { target: 'draft-2026-11-24' } },
        errors: [{ messageId: 'misused' }],
      },
    ],
  },
)
