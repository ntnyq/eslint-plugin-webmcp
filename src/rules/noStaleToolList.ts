import type { TSESTree } from '@typescript-eslint/utils'
import { createRule, getAnalyzer, getKey, readString, unwrap } from '../utils'

/**
 * Match captured lists to change listeners on the very same source.
 */
export const noStaleToolList = createRule({
  name: 'no-stale-tool-list',
  meta: {
    type: 'suggestion',
    docs: {
      strict: 'warn',
      description: 'Read the current list inside ToolSource change handlers.',
    },
    schema: [],
    messages: {
      stale:
        'This list predates the change. Read tools from the source inside the handler.',
    },
  },
  defaultOptions: [],
  create(context) {
    const source = context.sourceCode
    const analyzer = getAnalyzer(source, context.settings['webmcp'], 'members')
    const check = (
      member: TSESTree.MemberExpression,
      listener: TSESTree.Node,
    ) => {
      const fn = unwrap(listener)

      if (
        fn.type !== 'FunctionExpression' &&
        fn.type !== 'ArrowFunctionExpression'
      ) {
        return
      }

      const origin = analyzer.sourceOrigin(member.object)

      if (!origin) {
        return
      }

      for (const ref of source.getScope(fn).through) {
        if (!ref.isRead() || ref.identifier.type !== 'Identifier') {
          continue
        }

        const list = analyzer.toolList(ref.identifier)

        if (
          list?.origin === origin &&
          list.capture.range[1] < fn.range[0] &&
          !source
            .getAncestors(ref.identifier)
            .some(ancestor => ancestor.type === 'TSTypeQuery')
        ) {
          context.report({ node: ref.identifier, messageId: 'stale' })
        }
      }
    }

    return {
      AssignmentExpression(node) {
        if (
          node.operator === '=' &&
          node.left.type === 'MemberExpression' &&
          getKey(node.left) === 'onchange'
        ) {
          check(node.left, node.right)
        }
      },
      CallExpression(node) {
        const callee = unwrap(node.callee)
        const [event, handler] = node.arguments

        if (
          callee.type === 'MemberExpression' &&
          getKey(callee) === 'addEventListener' &&
          handler &&
          readString(source, event) === 'change'
        ) {
          check(callee, handler)
        }
      },
    }
  },
})
