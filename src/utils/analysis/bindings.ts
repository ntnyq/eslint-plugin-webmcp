import type { ESTree, SourceCode, Definition, Variable } from '@oxlint/plugins'
import { findVariable, unwrapExpression } from 'oxlint-plugin-kit'
import type { NodeOfType } from 'oxlint-plugin-kit'
import { ANALYSIS_MAX_DEPTH } from '../../constants'

/**
 * Remove parentheses, TypeScript expression wrappers and optional chains.
 *
 * @param node AST node to unwrap.
 * @returns The innermost expression, or the original node if already unwrapped.
 */
export function unwrap(node: ESTree.Node): ESTree.Node {
  const expression = unwrapExpression(node)

  return expression.type === 'ChainExpression'
    ? unwrap(expression.expression)
    : expression
}

/**
 * Read a member or property key that is statically known.
 *
 * @param node Member access or object property to inspect.
 * @returns The property name, or undefined for an unresolved computed key.
 */
export function getKey(
  node: ESTree.MemberExpression | NodeOfType<'Property'>,
): string | undefined {
  const key = node.type === 'MemberExpression' ? node.property : node.key

  if (!node.computed && key.type === 'Identifier') {
    return key.name
  }

  const unwrapped = unwrap(key)

  if (
    unwrapped.type === 'Literal' &&
    (typeof unwrapped.value === 'string' || typeof unwrapped.value === 'number')
  ) {
    return String(unwrapped.value)
  }

  if (
    unwrapped.type === 'TemplateLiteral' &&
    unwrapped.expressions.length === 0
  ) {
    return unwrapped.quasis[0]?.value.cooked ?? undefined
  }

  return undefined
}

/**
 * Look up the binding of an identifier through enclosing scopes.
 *
 * @param source Source code and scope information from the host.
 * @param node Identifier at the reference site.
 * @returns The nearest variable binding, or undefined if unresolved.
 */
export function getVariable(
  source: SourceCode,
  node: NodeOfType<'Identifier'>,
): Variable | undefined {
  return findVariable(source.getScope(node), node.name)
}

/**
 * Narrow the scope manager's generic definition to a const declarator.
 *
 * @param definition Binding definition at the reference site.
 * @returns Whether the binding belongs to a const declaration.
 */
export function isConstDefinition(
  definition: Definition | undefined,
): definition is Definition & {
  node: ESTree.VariableDeclarator
  parent: ESTree.VariableDeclaration
} {
  return (
    definition?.type === 'Variable' &&
    definition.node.type === 'VariableDeclarator' &&
    definition.parent?.type === 'VariableDeclaration' &&
    definition.parent.kind === 'const'
  )
}

/**
 * Check whether an expression references the named unshadowed global.
 *
 * @param source Source code and scope information from the host.
 * @param node Expression to check for a global identifier.
 * @param name Expected global name.
 * @returns Whether the identifier refers to an unresolved or predefined global.
 */
export function isGlobal(
  source: SourceCode,
  node: ESTree.Node,
  name: string,
): boolean {
  const expression = unwrap(node)

  if (expression.type !== 'Identifier' || expression.name !== name) {
    return false
  }

  let variable = getVariable(source, expression)

  // Type-only bindings leave the outer value namespace visible.
  while (variable && variable.defs.length > 0) {
    if (
      variable.defs.some(
        ({ node: declaration, parent }) =>
          declaration.type !== 'TSInterfaceDeclaration' &&
          declaration.type !== 'TSTypeAliasDeclaration' &&
          declaration.type !== 'TSTypeParameter' &&
          !(
            declaration.type === 'ImportSpecifier' &&
            declaration.importKind === 'type'
          ) &&
          !(
            parent?.type === 'ImportDeclaration' && parent.importKind === 'type'
          ),
      )
    ) {
      return false
    }

    variable = variable.scope.upper
      ? findVariable(variable.scope.upper, name)
      : undefined
  }

  return true
}

/**
 * Find the program or function that owns a node’s execution.
 *
 * @param node AST node whose execution context is needed.
 * @returns The nearest enclosing execution owner or the root reached by
 *   traversal.
 */
function getExecutionOwner(node: ESTree.Node): ESTree.Node {
  let current = node

  while (current.parent) {
    current = current.parent

    if (
      current.type === 'Program' ||
      current.type === 'FunctionDeclaration' ||
      current.type === 'FunctionExpression' ||
      current.type === 'ArrowFunctionExpression'
    ) {
      return current
    }
  }

  return current
}

/**
 * Detect mutation of a member through assignment, update or deletion.
 *
 * @param node Member expression whose use is being checked.
 * @returns Whether the member is written to or deleted.
 */
export function isWriteTarget(node: ESTree.MemberExpression): boolean {
  let current: ESTree.Node = node

  while (current.parent) {
    const { parent }: ESTree.Node = current

    switch (parent.type) {
      case 'AssignmentExpression':
      case 'ForInStatement':
      case 'ForOfStatement': {
        return parent.left === current
      }
      case 'UpdateExpression': {
        return parent.argument === current
      }
      case 'UnaryExpression': {
        return parent.operator === 'delete' && parent.argument === current
      }
      case 'Property': {
        if (
          parent.value !== current ||
          parent.parent.type !== 'ObjectPattern'
        ) {
          return false
        }

        break
      }
      case 'AssignmentPattern': {
        if (parent.left !== current) {
          return false
        }

        break
      }
      case 'RestElement':
      case 'ArrayPattern':
      case 'ObjectPattern': {
        break
      }
      default: {
        if (unwrap(parent) !== node) {
          return false
        }
      }
    }

    current = parent
  }

  return false
}

/**
 * Scope facts shared across analysis modes for each file-local binding.
 */
const REFERENCE_FACTS = new WeakMap<
  Variable,
  { reassigned: boolean; singleRead: ESTree.Node | undefined }
>()

/**
 * Summarize writes and single-use ownership once per binding.
 *
 * @param variable Binding whose references are complete before rule traversal.
 * @returns Reassignment status and the sole read site, if any.
 */
export function getReferenceFacts(variable: Variable) {
  const cached = REFERENCE_FACTS.get(variable)

  if (cached) {
    return cached
  }

  let reassigned = false
  let reads = 0
  let singleRead: ESTree.Node | undefined

  for (const ref of variable.references) {
    if (ref.isWrite() && !ref.init) {
      reassigned = true
    }

    if (ref.isRead()) {
      reads++
      singleRead = ref.identifier
    }
  }

  const facts = { reassigned, singleRead: reads === 1 ? singleRead : undefined }

  REFERENCE_FACTS.set(variable, facts)

  return facts
}

/**
 * Recognize equality checks against a null literal or global undefined.
 *
 * @param source Scope information for the file.
 * @param node Receiver operand, including expression wrappers.
 * @returns Whether this comparison preserves the handle.
 */
function isNullishGuard(source: SourceCode, node: ESTree.Node): boolean {
  const parent = node.parent

  if (
    parent?.type !== 'BinaryExpression' ||
    !['==', '===', '!=', '!=='].includes(parent.operator)
  ) {
    return false
  }

  const other = unwrap(parent.left === node ? parent.right : parent.left)

  return (
    (other.type === 'Literal' && other.value === null && !('regex' in other)) ||
    isGlobal(source, other, 'undefined')
  )
}

/**
 * Verify that all reads of a receiver binding stay within supported alias uses.
 *
 * @param source Source code and scope information from the host.
 * @param variable Receiver binding to inspect for mutations and escapes.
 * @param allowGuard Whether a truthiness or nullish test can guard an optional handle.
 * @param allowedWrites Known attributes whose writes preserve method bindings.
 * @param seen Receiver bindings already visited during this traversal.
 * @returns Whether the references preserve the original receiver.
 */
function hasSafeReceiverReferences(
  source: SourceCode,
  variable: Variable,
  allowGuard: boolean,
  allowedWrites: ReadonlySet<string>,
  seen = new Set<Variable>(),
): boolean {
  if (
    seen.has(variable) ||
    seen.size > ANALYSIS_MAX_DEPTH ||
    getReferenceFacts(variable).reassigned
  ) {
    return false
  }

  seen.add(variable)

  return variable.references
    .filter(reference => reference.isRead())
    .every(reference => {
      let node: ESTree.Node = reference.identifier

      while (node.parent && unwrap(node.parent) === reference.identifier) {
        node = node.parent
      }

      const { parent } = node

      if (!parent) {
        return false
      }

      if (
        allowGuard &&
        ((parent.type === 'IfStatement' && parent.test === node) ||
          (parent.type === 'LogicalExpression' &&
            parent.operator === '&&' &&
            parent.left === node) ||
          (parent.type === 'UnaryExpression' && parent.operator === '!') ||
          isNullishGuard(source, node))
      ) {
        return true
      }

      if (parent.type === 'MemberExpression' && parent.object === node) {
        return !isWriteTarget(parent) || allowedWrites.has(getKey(parent) ?? '')
      }

      if (
        parent.type === 'VariableDeclarator' &&
        parent.parent.type === 'VariableDeclaration' &&
        parent.parent.kind === 'const'
      ) {
        if (parent.id.type === 'ObjectPattern') {
          return true
        }

        if (parent.id.type === 'Identifier') {
          const alias = getVariable(source, parent.id)

          return (
            alias !== undefined &&
            hasSafeReceiverReferences(
              source,
              alias,
              allowGuard,
              allowedWrites,
              seen,
            )
          )
        }
      }

      return false
    })
}

/**
 * Follow immutable bindings with conservative ownership checks for values.
 * The value mode requires a single read for object expressions.
 *
 * @param source Source code and scope information from the host.
 * @param node Identifier at its use site.
 * @param mode Ownership checks for a value or method alias.
 * @returns The initializer when the binding is safe to follow, or undefined.
 */
export function getConstInitializer(
  source: SourceCode,
  node: NodeOfType<'Identifier'>,
  mode: 'value' | 'method' = 'value',
): ESTree.Node | undefined {
  const variable = getVariable(source, node)

  if (
    !variable ||
    variable.defs.length !== 1 ||
    getReferenceFacts(variable).reassigned
  ) {
    return undefined
  }

  const [definition] = variable.defs

  if (
    !isConstDefinition(definition) ||
    definition.node.id.type !== 'Identifier' ||
    !definition.node.init
  ) {
    return undefined
  }

  if (
    definition.parent.parent?.type === 'ExportNamedDeclaration' ||
    definition.node.range[1] > node.range[0] ||
    getExecutionOwner(definition.node) !== getExecutionOwner(node)
  ) {
    return undefined
  }

  const initializer = unwrap(definition.node.init)

  if (
    mode === 'value' &&
    initializer.type !== 'Literal' &&
    initializer.type !== 'TemplateLiteral' &&
    initializer.type !== 'UnaryExpression' &&
    getReferenceFacts(variable).singleRead !== node
  ) {
    return undefined
  }

  return initializer
}

/**
 * Find a safe receiver declaration, including destructuring and loop bindings.
 *
 * @param source Source code and scope information from the host.
 * @param node Identifier at the receiver use site.
 * @param allowGuard Whether the profile supports guarded handle references.
 * @param allowedWrites Attribute writes allowed by the current analysis.
 * @param safety Cached root checks for this analyzer’s guard and write policy.
 * @param allowCapture Whether to allow a source referenced in a callback.
 * @returns The local const declarator when its references preserve ownership.
 */
export function getReceiverDeclaration(
  source: SourceCode,
  node: NodeOfType<'Identifier'>,
  allowGuard: boolean,
  allowedWrites: ReadonlySet<string>,
  safety: WeakMap<Variable, boolean>,
  allowCapture = false,
): ESTree.VariableDeclarator | undefined {
  const variable = getVariable(source, node)
  const definition = variable?.defs[0]

  if (
    !variable ||
    variable.defs.length !== 1 ||
    !isConstDefinition(definition) ||
    definition.parent.parent?.type === 'ExportNamedDeclaration' ||
    definition.node.range[1] > node.range[0] ||
    (!allowCapture &&
      getExecutionOwner(definition.node) !== getExecutionOwner(node))
  ) {
    return undefined
  }

  // Recursive alias checks depend on the current traversal budget and visited set.
  let safe = safety.get(variable)

  if (safe === undefined) {
    safe = hasSafeReceiverReferences(
      source,
      variable,
      allowGuard,
      allowedWrites,
    )
    safety.set(variable, safe)
  }

  return safe ? definition.node : undefined
}

/**
 * Resolve an interface exposed on the global object through local constants.
 * @param source Scope information for the file.
 * @param node Candidate callee.
 * @param depth Number of aliases visited.
 * @returns Unshadowed global name when statically known.
 */
export function globalName(
  source: SourceCode,
  node: ESTree.Node,
  depth = 0,
): string | undefined {
  const value = unwrap(node)

  if (value.type === 'Identifier') {
    if (isGlobal(source, value, value.name)) {
      return value.name
    }

    const init = getConstInitializer(source, value, 'method')

    if (init && depth < ANALYSIS_MAX_DEPTH) {
      return globalName(source, init, depth + 1)
    }

    const variable = getVariable(source, value)
    const definition = variable?.defs[0]

    if (
      variable?.defs.length !== 1 ||
      !isConstDefinition(definition) ||
      definition.node.range[1] > value.range[0] ||
      getReferenceFacts(variable).reassigned
    ) {
      return undefined
    }

    const declaration = definition.node

    if (
      declaration.id.type === 'ObjectPattern' &&
      declaration.init &&
      (isGlobal(source, declaration.init, 'window') ||
        isGlobal(source, declaration.init, 'globalThis'))
    ) {
      for (const property of declaration.id.properties) {
        if (
          property.type === 'Property' &&
          property.value.type === 'Identifier' &&
          property.value.name === value.name
        ) {
          return getKey(property)
        }
      }
    }
  }

  if (
    value.type === 'MemberExpression' &&
    (isGlobal(source, value.object, 'window') ||
      isGlobal(source, value.object, 'globalThis'))
  ) {
    return getKey(value)
  }

  return undefined
}

/**
 * Locate the statement directly containing a synchronous expression.
 * @param node Expression being evaluated.
 * @returns Statement with a linear position in a block or program.
 */
export function statementOf(node: ESTree.Node): ESTree.Node | undefined {
  let current = node

  while (current.parent) {
    const parent: ESTree.Node = current.parent

    if (parent.type === 'BlockStatement' || parent.type === 'Program') {
      return current
    }

    if (
      [
        'ArrowFunctionExpression',
        'FunctionExpression',
        'FunctionDeclaration',
        'ConditionalExpression',
        'LogicalExpression',
        'ClassBody',
        'IfStatement',
        'WhileStatement',
        'ForStatement',
        'ForOfStatement',
        'DoWhileStatement',
        'SwitchStatement',
      ].includes(parent.type)
    ) {
      return undefined
    }

    current = parent
  }

  return undefined
}
