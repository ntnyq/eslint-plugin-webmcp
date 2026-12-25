import { PROFILES } from '../constants'
import {
  createRule,
  getAnalyzer,
  getKey,
  isGlobal,
  isWriteTarget,
} from '../utils'

/**
 * Check writes to the WebMCP event handler attributes declared by the target.
 */
export const noMisplacedEventHandlers = createRule({
  name: 'no-misplaced-event-handlers',
  meta: {
    type: 'problem',
    docs: {
      strict: 'warn',
      description: 'Assign WebMCP event handlers to the correct receiver.',
    },
    schema: [],
    messages: {
      removed: '{{handler}} was removed in {{target}}.',
      misplaced: 'Assign {{handler}} on {{receiver}} in {{target}}.',
    },
  },
  defaultOptions: [],
  create(context) {
    const analyzer = getAnalyzer(
      context.sourceCode,
      context.settings['webmcp'],
      'members',
    )
    const { target } = analyzer.settings
    const profile = PROFILES[target]

    return {
      MemberExpression(node) {
        const handler = getKey(node)

        if (!handler?.startsWith('on') || !isWriteTarget(node)) {
          return
        }

        const event = handler.slice(2)
        const receiver = analyzer.getReceiver(node.object)
        const native =
          receiver === 'manager' ||
          receiver === 'document' ||
          receiver === 'source'
        const global = ['window', 'globalThis', 'document'].some(name =>
          isGlobal(analyzer.source, node.object, name),
        )

        if (!native && !global) {
          return
        }

        if (profile.toolSourceEvents) {
          if (['toolchange', 'toolactivated', 'toolcancel'].includes(event)) {
            context.report({
              node: node.property,
              messageId: 'removed',
              data: { handler, target },
            })
          } else if (
            native &&
            receiver !== 'source' &&
            profile.toolSourceEvents.includes(event)
          ) {
            context.report({
              node: node.property,
              messageId: 'misplaced',
              data: { handler, target, receiver: 'ToolSource' },
            })
          }

          return
        }

        const expected = profile.events.includes(event)
          ? 'document'
          : profile.toolManager?.events.includes(event)
            ? 'manager'
            : undefined

        if (!expected || receiver === expected) {
          return
        }

        context.report({
          node: node.property,
          messageId: 'misplaced',
          data: {
            handler,
            target,
            receiver:
              expected === 'manager'
                ? 'window.toolManager'
                : 'document.modelContext',
          },
        })
      },
    }
  },
})
