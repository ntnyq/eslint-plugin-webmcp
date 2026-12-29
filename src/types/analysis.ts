import type { ESTree } from '@oxlint/plugins'
import type { NodeOfType } from 'oxlint-plugin-kit'

/**
 * Static facts about a recognized WebMCP or configured wrapper call.
 */
export interface ApiCall {
  /**
   * Original call site used for diagnostics.
   */
  node: ESTree.CallExpression | ESTree.NewExpression

  /**
   * Native method name or the definition marker for a wrapper.
   */
  method: string

  /**
   * Resolved receiver or the wrapper marker.
   */
  receiver: 'document' | 'navigator' | 'manager' | 'source' | 'tool' | 'wrapper'

  /**
   * Required receiver for this method in the selected target, if supported.
   */
  expectedReceiver: 'document' | 'manager' | 'source' | 'tool' | undefined

  /**
   * Natural language fields, read from the definition itself on older targets.
   */
  metadata: ObjectFacts | undefined

  /**
   * Whether the call retains its receiver or invokes a wrapper directly.
   */
  bound: boolean

  /**
   * Known tool dictionary fields, if its argument can be analyzed.
   */
  tool: ObjectFacts | undefined

  /**
   * Tool argument expression at its known position, when provided.
   */
  toolNode: ESTree.Node | undefined

  /**
   * Execution input at its method-specific position, if statically located.
   */
  inputNode: ESTree.Node | undefined

  /**
   * Argument containing the options, including inline registration fields.
   */
  optionIndex: number | undefined

  /**
   * Known fields of the argument containing API options.
   */
  options: ObjectFacts | undefined
}

/**
 * A primitive, array or dictionary value that can be reconstructed statically.
 */
export type StaticValue =
  | string
  | number
  | boolean
  | bigint
  | null
  | undefined
  | StaticValue[]
  | { [key: string]: StaticValue }
/**
 * Result of static value analysis, which can represent a known undefined value.
 */
export type ValueFact =
  | { kind: 'known'; value: StaticValue }
  | { kind: 'unknown' }
/**
 * Known, absent or indeterminate status of a dictionary field.
 */
export type FieldFact =
  | { kind: 'known'; node: ESTree.Node }
  | { kind: 'missing' }
  | { kind: 'unknown' }
/**
 * The statically readable fields and completeness of an object expression.
 */
export interface ObjectFacts {
  /**
   * Resolved object literal from which the fields were read.
   */
  node: ESTree.ObjectExpression

  /**
   * Known final property definitions keyed by their static names.
   */
  properties: Map<string, NodeOfType<'Property'>>

  /**
   * Whether missing entries can be proven absent from the dictionary.
   */
  complete: boolean
}

/**
 * Shared node allowance for a recursive static analysis traversal.
 */
export interface AnalysisBudget {
  /**
   * Number of nodes still available to visit.
   */
  remaining: number
}
