import { LEGACY_METHODS } from '../constants'
import { createApiRule, isNativeMethod } from '../utils'

/**
 * Report legacy entry points and methods called on the wrong receiver.
 */
export const noUnsupportedApi = createApiRule({
  name: 'no-unsupported-api',
  description: 'Report legacy WebMCP entry points and removed methods.',
  recommended: 'error',
  defaultOptions: [],
  messages: {
    legacy:
      '{{target}} does not support navigator.modelContext. Use the WebMCP entry point for this target.',
    moved: 'Use {{replacement}} for {{target}}.',
    removed:
      '{{method}} is not supported by {{target}}. Registration lifetime is controlled by options.signal.',
  },
  check(call, analyzer, context) {
    if (!isNativeMethod(call)) {
      return
    }

    if (call.receiver === 'navigator') {
      context.report({
        node: call.node.callee,
        messageId: 'legacy',
        data: { target: analyzer.settings.target },
      })
    } else if (LEGACY_METHODS.includes(call.method)) {
      context.report({
        node: call.node.callee,
        messageId: 'removed',
        data: { target: analyzer.settings.target, method: call.method },
      })
    } else if (call.receiver !== call.expectedReceiver) {
      const replacement =
        call.method === 'executeTool' || call.method === 'execute'
          ? 'tool.execute(input, options) on a Tool returned by document.modelContext.getTools()'
          : `${call.expectedReceiver === 'manager' ? 'window.toolManager' : 'document.modelContext'}.${call.method}()`

      context.report({
        node: call.node.callee,
        messageId: 'moved',
        data: { target: analyzer.settings.target, replacement },
      })
    }
  },
})
