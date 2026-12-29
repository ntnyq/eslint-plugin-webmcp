import { classifySignal, createApiRule, isCurrentCall } from '../utils'

/**
 * Detect execution requests cancelled before invocation.
 */
export const noPreabortedExecutionSignal = createApiRule({
  name: 'no-preaborted-execution-signal',
  description: 'Execute a tool with a live signal.',
  recommended: 'error',
  analysis: 'members',
  defaultOptions: [],
  messages: {
    aborted:
      'This signal is already aborted. Use a fresh signal to execute the tool.',
  },
  check(call, { source }, context) {
    if (
      !isCurrentCall(call) ||
      (call.method !== 'execute' && call.method !== 'executeTool')
    ) {
      return
    }

    const node = call.options?.properties.get('signal')?.value

    if (node && classifySignal(source, node, call.node) === 'aborted') {
      context.report({ node, messageId: 'aborted' })
    }
  },
})
