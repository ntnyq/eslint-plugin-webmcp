import { rules } from '../../src/rules'
import { targets } from '../fixtures/profiles'
import {
  createRuleTester,
  registerTool,
  registerToolWithAnnotations,
} from '../helpers'

const tester = createRuleTester()

tester.run('valid-annotations', rules['valid-annotations'], {
  valid: [
    registerTool(
      'annotations: {readOnlyHint: true, untrustedContentHint: false, consequentialHint: false}',
    ),
    registerTool('annotations: {readOnlyHint: dynamic}'),
    registerTool('annotations: {...unknown}'),
    registerTool('annotations: undefined'),
    registerTool('annotations: null'),
    registerTool('annotations: {readOnlyHint: undefined}'),
  ],
  invalid: [
    {
      code: registerTool('annotations: {destructiveHint: true}'),
      errors: [{ messageId: 'unknown' }],
    },
    {
      code: registerTool('annotations: {readOnlyHint: "false"}'),
      errors: [{ messageId: 'boolean' }],
    },
    {
      code: registerTool('annotations: {readOnlyHint: 0}'),
      errors: [{ messageId: 'boolean' }],
    },
    {
      code: registerTool('annotations: "readonly"'),
      errors: [{ messageId: 'dictionary' }],
    },
  ],
})

for (const { target, supportsDebugging } of targets) {
  const targetTester = createRuleTester(target)

  targetTester.run(`${target}: valid-annotations`, rules['valid-annotations'], {
    valid: [
      registerToolWithAnnotations('{ readOnlyHint: true }'),
      registerToolWithAnnotations('{ ...unknown }'),
      'function f(document) { document.modelContext.registerTool({ annotations: { debugging: "false" } }) }',
      ...(supportsDebugging
        ? ['true', 'false', 'undefined', 'dynamic'].map(value =>
            registerToolWithAnnotations(`{ debugging: ${value} }`),
          )
        : []),
    ],
    invalid: [
      {
        code: registerToolWithAnnotations('{ debugging: "false" }'),
        errors: [{ messageId: supportsDebugging ? 'boolean' : 'unknown' }],
      },
      ...(supportsDebugging
        ? []
        : [
            {
              code: registerToolWithAnnotations('{ debugging: true }'),
              errors: [{ messageId: 'unknown' as const }],
            },
          ]),
    ],
  })
}

function withHints(hints: string) {
  return `toolManager.registerTool({naturalLanguageProperties:{annotations:{${hints}}}})`
}

createRuleTester('draft-2026-12-24').run(
  'valid-annotations',
  rules['valid-annotations'],
  {
    valid: [
      ...['unknown', 'none', 'modifies', 'consequential'].map(hint =>
        withHints(`effectHint:'${hint}'`),
      ),
      ...['unknown', 'trusted', 'untrusted'].map(hint =>
        withHints(`outputTrustHint:'${hint}'`),
      ),
      ...['unknown', 'user', 'developer'].map(hint =>
        withHints(`audienceHint:'${hint}'`),
      ),
      withHints(
        'effectHint: undefined, audienceHint: dynamic, outputTrustHint: getTrust()',
      ),
      withHints('effectHint: false, ...unknown'),
    ],
    invalid: [
      {
        code: withHints(
          "effectHint:true, outputTrustHint:'Trusted', audienceHint:null",
        ),
        errors: [
          { messageId: 'enum' },
          { messageId: 'enum' },
          { messageId: 'enum' },
        ],
      },
      {
        code: withHints('readOnlyHint:true,debugging:false'),
        errors: [{ messageId: 'unknown' }, { messageId: 'unknown' }],
      },
      {
        code:
          "const hint = 'developer';" +
          withHints('...unknown, effectHint:hint'),
        errors: [{ messageId: 'enum' }],
      },
    ],
  },
)
