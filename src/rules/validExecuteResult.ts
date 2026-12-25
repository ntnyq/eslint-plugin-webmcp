import type { TSESLint, TSESTree } from '@typescript-eslint/utils'
import { ANALYSIS_MAX_DEPTH, ANALYSIS_MAX_NODES, PROFILES } from '../constants'
import type { AnalysisBudget } from '../types'
import {
  containsBigInt,
  createApiRule,
  getField,
  getKey,
  globalName,
  isDefinition,
  isDefinitelyNonCallable,
  readObject,
  readToJsonResult,
  readValue,
  resolveExpression,
  unwrap,
} from '../utils'

/**
 * Inspect direct return values without invoking callbacks or serializers.
 * @param source File scope information.
 * @param node Result expression.
 * @param json Whether the registration supplies browser agent metadata.
 * @param budget Remaining nodes in the traversal.
 * @param depth Depth below the returned value.
 * @returns Whether serialization is known to fail.
 */
function failsSerialization(
  source: TSESLint.SourceCode,
  node: TSESTree.Node,
  json: boolean,
  budget: AnalysisBudget,
  depth = 0,
): boolean {
  if (depth > ANALYSIS_MAX_DEPTH || budget.remaining-- <= 0) {
    return false
  }

  const value = resolveExpression(source, node)

  if (
    value.type === 'FunctionExpression' ||
    value.type === 'ArrowFunctionExpression' ||
    value.type === 'ClassExpression' ||
    (value.type === 'CallExpression' &&
      globalName(source, value.callee) === 'Symbol')
  ) {
    return !json || depth === 0
  }

  if (value.type === 'ArrayExpression') {
    return value.elements.some(
      child =>
        child &&
        child.type !== 'SpreadElement' &&
        failsSerialization(source, child, json, budget, depth + 1),
    )
  }

  if (value.type === 'ObjectExpression') {
    const object = readObject(source, value)

    if (!object) {
      return false
    }

    // A thenable can resolve to a different result.
    const then = getField(object, 'then')

    if (
      depth === 0 &&
      (then.kind === 'unknown' ||
        (then.kind === 'known' && !isDefinitelyNonCallable(source, then.node)))
    ) {
      return false
    }

    const serializer = getField(object, 'toJSON')

    if (json && serializer.kind === 'unknown') {
      return false
    }

    if (
      json &&
      serializer.kind === 'known' &&
      !isDefinitelyNonCallable(source, serializer.node)
    ) {
      const replacement = readToJsonResult(source, value)

      return (
        replacement.kind === 'known' &&
        ((depth === 0 && replacement.value === undefined) ||
          containsBigInt(replacement.value))
      )
    }

    return [...object.properties.values()].some(child =>
      failsSerialization(source, child.value, json, budget, depth + 1),
    )
  }

  if (!json) {
    return false
  }

  const fact = readValue(source, value)

  return fact.kind === 'known' && typeof fact.value === 'bigint'
}

/**
 * Recognize a fresh local object assigned to its own property just before
 * return. Other statements could remove the cycle or replace the result.
 *
 * @param body Callback block with a final return.
 * @param result Expression returned by the callback.
 * @returns Whether the returned object has a direct, enumerable self-reference.
 */
function returnsSelfReference(
  body: TSESTree.BlockStatement,
  result: TSESTree.Node,
): boolean {
  const [declaration, write] = body.body

  if (
    body.body.length !== 3 ||
    declaration?.type !== 'VariableDeclaration' ||
    declaration.kind !== 'const' ||
    declaration.declarations.length !== 1 ||
    write?.type !== 'ExpressionStatement'
  ) {
    return false
  }

  const [local] = declaration.declarations
  const assignment = write.expression

  if (
    local?.id.type !== 'Identifier' ||
    local.init?.type !== 'ObjectExpression' ||
    local.init.properties.length !== 0 ||
    assignment.type !== 'AssignmentExpression' ||
    assignment.operator !== '=' ||
    assignment.left.type !== 'MemberExpression'
  ) {
    return false
  }

  const key = getKey(assignment.left)
  const { name } = local.id

  return (
    key !== undefined &&
    key !== '__proto__' &&
    [assignment.left.object, assignment.right, result].every(node => {
      const value = unwrap(node)

      return value.type === 'Identifier' && value.name === name
    })
  )
}

/**
 * Validate simple execute results using the registration's serialization mode.
 */
export const validExecuteResult = createApiRule({
  name: 'valid-execute-result',
  recommended: 'error',
  description: 'Check execute results for serialization failures.',
  defaultOptions: [],
  messages: {
    json: 'The execute result cannot be serialized to JSON.',
    clone: 'The execute result is incompatible with structured cloning.',
  },
  check(call, analyzer, context) {
    if (
      !PROFILES[analyzer.settings.target].supportsStructuredClone ||
      !isDefinition(call)
    ) {
      return
    }

    const { source } = analyzer
    const execute = call.tool?.properties.get('execute')
    const metadata = getField(call.tool, 'naturalLanguageProperties')

    if (!execute || metadata.kind === 'unknown') {
      return
    }

    const value =
      metadata.kind === 'known' ? readValue(source, metadata.node) : undefined

    if (
      !call.metadata &&
      metadata.kind === 'known' &&
      !(value?.kind === 'known' && value.value === undefined)
    ) {
      return
    }

    const fn = resolveExpression(source, execute.value)

    if (
      (fn.type !== 'FunctionExpression' &&
        fn.type !== 'ArrowFunctionExpression') ||
      fn.generator
    ) {
      return
    }

    const { body } = fn
    const last = body.type === 'BlockStatement' ? body.body.at(-1) : undefined
    const result =
      body.type !== 'BlockStatement'
        ? body
        : last?.type === 'ReturnStatement'
          ? last.argument
          : undefined

    if (!result) {
      return
    }

    const cycle =
      body.type === 'BlockStatement' && returnsSelfReference(body, result)

    if (
      body.type === 'BlockStatement' &&
      !cycle &&
      !body.body
        .slice(0, -1)
        .every(
          statement =>
            statement.type === 'VariableDeclaration' &&
            statement.kind === 'const',
        )
    ) {
      return
    }

    if (
      (cycle && call.metadata) ||
      failsSerialization(source, result, !!call.metadata, {
        remaining: ANALYSIS_MAX_NODES,
      })
    ) {
      context.report({
        node: result,
        messageId: call.metadata ? 'json' : 'clone',
      })
    }
  },
})
