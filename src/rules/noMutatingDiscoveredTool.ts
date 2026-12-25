import { PROFILES } from '../constants'
import { createRule, getAnalyzer, getKey, isWriteTarget } from '../utils'

/**
 * Detect writes to read-only attributes of ToolSource instances and native Tool handles.
 */
export const noMutatingDiscoveredTool = createRule({
  name: 'no-mutating-discovered-tool',
  meta: {
    type: 'problem',
    docs: {
      recommended: 'error',
      description: 'Keep discovered Tool attributes read-only.',
    },
    schema: [],
    messages: {
      readonly:
        'Tool.{{property}} is read-only. Store changes in a separate object.',
      sourceReadonly: 'ToolSource.{{property}} is read-only.',
    },
  },
  defaultOptions: [],
  create(context) {
    const analyzer = getAnalyzer(
      context.sourceCode,
      context.settings['webmcp'],
      'members',
    )
    const properties = PROFILES[analyzer.settings.target].readonlyToolProperties

    if (!properties) {
      return {}
    }

    return {
      MemberExpression(node) {
        const property = getKey(node)

        if (!property || !isWriteTarget(node)) {
          return
        }

        const receiver = analyzer.getReceiver(node.object)

        if (
          (receiver === 'tool' && properties.includes(property)) ||
          (receiver === 'source' && ['source', 'tools'].includes(property))
        ) {
          context.report({
            node: node.property,
            messageId: receiver === 'tool' ? 'readonly' : 'sourceReadonly',
            data: { property },
          })
        }
      },
    }
  },
})
