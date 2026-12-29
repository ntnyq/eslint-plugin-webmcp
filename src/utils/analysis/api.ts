import type { ESTree, SourceCode, Variable } from '@oxlint/plugins'
import { getImportBinding } from 'oxlint-plugin-kit'
import type { NodeOfType } from 'oxlint-plugin-kit'
import {
  ANALYSIS_MAX_DEPTH,
  API_OPTION_INDICES,
  LEGACY_METHODS,
  PROFILES,
} from '../../constants'
import type { ApiCall } from '../../types'
import { getMethodReceiver, resolveSettings } from '../settings'
import {
  getConstInitializer,
  getKey,
  getReceiverDeclaration,
  getReferenceFacts,
  getVariable,
  isConstDefinition,
  globalName,
  isGlobal,
  unwrap,
} from './bindings'
import { getField, readObject, readValue, resolveExpression } from './static'

/**
 * Identify WebMCP calls and cache static facts within a source file.
 */
export class ApiAnalyzer {
  /**
   * Validated target and wrapper settings for this analyzer.
   */
  public readonly settings: ReturnType<typeof resolveSettings>
  /**
   * Source code and scope information for the analyzed file.
   */
  public readonly source: SourceCode
  /**
   * Attribute writes that preserve native method bindings during member analysis.
   */
  private readonly allowedWrites = new Set<string>()
  /**
   * Receiver safety depends on this analyzer's target and permitted writes.
   */
  private readonly receiverSafety = new WeakMap<Variable, boolean>()
  /**
   * Whether this analysis follows native tool handles.
   */
  private readonly supportsTool: boolean
  /**
   * Memoized facts and skipped calls keyed by AST node.
   */
  private readonly calls = new WeakMap<ApiCall['node'], ApiCall | null>()

  /**
   * Initialize an analyzer for a source file and WebMCP configuration.
   *
   * @param source Source code and scope information for the file.
   * @param settings Value of the webmcp setting.
   * @param mode Member analysis tolerates known attribute writes.
   * @throws {Error} If the WebMCP settings are invalid.
   */
  public constructor(
    source: SourceCode,
    settings: unknown,
    mode: 'calls' | 'members' = 'calls',
  ) {
    this.source = source
    this.settings = resolveSettings(settings)
    const profile = PROFILES[this.settings.target]

    this.supportsTool =
      mode === 'members'
        ? profile.readonlyToolProperties !== undefined
        : profile.executeToolArgument === 'receiver'

    if (profile.toolSourceEvents) {
      this.allowedWrites.add('onchange')

      for (const key of ['ontoolchange', 'ontoolactivated', 'ontoolcancel']) {
        this.allowedWrites.add(key)
      }

      if (mode === 'members') {
        this.allowedWrites.add('tools')
      }
    }

    if (mode === 'members') {
      for (const event of [
        ...profile.events,
        ...(profile.toolManager?.events ?? []),
      ]) {
        this.allowedWrites.add(`on${event}`)
      }

      for (const property of profile.readonlyToolProperties ?? []) {
        this.allowedWrites.add(property)
      }
    }
  }

  /**
   * Recognize a native ToolSource constructor, including local const aliases.
   *
   * @param node Constructor invocation to inspect.
   * @returns Whether the constructor is the unshadowed platform API.
   */
  private isToolSource(node: ESTree.NewExpression): boolean {
    if (!PROFILES[this.settings.target].toolSourceEvents) {
      return false
    }

    return globalName(this.source, node.callee) === 'ToolSource'
  }

  /**
   * Trace a safe source reference back to its construction.
   * @param node Candidate source expression.
   * @param depth Number of aliases already visited.
   * @returns Constructor site shared by references to the same source.
   */
  public sourceOrigin(
    node: ESTree.Node,
    depth = 0,
  ): ESTree.NewExpression | undefined {
    if (
      depth > ANALYSIS_MAX_DEPTH ||
      !PROFILES[this.settings.target].toolSourceEvents
    ) {
      return undefined
    }

    const value = unwrap(node)

    if (value.type === 'NewExpression' && this.isToolSource(value)) {
      return value
    }

    if (value.type === 'Identifier') {
      const decl = getReceiverDeclaration(
        this.source,
        value,
        true,
        this.allowedWrites,
        this.receiverSafety,
        true,
      )

      if (decl?.id.type === 'Identifier' && decl.init) {
        return this.sourceOrigin(decl.init, depth + 1)
      }
    }

    return undefined
  }

  /**
   * Trace a frozen list through const aliases and destructuring.
   * @param node Candidate list expression.
   * @param depth Number of aliases already visited.
   * @returns Source construction and the expression capturing the list.
   */
  public toolList(
    node: ESTree.Node,
    depth = 0,
  ): { origin: ESTree.NewExpression; capture: ESTree.Node } | undefined {
    if (
      depth > ANALYSIS_MAX_DEPTH ||
      !PROFILES[this.settings.target].toolSourceEvents
    ) {
      return undefined
    }

    const value = unwrap(node)

    if (value.type === 'MemberExpression' && getKey(value) === 'tools') {
      const origin = this.sourceOrigin(value.object)

      if (origin) {
        return { origin, capture: value }
      }
    }

    if (value.type === 'Identifier') {
      const variable = getVariable(this.source, value)
      const def = variable?.defs[0]

      if (
        variable?.defs.length !== 1 ||
        !isConstDefinition(def) ||
        !def.node.init ||
        def.node.range[1] > value.range[0] ||
        getReferenceFacts(variable).reassigned
      ) {
        return undefined
      }

      const { id, init } = def.node

      if (id.type === 'Identifier') {
        return this.toolList(init, depth + 1)
      }

      if (
        id.type === 'ObjectPattern' &&
        id.properties.some(
          prop =>
            prop.type === 'Property' &&
            getKey(prop) === 'tools' &&
            prop.value === def.name,
        )
      ) {
        const origin = this.sourceOrigin(init)

        if (origin) {
          return { origin, capture: init }
        }
      }
    }

    return undefined
  }

  /**
   * Check for the discovery expression supported by the selected target.
   *
   * @param node Potential sequence of discovered tools.
   * @param depth Number of receiver aliases already followed.
   * @returns Whether the sequence comes from native discovery.
   */
  private isToolList(node: ESTree.Node, depth: number): boolean {
    if (PROFILES[this.settings.target].toolSourceEvents) {
      return !!this.toolList(node)
    }

    const list = resolveExpression(this.source, node)

    if (list.type !== 'AwaitExpression') {
      return false
    }

    const call = resolveExpression(this.source, list.argument)

    if (call.type !== 'CallExpression') {
      return false
    }

    const callee = unwrap(call.callee)

    return (
      callee.type === 'MemberExpression' &&
      getKey(callee) === 'getTools' &&
      this.getReceiver(callee.object, depth + 1) === 'document'
    )
  }

  /**
   * Follow a local receiver alias, destructured binding or iteration variable.
   *
   * @param expression Identifier at the use site.
   * @param depth Number of receiver aliases already followed.
   * @returns The resolved receiver, or undefined for an unsafe binding.
   */
  private getReceiverBinding(
    expression: NodeOfType<'Identifier'>,
    depth: number,
  ): Exclude<ApiCall['receiver'], 'wrapper'> | undefined {
    const profile = PROFILES[this.settings.target]

    if (
      profile.toolManager &&
      isGlobal(this.source, expression, 'toolManager')
    ) {
      return 'manager'
    }

    const declaration = getReceiverDeclaration(
      this.source,
      expression,
      this.supportsTool,
      this.allowedWrites,
      this.receiverSafety,
    )

    if (!declaration) {
      // A change callback can close over its source.
      return this.sourceOrigin(expression, depth) ? 'source' : undefined
    }

    const { id, init } = declaration

    if (id.type === 'Identifier' && init) {
      return this.getReceiver(init, depth + 1)
    }

    if (id.type === 'Identifier' && this.supportsTool) {
      const loop = declaration.parent.parent

      return loop?.type === 'ForOfStatement' &&
        loop.left === declaration.parent &&
        this.isToolList(loop.right, depth)
        ? 'tool'
        : undefined
    }

    if (
      this.supportsTool &&
      id.type === 'ArrayPattern' &&
      init &&
      id.elements.some(
        element =>
          element?.type === 'Identifier' && element.name === expression.name,
      ) &&
      this.isToolList(init, depth)
    ) {
      return 'tool'
    }

    if (
      profile.toolManager &&
      id.type === 'ObjectPattern' &&
      init &&
      (isGlobal(this.source, init, 'window') ||
        isGlobal(this.source, init, 'globalThis')) &&
      id.properties.some(
        property =>
          property.type === 'Property' &&
          getKey(property) === 'toolManager' &&
          property.value.type === 'Identifier' &&
          property.value.name === expression.name,
      )
    ) {
      return 'manager'
    }

    return undefined
  }

  /**
   * Resolve an expression to a native WebMCP receiver.
   *
   * @param node Expression to inspect for a direct receiver or a safe alias.
   * @param depth Number of receiver aliases already followed.
   * @returns The receiver kind, or undefined if unresolved.
   */
  public getReceiver(
    node: ESTree.Node,
    depth = 0,
  ): Exclude<ApiCall['receiver'], 'wrapper'> | undefined {
    if (depth > ANALYSIS_MAX_DEPTH) {
      return undefined
    }

    const expression = unwrap(node)
    const profile = PROFILES[this.settings.target]

    if (expression.type === 'Identifier') {
      return this.getReceiverBinding(expression, depth)
    }

    if (expression.type === 'NewExpression' && this.isToolSource(expression)) {
      return 'source'
    }

    if (profile.toolSourceEvents && expression.type === 'CallExpression') {
      const callee = unwrap(expression.callee)

      if (
        callee.type === 'MemberExpression' &&
        ['find', 'at', 'findLast'].includes(getKey(callee) ?? '') &&
        this.isToolList(callee.object, depth)
      ) {
        return 'tool'
      }
    }

    if (expression.type !== 'MemberExpression') {
      return undefined
    }

    const owner = unwrap(expression.object)
    const key = getKey(expression)

    if (
      profile.toolManager &&
      key === 'toolManager' &&
      (isGlobal(this.source, owner, 'window') ||
        isGlobal(this.source, owner, 'globalThis'))
    ) {
      return 'manager'
    }

    if (
      this.supportsTool &&
      key &&
      /^(?:0|[1-9]\d*)$/u.test(key) &&
      this.isToolList(owner, depth)
    ) {
      return 'tool'
    }

    if (key !== 'modelContext') {
      return undefined
    }

    for (const name of ['document', 'navigator'] as const) {
      if (isGlobal(this.source, owner, name)) {
        return name
      }

      if (
        owner.type === 'MemberExpression' &&
        getKey(owner) === name &&
        (isGlobal(this.source, owner.object, 'window') ||
          isGlobal(this.source, owner.object, 'globalThis'))
      ) {
        return name
      }
    }

    return undefined
  }

  /**
   * Resolve a native method reference and determine whether it retains its
   * receiver.
   *
   * @param node Callee expression to resolve.
   * @param depth Number of extracted references already followed.
   * @returns The method descriptor, or undefined if it cannot be resolved.
   */
  private getMethod(
    node: ESTree.Node,
    depth = 0,
  ): Pick<ApiCall, 'method' | 'receiver' | 'bound'> | undefined {
    if (depth > ANALYSIS_MAX_DEPTH) {
      return undefined
    }

    const expression = unwrap(node)

    if (expression.type === 'MemberExpression') {
      const receiver = this.getReceiver(expression.object)
      const method = getKey(expression)

      return receiver && method ? { receiver, method, bound: true } : undefined
    }

    if (expression.type === 'SequenceExpression') {
      const last = expression.expressions.at(-1)
      const method = last ? this.getMethod(last, depth + 1) : undefined

      return method ? { ...method, bound: false } : undefined
    }

    if (expression.type !== 'Identifier') {
      return undefined
    }

    const initializer = getConstInitializer(this.source, expression, 'method')

    if (initializer) {
      const method = this.getMethod(initializer, depth + 1)

      return method ? { ...method, bound: false } : undefined
    }

    const variable = getVariable(this.source, expression)

    if (variable?.defs.length !== 1 || getReferenceFacts(variable).reassigned) {
      return undefined
    }

    const [definition] = variable.defs

    if (
      !isConstDefinition(definition) ||
      !definition.node.init ||
      definition.node.id.type !== 'ObjectPattern' ||
      definition.node.range[1] > node.range[0]
    ) {
      return undefined
    }

    const receiver = this.getReceiver(definition.node.init)

    if (!receiver) {
      return undefined
    }

    for (const property of definition.node.id.properties) {
      if (
        property.type === 'Property' &&
        property.value.type === 'Identifier' &&
        property.value.name === expression.name
      ) {
        const method = getKey(property)

        return method ? { receiver, method, bound: false } : undefined
      }
    }

    return undefined
  }

  /**
   * Match a callee’s named import binding against configured wrappers.
   *
   * @param node Call expression to inspect.
   * @returns The configured tool argument index, or undefined if no wrapper
   *   matches.
   */
  private getWrapper(node: ESTree.CallExpression): number | undefined {
    const callee = unwrap(node.callee)

    if (callee.type !== 'Identifier') {
      return undefined
    }

    const binding = getImportBinding(this.source, callee)

    if (
      !binding ||
      binding.typeOnly ||
      binding.specifier.type !== 'ImportSpecifier'
    ) {
      return undefined
    }

    return this.settings.wrappers.find(
      wrapper =>
        wrapper.module === binding.source &&
        wrapper.imported === binding.importedName,
    )?.toolArgument
  }

  /**
   * Collect static call facts for a native method or configured wrapper.
   *
   * @param node Call expression to identify.
   * @returns The cached or newly collected facts, or undefined for unrecognized
   *   calls.
   */
  public identify(node: ApiCall['node']): ApiCall | undefined {
    const cached = this.calls.get(node)

    if (cached !== undefined) {
      return cached ?? undefined
    }

    const method =
      node.type === 'CallExpression'
        ? this.getMethod(node.callee)
        : this.isToolSource(node)
          ? { method: 'ToolSource', receiver: 'source' as const, bound: true }
          : undefined
    const wrapperIndex =
      !method && node.type === 'CallExpression'
        ? this.getWrapper(node)
        : undefined

    if (!method && wrapperIndex === undefined) {
      this.calls.set(node, null)

      return undefined
    }

    const descriptor = method ?? {
      method: 'definition',
      receiver: 'wrapper' as const,
      bound: true,
    }
    // Spreads shift all subsequent positional arguments.
    const argument = (index: number) =>
      node.arguments
        .slice(0, index + 1)
        .some(entry => entry.type === 'SpreadElement')
        ? undefined
        : node.arguments[index]
    const toolIndex =
      wrapperIndex ??
      (descriptor.method === 'registerTool' ||
      descriptor.method === 'executeTool'
        ? 0
        : -1)
    const toolNode = toolIndex >= 0 ? argument(toolIndex) : undefined
    const profile = PROFILES[this.settings.target]
    const inline =
      descriptor.method === 'registerTool' &&
      profile.toolManager?.inlineRegistrationOptions
    const optionIndex = inline ? 0 : API_OPTION_INDICES[descriptor.method]
    const tool = readObject(this.source, toolNode)
    const metadata = profile.toolManager
      ? readObject(
          this.source,
          tool?.properties.get('naturalLanguageProperties')?.value,
        )
      : tool
    const result: ApiCall = {
      ...descriptor,
      node,
      toolNode,
      inputNode:
        descriptor.method === 'execute'
          ? argument(0)
          : descriptor.method === 'executeTool'
            ? argument(1)
            : undefined,
      expectedReceiver:
        node.type === 'NewExpression'
          ? 'source'
          : getMethodReceiver(
              this.settings.target,
              descriptor.method,
              descriptor.receiver,
            ),
      tool,
      metadata,
      optionIndex,
      options: inline
        ? tool
        : optionIndex !== undefined
          ? readObject(this.source, argument(optionIndex))
          : undefined,
    }

    this.calls.set(node, result)

    return result
  }
}

/**
 * Analyzer cache partitioned by source file and serialized WebMCP settings.
 */
const ANALYZERS = new WeakMap<SourceCode, Map<string, ApiAnalyzer>>()

/**
 * Reuse an analyzer across rules applied to the same source and settings.
 *
 * @param source Source code and scope information for the file.
 * @param settings Raw WebMCP settings for the current rule.
 * @param mode Keep member-aware analysis separate from existing call rules.
 * @returns The analyzer for the resolved configuration.
 * @throws {Error} If the WebMCP settings are invalid.
 */
export function getAnalyzer(
  source: SourceCode,
  settings: unknown,
  mode: 'calls' | 'members' = 'calls',
): ApiAnalyzer {
  const resolved = resolveSettings(settings)
  const key = JSON.stringify([mode, resolved])
  let analyzers = ANALYZERS.get(source)

  if (!analyzers) {
    analyzers = new Map()
    ANALYZERS.set(source, analyzers)
  }

  let analyzer = analyzers.get(key)

  if (!analyzer) {
    analyzer = new ApiAnalyzer(source, resolved, mode)
    analyzers.set(key, analyzer)
  }

  return analyzer
}

/**
 * Check whether a call supplies a WebMCP tool definition.
 *
 * @param call Static facts about the candidate call.
 * @returns Whether the call directly registers a tool or invokes a trusted
 *   wrapper.
 */
export function isDefinition(call: ApiCall): boolean {
  return (
    (isCurrentCall(call) && call.method === 'registerTool') ||
    call.receiver === 'wrapper'
  )
}

/**
 * Read the value node of a statically known tool definition property.
 *
 * @param call Static facts about the candidate call.
 * @param name Tool definition property to look up.
 * @returns The value node when the call supplies a definition with a known
 *   property, or undefined otherwise.
 */
export function getDefinitionProperty(
  call: ApiCall,
  name: string,
): ESTree.Node | undefined {
  const fields =
    name === 'name' || name === 'execute' ? call.tool : call.metadata

  return isDefinition(call) ? fields?.properties.get(name)?.value : undefined
}

/**
 * Check whether a call retains the receiver required by the target.
 *
 * @param call Static facts about the candidate call.
 * @returns Whether the native method is supported on this receiver.
 */
export function isCurrentCall(call: ApiCall): boolean {
  return call.bound && call.receiver === call.expectedReceiver
}

/**
 * Check for a recognized native method, including historical entry points.
 *
 * @param call Static facts about the candidate call.
 * @returns Whether the method can be checked for migration or binding errors.
 */
export function isNativeMethod(call: ApiCall): boolean {
  if (call.receiver === 'tool') {
    return call.method === 'execute'
  }

  return (
    call.expectedReceiver !== undefined ||
    call.method === 'getTools' ||
    call.method === 'executeTool' ||
    LEGACY_METHODS.includes(call.method)
  )
}

/**
 * Check whether a native call definitely omits its cancellation signal.
 *
 * @param call Registration or execution call with analyzed options.
 * @param analyzer Analyzer for resolving explicit undefined values.
 * @returns Whether options are absent, empty or have an undefined signal.
 */
export function isSignalMissing(call: ApiCall, analyzer: ApiAnalyzer): boolean {
  const index = call.optionIndex

  if (
    index === undefined ||
    call.node.arguments
      .slice(0, index + 1)
      .some(node => node.type === 'SpreadElement')
  ) {
    return false
  }

  const options = call.node.arguments[index]

  if (!options) {
    return true
  }

  const signal = getField(call.options, 'signal')

  if (signal.kind === 'missing') {
    return true
  }

  if (signal.kind === 'known') {
    const value = readValue(analyzer.source, signal.node)

    return value.kind === 'known' && value.value === undefined
  }

  // Web IDL converts null and undefined to empty dictionaries.
  const value = readValue(analyzer.source, options)

  return (
    value.kind === 'known' &&
    (value.value === null || value.value === undefined)
  )
}
