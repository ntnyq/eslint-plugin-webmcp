import { describe, expect, it } from 'vitest'
import { createConfig as createEslintConfig } from '../src'
import { configs, createConfig } from '../src/oxlint'

describe('Oxlint configs', () => {
  it.each(['recommended', 'strict'] as const)(
    'shares the %s rules and target with ESLint',
    preset => {
      const { rules, settings } = createEslintConfig({ preset })

      expect(configs[preset]).toEqual({
        jsPlugins: ['eslint-plugin-webmcp'],
        rules,
        settings,
      })
    },
  )

  it('resolves the Chrome alias and keeps preset overrides independent', () => {
    const options = {
      target: 'chrome-latest',
      preset: 'strict',
    } as const
    const config = createConfig(options)

    expect(config.settings).toEqual(createEslintConfig(options).settings)
    expect(config.rules).not.toBe(configs.strict.rules)
  })
})
