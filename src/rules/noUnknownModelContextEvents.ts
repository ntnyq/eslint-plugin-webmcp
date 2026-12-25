import { PROFILES } from '../constants'
import { createApiRule, readString, stringListOption } from '../utils'

/**
 * Report event names absent from the chosen target and configured allowEvents
 * list.
 */
export const noUnknownModelContextEvents = createApiRule({
  name: 'no-unknown-model-context-events',
  description: 'Catch unrecognized native WebMCP event names.',
  type: 'suggestion',
  strict: 'warn',
  defaultOptions: [{ allowEvents: [] as string[] }],
  schema: stringListOption('allowEvents'),
  messages: {
    misplaced: 'Listen for "{{event}}" on {{receiver}} in {{target}}.',
    unknown:
      'Event "{{event}}" is not declared by {{target}}. Native events: {{events}}. Allow intentional custom events explicitly.',
  },
  check(call, analyzer, context, [options]) {
    if (
      (call.receiver !== 'document' &&
        call.receiver !== 'manager' &&
        call.receiver !== 'source') ||
      !call.bound ||
      !['addEventListener', 'removeEventListener'].includes(call.method)
    ) {
      return
    }

    const profile = PROFILES[analyzer.settings.target]

    // no-unsupported-api owns calls on receivers that lost EventTarget.
    if (profile.toolSourceEvents && call.receiver !== 'source') {
      return
    }

    const events =
      call.receiver === 'source'
        ? profile.toolSourceEvents
        : call.receiver === 'manager'
          ? profile.toolManager?.events
          : profile.events
    const [node] = call.node.arguments
    const event = readString(analyzer.source, node)

    if (
      node &&
      event !== undefined &&
      events &&
      !events.includes(event) &&
      !options.allowEvents.includes(event)
    ) {
      const otherEvents =
        call.receiver === 'manager'
          ? profile.events
          : profile.toolManager?.events

      if (otherEvents?.includes(event)) {
        context.report({
          node,
          messageId: 'misplaced',
          data: {
            event,
            target: analyzer.settings.target,
            receiver:
              call.receiver === 'manager'
                ? 'document.modelContext'
                : 'window.toolManager',
          },
        })

        return
      }

      context.report({
        node,
        messageId: 'unknown',
        data: {
          event,
          target: analyzer.settings.target,
          events: events.join(', '),
        },
      })
    }
  },
})
