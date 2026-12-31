import { createApiRule, isCurrentCall } from '../utils'

/**
 * Report a separate options argument when registration takes one dictionary.
 */
export const noIgnoredRegistrationOptions = createApiRule({
  name: 'no-ignored-registration-options',
  description:
    'Report ignored registration options passed as a second argument.',
  recommended: 'error',
  defaultOptions: [],
  messages: {
    ignoredOptions:
      '{{target}} ignores the second registerTool argument. Put signal, exposedToOrigins and composedUnderAncestorOrigins on the tool definition.',
  },
  check(call, analyzer, context) {
    if (
      !isCurrentCall(call) ||
      call.method !== 'registerTool' ||
      call.optionIndex !== 0 ||
      !call.toolNode
    ) {
      return
    }

    const options = call.node.arguments[1]

    if (options && options.type !== 'SpreadElement') {
      context.report({
        node: options,
        messageId: 'ignoredOptions',
        data: { target: analyzer.settings.target },
      })
    }
  },
})
