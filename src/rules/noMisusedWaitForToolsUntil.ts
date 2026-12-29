import type { ESTree } from '@oxlint/plugins'
import { createApiRule, getKey, isCurrentCall, unwrap } from '../utils'

/**
 * Find the expression consumed by a parent after transparent wrappers.
 *
 * @param node Inner expression.
 * @returns The outermost wrapper or the original expression.
 */
function outerExpression(node: ESTree.Node): ESTree.Node {
  let current = node

  while (current.parent && unwrap(current.parent) === node) {
    current = current.parent
  }

  return current
}

/**
 * Report Promise operations on the undefined readiness notification result.
 */
export const noMisusedWaitForToolsUntil = createApiRule({
  name: 'no-misused-wait-for-tools-until',
  description: 'Wait for the promise supplied to waitForToolsUntil().',
  strict: 'warn',
  defaultOptions: [],
  messages: {
    misused:
      'waitForToolsUntil() returns undefined. Await or chain the promise passed to it.',
  },
  check(call, _analyzer, context) {
    if (!isCurrentCall(call) || call.method !== 'waitForToolsUntil') {
      return
    }

    const result = outerExpression(call.node)
    const parent = result.parent

    if (
      parent?.type === 'MemberExpression' &&
      parent.object === result &&
      ['then', 'catch', 'finally'].includes(getKey(parent) ?? '')
    ) {
      const method = outerExpression(parent)

      if (
        method.parent?.type !== 'CallExpression' ||
        method.parent.callee !== method
      ) {
        return
      }
    } else if (parent?.type !== 'AwaitExpression') {
      return
    }

    context.report({ node: call.node, messageId: 'misused' })
  },
})
