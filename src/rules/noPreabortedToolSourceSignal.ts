import {
  createApiRule,
  getKey,
  getVariable,
  isWriteTarget,
  globalName,
  resolveExpression,
  statementOf,
  unwrap,
} from '../utils'

/**
 * Detect already aborted signals in discovery options.
 */
export const noPreabortedToolSourceSignal = createApiRule({
  name: 'no-preaborted-tool-source-signal',
  recommended: 'error',
  description: 'Start discovery with a live signal.',
  defaultOptions: [],
  messages: {
    aborted: 'An already aborted signal leaves ToolSource.tools empty.',
  },
  check(call, { source }, context) {
    if (call.node.type !== 'NewExpression' || call.method !== 'ToolSource') {
      return
    }

    const node = call.options?.properties.get('signal')?.value

    if (!node) {
      return
    }

    const value = resolveExpression(source, node)

    if (value.type === 'CallExpression') {
      const callee = unwrap(value.callee)

      if (
        callee.type === 'MemberExpression' &&
        getKey(callee) === 'abort' &&
        globalName(source, callee.object) === 'AbortSignal'
      ) {
        context.report({ node, messageId: 'aborted' })
      }

      return
    }

    if (
      value.type !== 'MemberExpression' ||
      getKey(value) !== 'signal' ||
      value.object.type !== 'Identifier'
    ) {
      return
    }

    const variable = getVariable(source, value.object)
    const def = variable?.defs[0]
    const end = statementOf(call.node)

    if (
      !end ||
      !variable ||
      def?.type !== 'Variable' ||
      def.parent.kind !== 'const' ||
      def.node.id.type !== 'Identifier' ||
      def.node.init?.type !== 'NewExpression' ||
      globalName(source, def.node.init.callee) !== 'AbortController' ||
      def.parent.parent !== end.parent
    ) {
      return
    }

    let aborted = false

    for (const ref of variable.references) {
      if (ref.isWrite() && !ref.init) {
        return
      }

      if (!ref.isRead() || ref.identifier.range[0] >= call.node.range[0]) {
        continue
      }

      const member = ref.identifier.parent

      if (
        member.type !== 'MemberExpression' ||
        member.object !== ref.identifier ||
        isWriteTarget(member) ||
        !['abort', 'signal'].includes(getKey(member) ?? '')
      ) {
        return
      }

      const invocation = member.parent

      if (
        getKey(member) === 'abort' &&
        invocation.type === 'CallExpression' &&
        invocation.callee === member &&
        invocation.parent.type === 'ExpressionStatement' &&
        invocation.parent.parent === end.parent &&
        invocation.range[0] > def.node.range[1]
      ) {
        aborted = true
      }
    }

    if (aborted) {
      context.report({ node, messageId: 'aborted' })
    }
  },
})
