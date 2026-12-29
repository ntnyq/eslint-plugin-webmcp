import { rules } from '../../src/rules'
import { targets } from '../fixtures/profiles'
import { createRuleTester } from '../helpers'

const tester = createRuleTester()
const chrome = { webmcp: { target: 'chrome-2026-09-01' } }

tester.run(
  'no-incompatible-execute-arguments',
  rules['no-incompatible-execute-arguments'],
  {
    valid: [
      'document.modelContext.executeTool(tool)',
      'document.modelContext.executeTool(tool, undefined)',
      'document.modelContext.executeTool(tool, {})',
      'document.modelContext.executeTool(tool, dynamic)',
      ...[
        '[]',
        '{toJSON: () => ({query: "text"}), value: 1n}',
        '{toJSON() { return [] }}',
        '{toJSON: serialize}',
        '{toJSON() { return this.query }}',
        '{toJSON() { return getValue() }}',
        '{toJSON() { if (condition) return 1; return {} }}',
        '{async toJSON() { return 1 }}',
        '{*toJSON() { return 1 }}',
        '{toJSON: undefined => undefined}',
        '{toJSON: () => 1, [key]: serialize}',
        '{nested: {toJSON: () => 1}}',
      ].map(input => `document.modelContext.executeTool(tool, ${input})`),
      'const input = {toJSON: () => 1}; use(input); document.modelContext.executeTool(tool, input)',
      'function f(document) { document.modelContext.executeTool(tool, {toJSON: () => 1}) }',
      'document.modelContext.executeTool(...args, "{}")',
      {
        code: 'document.modelContext.executeTool(tool, "{}")',
        settings: chrome,
      },
      {
        code: 'document.modelContext.executeTool(tool, JSON.stringify({query: "text"}))',
        settings: chrome,
      },
    ],
    invalid: [
      {
        code: 'document.modelContext.executeTool(tool, {value:-1n})',
        errors: [{ messageId: 'serialization' }],
      },
      {
        code: 'const toJSON = () => false; const input = {toJSON}; document.modelContext.executeTool(tool, input as object)',
        errors: [{ messageId: 'serializedObject' }],
      },
      {
        code: 'document.modelContext.executeTool(tool, {toJSON() {}})',
        errors: [{ messageId: 'serializedObject' }],
      },
      {
        code: 'document.modelContext.executeTool(tool, {values: [1n]})',
        errors: [{ messageId: 'serialization' }],
      },
      ...['"{}"', 'false', 'null', '42'].map(input => ({
        code: `document.modelContext.executeTool(tool, ${input})`,
        errors: [{ messageId: 'object' as const }],
      })),
      {
        code: 'document.modelContext.executeTool(tool, {})',
        settings: chrome,
        errors: [{ messageId: 'text' }],
      },
      {
        code: 'document.modelContext.executeTool(tool, [])',
        settings: chrome,
        errors: [{ messageId: 'text' }],
      },
    ],
  },
)

for (const { target, requiresJsonText } of targets) {
  const targetTester = createRuleTester(target)

  targetTester.run(
    `${target}: no-incompatible-execute-arguments`,
    rules['no-incompatible-execute-arguments'],
    {
      valid: [
        'document.modelContext.executeTool(tool, unknownInput)',
        'document.modelContext.executeTool(...args, "{}")',
        'function f(document) { document.modelContext.executeTool(tool, "{}") }',
        ...(requiresJsonText
          ? ['document.modelContext.executeTool(tool, "{}")']
          : [
              'document.modelContext.executeTool(tool)',
              'document.modelContext.executeTool(tool, undefined)',
              'document.modelContext.executeTool(tool, { query: "search" })',
              'const context = document.modelContext; context.executeTool(tool, {})',
            ]),
      ],
      invalid: (requiresJsonText
        ? ['{}', '[]']
        : ['"{}"', 'null', '42', 'true']
      ).map(input => ({
        code: `document.modelContext.executeTool(tool, ${input})`,
        errors: [
          { messageId: requiresJsonText ? 'text' : 'object', data: { target } },
        ],
      })),
    },
  )
}

const lookup = 'const t = new ToolSource(window).tools.find(matches);'

createRuleTester('latest').run(
  'guarded tool handles',
  rules['no-incompatible-execute-arguments'],
  {
    valid: [
      'function f(undefined){' +
        lookup +
        'if(t !== undefined) t.execute(false)}',
      lookup + 'if(t === other) t.execute(false)',
      lookup + 'if(t != null) consume(t); t.execute(false)',
      lookup + 'if(t != null) t.execute({x:-1n})',
    ],
    invalid: [
      'if (t !== undefined) t.execute(false)',
      'if (null != t) t.execute(false)',
      'if ((t as Tool) === null) return; t.execute(false)',
      'if (undefined == t) return; t.execute(false)',
    ].map(test => ({
      code: `function run(){${lookup} ${test}}`,
      errors: [{ messageId: 'object' as const }],
    })),
  },
)
