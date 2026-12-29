import type { ESTree } from '@oxlint/plugins'
import {
  ANALYSIS_MAX_DEPTH,
  EVENT_METHODS,
  LEGACY_METHODS,
  PROFILES,
} from '../constants'
import {
  createRule,
  getAnalyzer,
  getKey,
  globalName,
  isNativeMethod,
  isWriteTarget,
  unwrap,
} from '../utils'

/**
 * Report legacy entry points and methods called on the wrong receiver.
 */
export const noUnsupportedApi = createRule({
  name: 'no-unsupported-api',
  defaultOptions: [],
  meta: {
    type: 'problem',
    schema: [],
    docs: {
      description: 'Report legacy WebMCP entry points and removed methods.',
      recommended: 'error',
    },
    messages: {
      removedInterface: '{{name}} was removed in {{target}}.',
      eventTarget:
        '{{method}} is unavailable on this receiver in {{target}}. Observe change events on a ToolSource instance.',
      legacy:
        '{{target}} does not support navigator.modelContext. Use the WebMCP entry point for this target.',
      moved: 'Use {{replacement}} for {{target}}.',
      removed:
        '{{method}} is not supported by {{target}}. Registration lifetime is controlled by the registration signal.',
    },
  },
  create(context) {
    const analyzer = getAnalyzer(context.sourceCode, context.settings['webmcp'])
    const { target } = analyzer.settings
    const source = PROFILES[target].toolSourceEvents

    /**
     * Follow receiver and method aliases only to uses with a dedicated diagnostic.
     *
     * @param node Removed interface reference or extracted member.
     * @param depth Number of alias declarations followed.
     * @returns Whether a migration or handler diagnostic covers the reference.
     */
    function hasSpecificDiagnostic(node: ESTree.Node, depth = 0): boolean {
      if (depth > ANALYSIS_MAX_DEPTH) {
        return false
      }

      let current = node

      while (current.parent) {
        const parent: ESTree.Node = current.parent

        if (parent.type === 'CallExpression' && parent.callee === current) {
          const call = analyzer.identify(parent)

          return (
            call?.receiver === 'document' &&
            (isNativeMethod(call) || EVENT_METHODS.includes(call.method))
          )
        }

        if (parent.type === 'VariableDeclarator' && parent.init === current) {
          return analyzer.source
            .getDeclaredVariables(parent)
            .some(variable =>
              variable.references.some(
                ref =>
                  ref.isRead() &&
                  ref.identifier.range[0] >= parent.range[1] &&
                  hasSpecificDiagnostic(ref.identifier, depth + 1),
              ),
            )
        }

        if (parent.type === 'MemberExpression' && parent.object === current) {
          if (isWriteTarget(parent)) {
            return (
              [
                'ontoolchange',
                'ontoolactivated',
                'ontoolcancel',
                'onchange',
              ].includes(getKey(parent) ?? '') &&
              analyzer.getReceiver(current) === 'document'
            )
          }
        } else if (
          !(
            parent.type === 'SequenceExpression' &&
            parent.expressions.at(-1) === current
          ) &&
          unwrap(parent) !== unwrap(current)
        ) {
          return false
        }

        current = parent
      }

      return false
    }

    return {
      MemberExpression(node) {
        if (
          !source ||
          getKey(node) !== 'modelContext' ||
          analyzer.getReceiver(node) !== 'document'
        ) {
          return
        }

        if (hasSpecificDiagnostic(node)) {
          return
        }

        context.report({
          node,
          messageId: 'removedInterface',
          data: { name: 'document.modelContext', target },
        })
      },
      NewExpression(node) {
        if (!source) {
          return
        }

        const name = globalName(analyzer.source, node.callee)

        if (
          name === 'ToolActivatedEvent' ||
          name === 'ToolCancelEvent' ||
          name === 'ModelContext'
        ) {
          context.report({
            node: node.callee,
            messageId: 'removedInterface',
            data: { name, target },
          })
        }
      },
      CallExpression(node) {
        const call = analyzer.identify(node)

        if (!call) {
          return
        }

        if (
          source &&
          (call.receiver === 'manager' || call.receiver === 'document') &&
          EVENT_METHODS.includes(call.method)
        ) {
          context.report({
            node: node.callee,
            messageId: 'eventTarget',
            data: { method: call.method, target },
          })

          return
        }

        if (!isNativeMethod(call)) {
          return
        }

        if (call.receiver === 'navigator') {
          context.report({
            node: call.node.callee,
            messageId: 'legacy',
            data: { target },
          })
        } else if (LEGACY_METHODS.includes(call.method)) {
          context.report({
            node: call.node.callee,
            messageId: 'removed',
            data: { target, method: call.method },
          })
        } else if (call.receiver !== call.expectedReceiver) {
          const replacement =
            source && call.method === 'getTools'
              ? 'a ToolSource instance and read its tools on change'
              : call.method === 'executeTool' || call.method === 'execute'
                ? source
                  ? 'tool.execute(input, options) on a Tool from ToolSource.tools'
                  : 'tool.execute(input, options) on a Tool returned by document.modelContext.getTools()'
                : `${call.expectedReceiver === 'manager' ? 'window.toolManager' : 'document.modelContext'}.${call.method}()`

          context.report({
            node: call.node.callee,
            messageId: 'moved',
            data: { target, replacement },
          })
        }
      },
    }
  },
})
