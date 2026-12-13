import { PROFILES } from '../constants'
import { createApiRule, readJsonObject, resolveExpression } from '../utils'

/**
 * Report statically known inputs incompatible with the target’s object or JSON
 * text contract.
 */
export const noIncompatibleExecuteArguments = createApiRule({
  name: 'no-incompatible-execute-arguments',
  description:
    'Use the executeTool input representation required by the target.',
  recommended: 'error',
  defaultOptions: [],
  messages: {
    object:
      '{{target}} expects an input object; do not pass JSON text or primitives.',
    serialization:
      'The executeTool input contains a BigInt and cannot be JSON serialized.',
    serializedObject:
      'The executeTool input must serialize to a JSON object or array. Check the return value of toJSON().',
    text: '{{target}} expects JSON text; explicitly serialize the input object.',
  },
  check(call, analyzer, context) {
    if (
      call.receiver !== 'document' ||
      !call.bound ||
      call.method !== 'executeTool' ||
      call.node.arguments.some(
        (argument, index) => index <= 1 && argument.type === 'SpreadElement',
      )
    ) {
      return
    }

    const [, node] = call.node.arguments

    if (!node) {
      return
    }

    const { target } = analyzer.settings
    const profile = PROFILES[target]

    if (profile.executeInput === 'optional-object') {
      const fact = readJsonObject(analyzer.source, node, profile, 'input')

      if (fact.kind === 'invalid') {
        context.report({ node, messageId: fact.messageId, data: { target } })
      }

      return
    }

    const expression = resolveExpression(analyzer.source, node)

    if (
      expression.type === 'ObjectExpression' ||
      expression.type === 'ArrayExpression'
    ) {
      context.report({
        node,
        messageId: 'text',
        data: { target },
      })
    }
  },
})
