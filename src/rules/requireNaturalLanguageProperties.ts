import { PROFILES } from '../constants'
import { createApiRule, getField, isDefinition, readValue } from '../utils'

/**
 * Require browser-agent metadata only for projects that opt into exposure.
 */
export const requireNaturalLanguageProperties = createApiRule({
  name: 'require-natural-language-properties',
  description: 'Require tool metadata for browser agent access.',
  type: 'suggestion',
  defaultOptions: [],
  messages: {
    missing:
      'Provide naturalLanguageProperties to expose this tool to the browser agent.',
  },
  check(call, analyzer, context) {
    if (
      !PROFILES[analyzer.settings.target].toolManager ||
      !isDefinition(call) ||
      !call.toolNode
    ) {
      return
    }

    const field = getField(call.tool, 'naturalLanguageProperties')
    const value =
      field.kind === 'known'
        ? readValue(analyzer.source, field.node)
        : undefined

    if (
      field.kind === 'missing' ||
      (value?.kind === 'known' && value.value === undefined)
    ) {
      context.report({
        node: field.kind === 'known' ? field.node : call.toolNode,
        messageId: 'missing',
      })
    }
  },
})
