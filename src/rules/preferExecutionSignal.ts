import { PROFILES } from '../constants'
import { createApiRule, isCurrentCall, isSignalMissing } from '../utils'

/**
 * Recommend a cancellation signal for supported execution calls.
 */
export const preferExecutionSignal = createApiRule({
  name: 'prefer-execution-signal',
  description: 'Supply an AbortSignal when executing a tool.',
  type: 'suggestion',
  analysis: 'members',
  defaultOptions: [],
  messages: {
    missing:
      'Pass an AbortSignal in the options argument to {{method}}() to allow cancellation.',
  },
  check(call, analyzer, context) {
    if (
      !isCurrentCall(call) ||
      (call.method !== 'execute' && call.method !== 'executeTool')
    ) {
      return
    }

    // Leave missing mandatory arguments to require-api-arguments.
    if (
      call.method === 'executeTool' &&
      (!call.toolNode ||
        (PROFILES[analyzer.settings.target].executeInput ===
          'required-json-text' &&
          !call.inputNode))
    ) {
      return
    }

    if (isSignalMissing(call, analyzer)) {
      context.report({
        node: call.node,
        messageId: 'missing',
        data: { method: call.method },
      })
    }
  },
})
