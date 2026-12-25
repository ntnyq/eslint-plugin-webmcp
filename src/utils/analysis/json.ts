import type { TSESLint, TSESTree } from '@typescript-eslint/utils'
import { UNKNOWN_VALUE } from '../../constants'
import type { StaticValue, ValueFact, WebMcpProfile } from '../../types'
import { getField, readObject, readValue, resolveExpression } from './static'

/**
 * Find BigInt values that prevent JSON serialization.
 *
 * @param value Statically reconstructed value to inspect.
 * @returns Whether the value or any nested entry is a BigInt.
 */
export function containsBigInt(value: StaticValue): boolean {
  if (typeof value === 'bigint') {
    return true
  }

  return (
    typeof value === 'object' &&
    value !== null &&
    Object.values(value).some(entry => containsBigInt(entry))
  )
}

/**
 * Read a simple root toJSON return without calling the serializer. Nested
 * serializers can legitimately return primitives and are left unknown.
 *
 * @param source ESLint source that supplies scope information.
 * @param node Schema or execution input expression.
 * @returns The replacement value when a synchronous return is statically known.
 */
export function readToJsonResult(
  source: TSESLint.SourceCode,
  node: TSESTree.Node,
): ValueFact {
  const field = getField(readObject(source, node), 'toJSON')

  if (field.kind !== 'known') {
    return UNKNOWN_VALUE
  }

  const fn = resolveExpression(source, field.node)

  if (
    (fn.type !== 'FunctionExpression' &&
      fn.type !== 'ArrowFunctionExpression') ||
    fn.async ||
    fn.generator ||
    fn.params.some(param => param.type !== 'Identifier')
  ) {
    return UNKNOWN_VALUE
  }

  if (fn.body.type !== 'BlockStatement') {
    return readValue(source, fn.body)
  }

  const [statement] = fn.body.body

  if (
    fn.body.body.length > 1 ||
    (statement && statement.type !== 'ReturnStatement')
  ) {
    return UNKNOWN_VALUE
  }

  return statement?.argument
    ? readValue(source, statement.argument)
    : { kind: 'known', value: undefined }
}

/**
 * Check an optional object and read the value used for JSON serialization.
 *
 * @param source ESLint source that supplies scope information.
 * @param node Schema or execution input expression.
 * @param profile API capabilities of the selected snapshot.
 * @param usage Earlier snapshots check BigInt only in schemas.
 * @returns A static value fact or the diagnostic for a known failure.
 */
export function readJsonObject(
  source: TSESLint.SourceCode,
  node: TSESTree.Node,
  profile: WebMcpProfile,
  usage: 'schema' | 'input',
):
  | ValueFact
  | {
      kind: 'invalid'
      messageId: 'object' | 'serialization' | 'serializedObject'
    } {
  const original = readValue(source, node)

  // Explicit undefined omits the argument. A serializer returning undefined
  // instead prevents the platform from producing JSON.
  if (original.kind === 'known' && original.value === undefined) {
    return original
  }

  const result =
    original.kind === 'unknown' && profile.requiresJsonObject
      ? readToJsonResult(source, node)
      : original

  if (result.kind === 'unknown') {
    return result
  }

  if (result.value === null || typeof result.value !== 'object') {
    return {
      kind: 'invalid',
      messageId: original.kind === 'known' ? 'object' : 'serializedObject',
    }
  }

  if (
    // Structured clone accepts BigInt, but cannot copy an enumerable toJSON function.
    (usage === 'schema' ||
      (profile.requiresJsonObject &&
        (!profile.supportsStructuredClone || original.kind === 'unknown'))) &&
    containsBigInt(result.value)
  ) {
    return { kind: 'invalid', messageId: 'serialization' }
  }

  return result
}
