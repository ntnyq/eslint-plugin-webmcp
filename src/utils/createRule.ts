import type { ESTree, RuleMeta, Visitor } from '@oxlint/plugins'
import type { RuleContext } from 'oxlint-plugin-kit'
import { defineTypedRule } from 'oxlint-plugin-kit'
import { RULE_DOCS_BASE_URL } from '../constants'
import type { ApiRuleDefinition, RuleDocs } from '../types'
import { getAnalyzer } from './analysis/api'

/**
 * Attach rule documentation and apply defaults without loading ESLint.
 * WebMCP rules accept either no options or one flat options object.
 *
 * @template Options Rule option tuple.
 * @template MessageIds Diagnostic IDs available to the rule.
 * @param definition Named rule with defaults and a listener factory.
 * @returns A rule module shared by ESLint and Oxlint.
 */
export function createRule<
  Options extends [] | [object],
  MessageIds extends string,
>(definition: {
  name: string
  meta: {
    type: 'problem' | 'suggestion'
    schema: Extract<RuleMeta['schema'], unknown[]>
    docs: RuleDocs & { description: string }
    messages: Record<MessageIds, string>
  }
  defaultOptions: Options
  create: (
    context: RuleContext<[] | Options, MessageIds>,
    options: Options,
  ) => Visitor
}) {
  const { name, defaultOptions } = definition
  const meta = {
    ...definition.meta,
    docs: {
      ...definition.meta.docs,
      url: `${RULE_DOCS_BASE_URL}/${name}.md`,
    },
  }
  const rule = defineTypedRule<[] | Options, MessageIds>({
    meta,
    create(context) {
      // Apply the same flat defaults on hosts that predate meta.defaultOptions.
      const options = defaultOptions.length
        ? structuredClone(defaultOptions)
        : defaultOptions

      if (options[0]) {
        Object.assign(options[0], context.options[0])
      }

      return definition.create(context, options)
    },
  })

  return Object.assign(rule, {
    name,
    meta,
    defaultOptions,
  })
}

/**
 * Build a rule that visits recognized WebMCP calls using the shared
 * analyzer.
 *
 * @template Options Rule option tuple.
 * @template MessageIds Diagnostic IDs available to the rule.
 * @param definition Rule metadata, defaults and call checker.
 * @returns A rule module with call and constructor listeners.
 */
export function createApiRule<
  Options extends [] | [object],
  MessageIds extends string,
>(definition: ApiRuleDefinition<Options, MessageIds>) {
  return createRule<Options, MessageIds>({
    name: definition.name,
    meta: {
      type: definition.type ?? 'problem',
      docs: {
        description: definition.description,
        ...(definition.recommended
          ? {
              recommended: definition.recommended,
            }
          : {}),
        ...(definition.strict
          ? {
              strict: definition.strict,
            }
          : {}),
      },
      schema: definition.schema ?? [],
      messages: definition.messages,
    },
    defaultOptions: definition.defaultOptions,
    create(context, options) {
      const analyzer = getAnalyzer(
        context.sourceCode,
        context.settings['webmcp'],
        definition.analysis,
      )

      const visit = (node: ESTree.CallExpression | ESTree.NewExpression) => {
        const call = analyzer.identify(node)

        if (call) {
          definition.check(call, analyzer, context, options)
        }
      }

      return {
        CallExpression: visit,
        NewExpression: visit,
      }
    },
  })
}

/**
 * Build a rule option schema for an object with one supported string-list key.
 *
 * @param name Key of the array option.
 * @returns The option schema, which permits only unique string entries.
 */
export function stringListOption(
  name: string,
): Extract<RuleMeta['schema'], unknown[]> {
  return [
    {
      type: 'object',
      properties: {
        [name]: {
          type: 'array',
          items: {
            type: 'string',
          },
          uniqueItems: true,
        },
      },
      additionalProperties: false,
    },
  ]
}
