import { createApiRule, isCurrentCall, isSignalMissing } from '../utils'

/**
 * Recommend a signal for unregistering tools.
 */
export const preferRegistrationSignal = createApiRule({
  name: 'prefer-registration-signal',
  description: 'Supply an AbortSignal when registering a tool.',
  type: 'suggestion',
  defaultOptions: [],
  messages: {
    missing:
      'Provide a signal in {{location}} to allow unregistering the tool.',
  },
  check(call, analyzer, context) {
    if (
      isCurrentCall(call) &&
      call.method === 'registerTool' &&
      call.toolNode &&
      isSignalMissing(call, analyzer)
    ) {
      context.report({
        node: call.node,
        messageId: 'missing',
        data: {
          location:
            call.optionIndex === 0
              ? 'the tool definition'
              : 'the second argument',
        },
      })
    }
  },
})
