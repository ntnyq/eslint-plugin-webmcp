import { createApiRule, isSignalMissing } from '../utils'

/**
 * Encourage explicit cancellation of discovery subscriptions.
 */
export const preferToolSourceSignal = createApiRule({
  name: 'prefer-tool-source-signal',
  type: 'suggestion',
  description: 'Provide an AbortSignal for tool discovery.',
  defaultOptions: [],
  messages: {
    missing: 'Pass a signal to ToolSource to stop discovery on disposal.',
  },
  check(call, analyzer, context) {
    if (
      call.node.type === 'NewExpression' &&
      call.method === 'ToolSource' &&
      call.node.arguments.length &&
      isSignalMissing(call, analyzer)
    ) {
      context.report({ node: call.node, messageId: 'missing' })
    }
  },
})
