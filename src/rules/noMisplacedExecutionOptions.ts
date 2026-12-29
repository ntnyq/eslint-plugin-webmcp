import {
  classifySignal,
  createApiRule,
  isCurrentCall,
  readObject,
} from '../utils'

/**
 * Detect a lone cancellation option passed as Tool.execute input.
 */
export const noMisplacedExecutionOptions = createApiRule({
  name: 'no-misplaced-execution-options',
  description: 'Pass cancellation options after the tool input.',
  strict: 'warn',
  analysis: 'members',
  defaultOptions: [],
  messages: {
    misplaced:
      'This signal is tool input. To cancel execution, pass undefined as input and the options as the second argument.',
  },
  check(call, { source }, context) {
    if (
      !isCurrentCall(call) ||
      call.method !== 'execute' ||
      call.node.arguments.length !== 1 ||
      !call.inputNode
    ) {
      return
    }

    const input = readObject(source, call.inputNode)
    const signal = input?.properties.get('signal')?.value

    if (
      input?.complete &&
      input.properties.size === 1 &&
      signal &&
      classifySignal(source, signal, call.node)
    ) {
      context.report({ node: call.inputNode, messageId: 'misplaced' })
    }
  },
})
