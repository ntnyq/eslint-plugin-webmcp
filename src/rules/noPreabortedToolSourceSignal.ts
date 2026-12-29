import { classifySignal, createApiRule } from '../utils'

/**
 * Detect already aborted signals in discovery options.
 */
export const noPreabortedToolSourceSignal = createApiRule({
  name: 'no-preaborted-tool-source-signal',
  recommended: 'error',
  description: 'Start discovery with a live signal.',
  defaultOptions: [],
  messages: {
    aborted: 'An already aborted signal leaves ToolSource.tools empty.',
  },
  check(call, { source }, context) {
    if (call.node.type !== 'NewExpression' || call.method !== 'ToolSource') {
      return
    }

    const node = call.options?.properties.get('signal')?.value

    if (node && classifySignal(source, node, call.node) === 'aborted') {
      context.report({ node, messageId: 'aborted' })
    }
  },
})
