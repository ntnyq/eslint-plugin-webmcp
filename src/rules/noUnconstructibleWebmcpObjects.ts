import { PROFILES } from '../constants'
import { createRule, getAnalyzer, globalName } from '../utils'

/**
 * Restrict construction of platform-owned interfaces to applicable targets.
 */
export const noUnconstructibleWebmcpObjects = createRule({
  name: 'no-unconstructible-webmcp-objects',
  meta: {
    type: 'problem',
    docs: {
      recommended: 'error',
      description: 'Avoid constructing browser-owned WebMCP interfaces.',
    },
    schema: [],
    messages: { illegal: '{{name}} has no public constructor.' },
  },
  defaultOptions: [],
  create(context) {
    const source = context.sourceCode
    const profile =
      PROFILES[getAnalyzer(source, context.settings['webmcp']).settings.target]

    return {
      NewExpression(node) {
        const name = globalName(source, node.callee)

        if (
          (name === 'Tool' && profile.readonlyToolProperties) ||
          (name === 'ToolManager' && profile.toolManager) ||
          (name === 'ToolExecutionError' && profile.toolSourceEvents)
        ) {
          context.report({ node, messageId: 'illegal', data: { name } })
        }
      },
    }
  },
})
