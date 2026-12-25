import { readFile } from 'node:fs/promises'
import { Linter } from 'eslint'
import { describe, expect, it } from 'vitest'
import plugin from '../src'

const ruleTable = await readFile(
  new URL('../docs/rules/index.md', import.meta.url),
  'utf8',
)

describe.each([
  { lineEnding: 'LF', newline: '\n' },
  { lineEnding: 'CRLF', newline: '\r\n' },
])('documentation with $lineEnding line endings', ({ newline }) => {
  it.each(Object.keys(plugin.rules))(
    'documents preset severities and executable examples for %s',
    async name => {
      const source = await readFile(
        new URL(`../docs/rules/${name}.md`, import.meta.url),
        'utf8',
      )
      const documentation = source.replaceAll(/\r?\n/gu, newline)
      const id = `webmcp/${name}`
      const recommended = plugin.configs.recommended.rules?.[id] ?? '—'
      const strict = plugin.configs.strict.rules?.[id] ?? '—'
      const row = ruleTable
        .split('\n')
        .find(line => line.startsWith(`| [${name}]`))

      expect(
        row
          ?.split('|')
          .slice(2, 4)
          .map(cell => cell.trim()),
      ).toStrictEqual([recommended, strict])
      expect(documentation).toContain(
        `Recommended: **${recommended}**. Strict: **${strict}**.`,
      )

      const incorrect = /## Incorrect\s+```js\r?\n(?<code>[\s\S]*?)```/u.exec(
        documentation,
      )?.groups?.['code']
      const correct = /## Correct\s+```js\r?\n(?<code>[\s\S]*?)```/u.exec(
        documentation,
      )?.groups?.['code']

      if (!incorrect || !correct) {
        throw new Error(`Missing documentation examples for ${name}`)
      }

      const linter = new Linter()
      const config = {
        plugins: { webmcp: plugin },
        // Only the historical executeTool API takes a separate Tool argument.
        ...(name === 'valid-registered-tool' && {
          settings: { webmcp: { target: 'draft-2026-12-10' } },
        }),
        rules: { [id]: 'error' as const },
      }

      expect(
        linter.verify(incorrect, config).some(message => message.ruleId === id),
      ).toBe(true)
      expect(linter.verify(correct, config)).toStrictEqual([])
    },
  )
})
