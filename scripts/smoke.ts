import assert from 'node:assert/strict'
import parser from '@typescript-eslint/parser'
import { ESLint } from 'eslint'
import plugin, { createConfig } from 'eslint-plugin-webmcp'
import type { WebMcpTarget } from 'eslint-plugin-webmcp'

assert.deepEqual(
  createConfig({ target: 'draft-2026-12-29' }).settings,
  plugin.configs.recommended.settings,
)
assert.deepEqual(
  createConfig({ target: 'chrome-latest' }).settings,
  createConfig({ target: 'chrome-2026-12-24' }).settings,
)

const tool =
  '{name: "search", description: "Search products", execute() { return "ok" }}'
const definition =
  '{name: "search", naturalLanguageProperties: {description: "Search products", inputSchema: {}, outputSchema: {}}, execute() { return "ok" }}'
const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    plugin.configs.recommended,
    { files: ['**/*.ts'], languageOptions: { parser } },
  ],
})
const [javascript] = await eslint.lintText(
  `window.toolManager.registerTool(${definition})`,
  { filePath: 'example.js' },
)
const [typescript] = await eslint.lintText(
  `window.toolManager.registerTool(${definition} as const)`,
  { filePath: 'example.ts' },
)

assert.ok(javascript)
assert.deepEqual(javascript.messages, [])
assert.ok(typescript)
assert.deepEqual(typescript.messages, [])
const [invalid] = await eslint.lintText(
  'window.toolManager.registerTool({naturalLanguageProperties: {}})',
  { filePath: 'example.js' },
)

assert.ok(invalid)
assert.equal(invalid.errorCount, 5)
assert.ok(invalid.messages[0])
assert.equal(invalid.messages[0].ruleId, 'webmcp/require-tool-properties')
const [execution] = await eslint.lintText(
  'const [tool] = new ToolSource(window).tools; tool.execute("{}", {signal: false})',
  { filePath: 'example.js' },
)

assert.ok(execution)
assert.deepEqual(
  execution.messages.map(message => message.ruleId),
  ['webmcp/no-incompatible-execute-arguments', 'webmcp/valid-abort-signal'],
)
await Promise.all(
  (['latest', 'chrome-latest', 'draft-2026-12-24'] as const).map(
    async target => {
      const instance = new ESLint({
        overrideConfigFile: true,
        overrideConfig: [createConfig({ target, preset: 'strict' })],
      })
      const [registration] = await instance.lintText(
        'toolManager.registerTool({name: "search", execute, signal: false}, {signal})',
        { filePath: 'example.js' },
      )

      assert.deepEqual(
        registration?.messages.map(message => [
          message.ruleId,
          message.messageId,
        ]),
        target === 'draft-2026-12-24'
          ? [['webmcp/no-unknown-tool-properties', 'unknown']]
          : [
              ['webmcp/valid-abort-signal', 'invalid'],
              ['webmcp/no-ignored-registration-options', 'ignoredOptions'],
            ],
        target,
      )
    },
  ),
)
const historical = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [createConfig({ target: 'draft-2026-12-18' })],
})
const [previous] = await historical.lintText(
  'const [tool] = await document.modelContext.getTools(); tool.execute({count:1n})',
  { filePath: 'example.js' },
)

assert.deepEqual(
  previous?.messages.map(message => message.messageId),
  ['serialization'],
)
await Promise.all(
  (
    [
      'draft-2026-09-04',
      'chrome-2026-09-01',
      'draft-2026-10-13',
      'chrome-2026-10-14',
      'draft-2026-11-02',
      'chrome-2026-11-07',
      'draft-2026-11-24',
      'chrome-2026-11-26',
      'draft-2026-12-10',
      'chrome-2026-12-13',
    ] satisfies WebMcpTarget[]
  ).map(async target => {
    const instance = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [createConfig({ target, preset: 'strict' })],
    })
    const input = target === 'chrome-2026-09-01' ? '"{}"' : '{}'
    const [consumer] = await instance.lintText(
      `document.modelContext.executeTool(tool, ${input})`,
      { filePath: 'example.js' },
    )

    assert.ok(consumer)
    assert.deepEqual(consumer.messages, [])

    if (target !== 'draft-2026-09-04' && target !== 'chrome-2026-09-01') {
      const [modern] = await instance.lintText(
        `document.modelContext.registerTool({ ...${tool}, annotations: { debugging: false } });
       document.modelContext.executeTool(tool);
       document.modelContext.addEventListener('toolactivated', refresh);
       document.modelContext.removeEventListener('toolcancel', refresh);`,
        { filePath: 'example.js' },
      )

      assert.ok(modern)
      assert.deepEqual(modern.messages, [])
    }

    const requiresJsonObject =
      target === 'draft-2026-12-10' || target === 'chrome-2026-12-13'
    const supportsWaitForToolsUntil =
      requiresJsonObject ||
      target === 'draft-2026-11-24' ||
      target === 'chrome-2026-11-26'
    const requiresNativeTool =
      supportsWaitForToolsUntil || target === 'chrome-2026-11-07'
    const supportsOutputSchema =
      requiresNativeTool || target === 'draft-2026-11-02'
    const [schema] = await instance.lintText(
      `document.modelContext.registerTool({ ...${tool}, outputSchema: null })`,
      { filePath: 'example.js' },
    )

    assert.ok(schema)
    assert.deepEqual(
      schema.messages.map(message => message.ruleId),
      [
        supportsOutputSchema
          ? 'webmcp/valid-output-schema'
          : 'webmcp/no-unknown-tool-properties',
      ],
    )
    const [serialized] = await instance.lintText(
      `document.modelContext.registerTool({ ...${tool}, inputSchema: { toJSON: () => false } })`,
      { filePath: 'example.js' },
    )

    assert.ok(serialized)
    assert.deepEqual(
      serialized.messages.map(message => message.messageId),
      requiresJsonObject ? ['serializedObject'] : [],
    )
    const [dictionary] = await instance.lintText(
      `document.modelContext.executeTool({name: 'search', description: 'Search products', window, origin}, ${input})`,
      { filePath: 'example.js' },
    )

    assert.ok(dictionary)
    assert.deepEqual(
      dictionary.messages.map(message => message.messageId),
      requiresNativeTool ? ['native'] : [],
    )
    const [readiness] = await instance.lintText(
      `document.modelContext.waitForToolsUntil(Promise.resolve());
       document.modelContext.waitForToolsUntil();`,
      { filePath: 'example.js' },
    )

    assert.ok(readiness)
    assert.deepEqual(
      readiness.messages.map(message => [message.ruleId, message.messageId]),
      supportsWaitForToolsUntil
        ? [['webmcp/require-api-arguments', 'promise']]
        : [],
    )
  }),
)
const strict = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [plugin.configs.strict],
})
const presetCode = `window.toolManager.registerTool(${definition})
   window.toolManager.registerTool(${definition})
   document.modelContext.ontoolcancel = cancel
   const [first, second] = new ToolSource(window).tools
   first.name = "other"
   second.execute()`
const [recommendedResult] = await eslint.lintText(presetCode, {
  filePath: 'example.js',
})
const [strictResult] = await strict.lintText(presetCode, {
  filePath: 'example.js',
})

assert.ok(recommendedResult)
assert.ok(strictResult)
assert.deepEqual(
  recommendedResult.messages.map(({ ruleId, severity }) => [ruleId, severity]),
  [['webmcp/no-mutating-discovered-tool', 2]],
)
assert.deepEqual(
  strictResult.messages.map(({ ruleId, severity }) => [ruleId, severity]),
  [
    ['webmcp/no-duplicate-registration', 1],
    ['webmcp/no-misplaced-event-handlers', 1],
    ['webmcp/no-immediate-tool-access', 1],
    ['webmcp/no-mutating-discovered-tool', 2],
  ],
)
assert.equal(Object.keys(plugin.rules).length, 47)
console.log(
  'Built package: 47 rules, JS/TS Flat Config and all fourteen targets verified.',
)
