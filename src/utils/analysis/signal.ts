import type { ESTree, SourceCode } from '@oxlint/plugins'
import {
  getKey,
  getVariable,
  globalName,
  isConstDefinition,
  isWriteTarget,
  statementOf,
  unwrap,
} from './bindings'
import { resolveExpression } from './static'

/**
 * Recognize native signals and prove cancellation only for an abort factory
 * or an earlier unconditional controller abort in the same statement list.
 *
 * @param source Scope information for the file.
 * @param node Signal expression to inspect.
 * @param use API invocation consuming the signal.
 * @returns A known aborted signal, a signal of unknown state, or undefined for other expressions.
 */
export function classifySignal(
  source: SourceCode,
  node: ESTree.Node,
  use: ESTree.Node,
): 'aborted' | 'signal' | undefined {
  const value = resolveExpression(source, node)

  if (value.type === 'CallExpression') {
    const callee = unwrap(value.callee)

    if (
      callee.type === 'MemberExpression' &&
      globalName(source, callee.object) === 'AbortSignal'
    ) {
      switch (getKey(callee)) {
        case 'abort':
          return 'aborted'
        case 'timeout':
        case 'any':
          return 'signal'
      }
    }

    return undefined
  }

  if (value.type !== 'MemberExpression' || getKey(value) !== 'signal') {
    return undefined
  }

  const controller = unwrap(value.object)

  if (
    controller.type === 'NewExpression' &&
    globalName(source, controller.callee) === 'AbortController'
  ) {
    return 'signal'
  }

  if (controller.type !== 'Identifier') {
    return undefined
  }

  const variable = getVariable(source, controller)
  const def = variable?.defs[0]
  const end = statementOf(use)

  if (
    !end ||
    variable?.defs.length !== 1 ||
    !isConstDefinition(def) ||
    def.node.id.type !== 'Identifier' ||
    !def.node.init ||
    def.node.range[1] > controller.range[0] ||
    def.parent.parent !== end.parent
  ) {
    return undefined
  }

  const init = unwrap(def.node.init)

  if (
    init.type !== 'NewExpression' ||
    globalName(source, init.callee) !== 'AbortController'
  ) {
    return undefined
  }

  let aborted = false

  for (const ref of variable.references) {
    if (ref.isWrite() && !ref.init) {
      return undefined
    }

    if (!ref.isRead() || ref.identifier.range[0] >= use.range[0]) {
      continue
    }

    const member = ref.identifier.parent

    if (
      member.type !== 'MemberExpression' ||
      member.object !== ref.identifier ||
      isWriteTarget(member) ||
      !['abort', 'signal'].includes(getKey(member) ?? '')
    ) {
      return undefined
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

  return aborted ? 'aborted' : 'signal'
}
