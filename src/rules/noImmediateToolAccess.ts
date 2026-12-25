import type { TSESTree } from '@typescript-eslint/utils'
import { PROFILES } from '../constants'
import {
  createRule,
  getAnalyzer,
  getKey,
  isWriteTarget,
  statementOf,
  unwrap,
} from '../utils'

/**
 * Detect consumption of the initial empty list along a straight-line path.
 */
export const noImmediateToolAccess = createRule({
  name: 'no-immediate-tool-access',
  meta: {
    type: 'suggestion',
    docs: {
      strict: 'warn',
      description: 'Wait for a change before looking up tools.',
    },
    schema: [],
    messages: {
      early: 'The initial list is empty. Look up tools in a change listener.',
    },
  },
  defaultOptions: [],
  create(context) {
    const analyzer = getAnalyzer(
      context.sourceCode,
      context.settings['webmcp'],
      'members',
    )

    if (!PROFILES[analyzer.settings.target].toolSourceEvents) {
      return {}
    }

    // Group consecutive statements once per block, even with many lookups.
    const sections = new WeakMap<TSESTree.Node, number>()
    // Record suspension after the operand has run. An awaited lookup still
    // reads its receiver synchronously.
    const lastSuspension = new WeakMap<TSESTree.Node, number>()
    const suspend = (
      node: TSESTree.AwaitExpression | TSESTree.YieldExpression,
    ) => {
      const block = analyzer.source
        .getAncestors(node)
        .findLast(
          ancestor =>
            ancestor.type === 'BlockStatement' ||
            ancestor.type === 'Program' ||
            ancestor.type === 'ArrowFunctionExpression',
        )

      if (block) {
        lastSuspension.set(block, node.range[1])
      }
    }
    const check = (node: TSESTree.Node) => {
      const list = analyzer.toolList(node)

      if (!list) {
        return
      }

      // A direct lookup needs no enclosing statement, even in a concise arrow.
      const expression = unwrap(node)

      if (
        expression.type === 'MemberExpression' &&
        unwrap(expression.object) === list.origin
      ) {
        context.report({ node, messageId: 'early' })

        return
      }

      const start = statementOf(list.origin)
      const end = statementOf(node)

      if (!start || !end || start.parent !== end.parent) {
        return
      }

      const block = start.parent

      if (
        !block ||
        (block.type !== 'Program' && block.type !== 'BlockStatement')
      ) {
        return
      }

      if (!sections.has(end)) {
        let section = 0

        for (const statement of block.body) {
          sections.set(statement, section)

          if (
            ![
              'VariableDeclaration',
              'ExpressionStatement',
              'EmptyStatement',
            ].includes(statement.type)
          ) {
            section++
          }
        }
      }

      if (sections.get(start) !== sections.get(end)) {
        return
      }

      if ((lastSuspension.get(block) ?? 0) > list.origin.range[1]) {
        return
      }

      context.report({ node, messageId: 'early' })
    }

    return {
      'AwaitExpression:exit': suspend,
      'YieldExpression:exit': suspend,
      MemberExpression(node) {
        const key = getKey(node)

        if (
          key &&
          !isWriteTarget(node) &&
          (/^(?:0|[1-9]\d*)$/u.test(key) ||
            (node.parent.type === 'CallExpression' &&
              node.parent.callee === node &&
              ['find', 'findLast', 'at', 'findIndex', 'findLastIndex'].includes(
                key,
              )))
        ) {
          check(node.object)
        }
      },
      VariableDeclarator(node) {
        if (
          node.id.type === 'ArrayPattern' &&
          node.id.elements.length &&
          node.init
        ) {
          check(node.init)
        }
      },
      AssignmentExpression(node) {
        if (node.left.type === 'ArrayPattern' && node.left.elements.length) {
          check(node.right)
        }
      },
    }
  },
})
