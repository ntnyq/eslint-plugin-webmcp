import { PROFILES } from '../constants'
import { createApiRule, getField, isCurrentCall, readValue } from '../utils'

/**
 * Check ancestor composition only for registrations known to omit metadata.
 */
export const noIneffectiveCompositionOptions = createApiRule({
  name: 'no-ineffective-composition-options',
  type: 'suggestion',
  strict: 'warn',
  description: 'Use ancestor composition only for browser agent tools.',
  defaultOptions: [],
  messages: {
    ineffective:
      'composedUnderAncestorOrigins has no effect without naturalLanguageProperties.',
  },
  check(call, analyzer, context) {
    if (
      !PROFILES[analyzer.settings.target].toolSourceEvents ||
      !isCurrentCall(call) ||
      call.method !== 'registerTool'
    ) {
      return
    }

    const option = call.options?.properties.get('composedUnderAncestorOrigins')

    if (!option) {
      return
    }

    const origins = readValue(analyzer.source, option.value)

    if (origins.kind === 'known' && origins.value === undefined) {
      return
    }

    const metadata = getField(call.tool, 'naturalLanguageProperties')
    const value =
      metadata.kind === 'known'
        ? readValue(analyzer.source, metadata.node)
        : undefined

    if (
      metadata.kind === 'missing' ||
      (value?.kind === 'known' && value.value === undefined)
    ) {
      context.report({ node: option.key, messageId: 'ineffective' })
    }
  },
})
