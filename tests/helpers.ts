import type { Rule } from '@oxlint/plugins'
import parser from '@typescript-eslint/parser'
import { RuleTester } from '@typescript-eslint/rule-tester'
import type { TSESLint } from '@typescript-eslint/utils'
import type { TypedRule, OxlintRuleOptions } from 'oxlint-plugin-kit'
import { runClassic } from 'oxlint-plugin-kit/vitest-tester'
import { describe } from 'vitest'
import type { WebMcpTarget } from '../src'

type Case<Options> = {
  code: string
  settings?: {
    webmcp: { target?: string; wrappers?: Record<string, string | number>[] }
  }
  options?: Readonly<Options> & OxlintRuleOptions
}

export type RuleCases<Ids extends string, Options> = {
  valid: (string | Case<Options>)[]
  invalid: (Case<Options> & {
    errors: {
      messageId: Ids
      line?: number
      data?: Record<string, string | number>
    }[]
  })[]
}

// Existing rule fixtures use the last draft with document-based registration.
export function createRuleTester(target: WebMcpTarget = 'draft-2026-12-10') {
  const settings = { webmcp: { target } }
  const eslint = new RuleTester({ languageOptions: { parser }, settings })

  // Oxlint reads settings from individual cases only.
  const withSettings = <T extends Case<readonly unknown[]>>({
    options,
    ...test
  }: T) => ({
    ...test,
    settings: { webmcp: { target, ...test.settings?.webmcp } },
    ...(options && { options: [...options] }),
  })

  return {
    run<Ids extends string, Options extends readonly unknown[]>(
      name: string,
      rule: TypedRule<[] | Options, Ids> & { defaultOptions: Options },
      cases: RuleCases<NoInfer<Ids>, NoInfer<Options>>,
    ) {
      describe('ESLint', () => {
        eslint.run(
          name,
          rule as unknown as TSESLint.RuleModule<Ids, Options>,
          cases,
        )
      })
      describe('Oxlint', () => {
        runClassic<Rule>(
          name,
          rule,
          {
            valid: cases.valid.map(test =>
              typeof test === 'string'
                ? { code: test, settings }
                : withSettings(test),
            ),
            invalid: cases.invalid.map(withSettings),
          },
          {
            languageOptions: { parserOptions: { lang: 'ts' } },
          },
        )
      })
    },
  }
}

export const registerTool = (properties: string) =>
  `document.modelContext.registerTool({ ${properties} })`

export const registerToolWithOptions = (options: string) =>
  `document.modelContext.registerTool(tool, { ${options} })`

export const registerToolWithAnnotations = (annotations: string) =>
  registerTool(`annotations: ${annotations}`)

export const registerToolWithInputSchema = (schema: string) =>
  `document.modelContext.registerTool({inputSchema: ${schema}})`
