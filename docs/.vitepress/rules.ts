import { transformerTwoslash } from '@shikijs/vitepress-twoslash'
import type { Linter } from 'eslint'
import container from 'markdown-it-container'
import { tsImport } from 'tsx/esm/api'
import { createTwoslasher } from 'twoslash-eslint'
import type { MarkdownRenderer } from 'vitepress'
import type { rules as registry } from '../../src/rules'

// Load the current workspace sources with their bundler-style imports, even
// when Vite loads this config directly through Node's native ESM loader.
const { default: plugin }: typeof import('../../src') = await tsImport(
  '../../src/index.ts',
  import.meta.url,
)
const { rules, configs } = plugin

type RuleName = keyof typeof registry

function severity(config: Linter.Config, id: string) {
  const level = config.rules?.[id]

  return level === 'error' || level === 'warn' ? level : 'off'
}

function isRuleName(name: unknown): name is RuleName {
  return typeof name === 'string' && Object.hasOwn(rules, name)
}

export function ruleInfo(name: unknown) {
  if (!isRuleName(name)) {
    throw new Error(`Unknown WebMCP rule: ${name}`)
  }

  const id = `webmcp/${name}`
  const file = name.replace(/-([a-z])/gu, (_, letter: string) =>
    letter.toUpperCase(),
  )
  const base = 'https://github.com/ntnyq/eslint-plugin-webmcp/blob/main'

  return {
    recommended: severity(configs.recommended, id),
    strict: severity(configs.strict, id),
    fixable: Boolean(plugin.rules[name]?.meta?.fixable),
    source: `${base}/src/rules/${file}.ts`,
    test: `${base}/tests/rules/${file}.test.ts`,
  } as const
}

export type RuleInfo = ReturnType<typeof ruleInfo>

export function exampleConfig(name: string): Linter.Config {
  return {
    plugins: {
      webmcp: plugin,
    },
    // Only the historical executeTool API takes a separate Tool argument.
    ...(name === 'valid-registered-tool' && {
      settings: {
        webmcp: {
          target: 'draft-2026-12-10',
        },
      },
    }),
    rules: { [`webmcp/${name}`]: 'error' },
  }
}

export const transformers = Object.keys(rules).map(name =>
  transformerTwoslash({
    explicitTrigger: new RegExp(`\\beslint-check=${name}(?=\\s|$)`, 'u'),
    langs: ['js'],
    errorRendering: 'hover',
    twoslasher: createTwoslasher({ eslintConfig: [exampleConfig(name)] }),
  }),
)

export function configureExamples(md: MarkdownRenderer) {
  for (const kind of ['correct', 'incorrect']) {
    // VitePress and the container use different markdown-it declaration entry points.
    container(md as unknown as Parameters<typeof container>[0], kind, {
      render: (tokens, index) =>
        tokens[index]?.nesting === 1
          ? `<RuleExample kind="${kind}">\n`
          : '</RuleExample>\n',
    })
  }

  md.core.ruler.push('webmcp-examples', state => {
    const name: unknown = state.env.frontmatter?.rule
    let inExample = false

    for (const token of state.tokens) {
      if (/^container_(?:in)?correct_open$/u.test(token.type)) {
        inExample = true
      } else if (/^container_(?:in)?correct_close$/u.test(token.type)) {
        inExample = false
      } else if (inExample && token.type === 'fence') {
        if (!isRuleName(name) || token.info.trim() !== 'js') {
          throw new Error(`Invalid rule example in ${state.env.relativePath}`)
        }

        token.info = `js eslint-check=${name}`
      }
    }
  })
}
