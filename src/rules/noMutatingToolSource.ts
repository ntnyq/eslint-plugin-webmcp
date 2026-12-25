import {
  createRule,
  getAnalyzer,
  getKey,
  isWriteTarget,
  unwrap,
} from '../utils'

/**
 * Reject changes to source attributes and the frozen list object.
 */
export const noMutatingToolSource = createRule({
  name: 'no-mutating-tool-source',
  meta: {
    type: 'problem',
    docs: {
      recommended: 'error',
      description: 'Keep ToolSource attributes and frozen tool lists intact.',
    },
    schema: [],
    messages: {
      readonly: 'ToolSource.{{key}} is read-only.',
      frozen: 'ToolSource.tools is frozen. Make a copy before modifying it.',
    },
  },
  defaultOptions: [],
  create(context) {
    const analyzer = getAnalyzer(
      context.sourceCode,
      context.settings['webmcp'],
      'members',
    )

    return {
      MemberExpression(node) {
        if (!isWriteTarget(node)) {
          return
        }

        const key = getKey(node)

        if (
          (key === 'tools' || key === 'source') &&
          analyzer.sourceOrigin(node.object)
        ) {
          context.report({ node, messageId: 'readonly', data: { key } })
        } else if (analyzer.toolList(node.object)) {
          context.report({ node, messageId: 'frozen' })
        }
      },
      CallExpression(node) {
        const callee = unwrap(node.callee)

        if (
          callee.type === 'MemberExpression' &&
          [
            'copyWithin',
            'fill',
            'pop',
            'push',
            'reverse',
            'shift',
            'sort',
            'splice',
            'unshift',
          ].includes(getKey(callee) ?? '') &&
          analyzer.toolList(callee.object)
        ) {
          context.report({ node, messageId: 'frozen' })
        }
      },
    }
  },
})
