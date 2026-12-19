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

        if (!handler?.startsWith('ontool') || !isWriteTarget(node)) {
          return
        }

        const event = handler.slice(2)
        const expected = profile.events.includes(event)
          ? 'document'
          : profile.toolManager?.events.includes(event)
            ? 'manager'
            : undefined

        if (!expected) {
          return
        }

        const receiver = analyzer.getReceiver(node.object)

        if (
          receiver === expected ||
          !(
            receiver === 'manager' ||
            receiver === 'document' ||
            isGlobal(analyzer.source, node.object, 'window') ||
            isGlobal(analyzer.source, node.object, 'globalThis') ||
            isGlobal(analyzer.source, node.object, 'document')
          )
        ) {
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
