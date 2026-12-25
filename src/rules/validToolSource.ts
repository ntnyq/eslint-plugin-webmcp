import { PROFILES } from '../constants'
import {
  createRule,
  getAnalyzer,
  globalName,
  resolveExpression,
  readValue,
} from '../utils'

/**
 * Validate the constructor form and statically incompatible window arguments.
 */
export const validToolSource = createRule({
  name: 'valid-tool-source',
  meta: {
    type: 'problem',
    docs: {
      recommended: 'error',
      description: 'Construct ToolSource with a source window.',
    },
    schema: [],
    messages: {
      construct: 'Use new ToolSource(window, options).',
      window: 'ToolSource requires a WindowProxy as its first argument.',
    },
  },
  defaultOptions: [],
  create(context) {
    const source = context.sourceCode
    const analyzer = getAnalyzer(source, context.settings['webmcp'])

    if (!PROFILES[analyzer.settings.target].toolSourceEvents) {
      return {}
    }

    return {
      CallExpression(node) {
        if (globalName(source, node.callee) === 'ToolSource') {
          context.report({ node, messageId: 'construct' })
        }
      },
      NewExpression(node) {
        if (analyzer.identify(node)?.method !== 'ToolSource') {
          return
        }

        const [arg] = node.arguments

        if (!arg) {
          context.report({ node, messageId: 'window' })

          return
        }

        const value = resolveExpression(source, arg)

        if (
          readValue(source, value).kind === 'known' ||
          [
            'ObjectExpression',
            'ArrayExpression',
            'ArrowFunctionExpression',
            'FunctionExpression',
            'ClassExpression',
            'Literal',
            'TemplateLiteral',
          ].includes(value.type) ||
          ['document', 'navigator', 'location'].includes(
            globalName(source, value) ?? '',
          )
        ) {
          context.report({ node: arg, messageId: 'window' })
        }
      },
    }
  },
})
