import { access, readFile } from 'node:fs/promises'
import { Linter } from 'eslint'
import { describe, expect, it } from 'vitest'
import { exampleConfig, ruleInfo } from '../docs/.vitepress/rules'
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
      const info = ruleInfo(name)

      expect(info.recommended).toBe(recommended === '—' ? 'off' : recommended)
      expect(info.strict).toBe(strict === '—' ? 'off' : strict)
      expect(
        documentation.startsWith(['---', `rule: ${name}`, '---'].join(newline)),
      ).toBe(true)
      expect(documentation).toContain('<RuleMeta />')
      expect(documentation).toContain('<RuleSources />')

      await Promise.all(
        [info.source, info.test].map(url =>
          access(new URL(`../${url.split('/blob/main/')[1]}`, import.meta.url)),
        ),
      )

      const configurations = [
        ...documentation.matchAll(/```json\r?\n([\s\S]*?)```/gu),
      ]

      expect(configurations.length).toBeGreaterThan(0)

      for (const [, json] of configurations) {
        expect(JSON.parse(json!).rules).toHaveProperty(id)
      }

      const incorrect =
        /::: incorrect\s+## Incorrect\s+```js\r?\n(?<code>[\s\S]*?)```\s+:::/u.exec(
          documentation,
        )?.groups?.['code']
      const correct =
        /::: correct\s+## Correct\s+```js\r?\n(?<code>[\s\S]*?)```\s+:::/u.exec(
          documentation,
        )?.groups?.['code']

      if (!incorrect || !correct) {
        throw new Error(`Missing documentation examples for ${name}`)
      }

      const linter = new Linter()
      const config = exampleConfig(name)

      expect(
        linter.verify(incorrect, config).some(message => message.ruleId === id),
      ).toBe(true)
      expect(linter.verify(correct, config)).toStrictEqual([])
    },
  )
})
