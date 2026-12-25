import type { TSESLint, TSESTree } from '@typescript-eslint/utils'
import { Ajv2020 } from 'ajv/dist/2020.js'
import { ANALYSIS_MAX_DEPTH, ANALYSIS_MAX_NODES, PROFILES } from '../constants'
import type {
  AnalysisBudget,
  ApiCall,
  ObjectFacts,
  SchemaOptions,
} from '../types'
import { getDefinitionProperty } from './analysis/api'
import type { ApiAnalyzer } from './analysis/api'
import { readJsonObject } from './analysis/json'
import {
  getField,
  isDefinitelyNonCallable,
  readObject,
  readString,
  resolveExpression,
} from './analysis/static'
import { createApiRule } from './createRule'

/**
 * Lazily initialized and shared JSON Schema 2020-12 meta-schema validator.
 */
let validator: Ajv2020 | null = null

/**
 * Create or reuse the validator for serialized schemas.
 *
 * @returns The shared Ajv instance configured for schema validation.
 */
function getValidator(): Ajv2020 {
  validator ??= new Ajv2020({
    strict: false,
    allErrors: false,
    validateFormats: false,
  })

  return validator
}

/**
 * Read a schema object whose fields are safe to traverse.
 *
 * @param source ESLint source that supplies scope information.
 * @param node Candidate schema expression.
 * @returns Known object facts when a callable toJSON cannot replace the object.
 */
function readSchemaObject(
  source: TSESLint.SourceCode,
  node: TSESTree.Node,
): ObjectFacts | undefined {
  const object = readObject(source, node)
  const serializer = getField(object, 'toJSON')

  // Unknown spreads can supply a serializer that replaces this entire branch.
  if (
    serializer.kind === 'missing' ||
    (serializer.kind === 'known' &&
      isDefinitelyNonCallable(source, serializer.node))
  ) {
    return object
  }

  return undefined
}

/**
 * Observers for known schema nodes and identifier occurrences.
 */
interface SchemaVisitor {
  /**
   * Traverse legacy definitions dictionaries for metadata length checks.
   */
  includeDefinitions?: boolean
  /**
   * Inspect one schema with its property name when applicable.
   */
  schema?: (object: ObjectFacts, parameter?: string) => void
  /**
   * Inspect an identifier and the node spelling it.
   */
  identifier?: (name: string, node: TSESTree.Node) => void
}

/**
 * Visit recognized input parameters using the historical keyword set.
 * @param source File scope information.
 * @param node Root input schema.
 * @param visit Callback for a known parameter.
 * @returns No value. Invokes the callback for each parameter.
 */
export function visitParameters(
  source: TSESLint.SourceCode,
  node: TSESTree.Node,
  visit: (name: string, schema: TSESTree.Node) => void,
): void {
  walkSchema(source, node, {
    schema(object, name) {
      if (name !== undefined) {
        visit(name, object.node)
      }
    },
  })
}

/**
 * Traverse the input and supported output schemas on a definition.
 * @param call Registration or wrapper invocation.
 * @param analyzer Current analysis and target.
 * @param visit Observers for metadata fields.
 * @returns No value. Invokes observers on supported branches.
 */
export function visitSchemas(
  call: ApiCall,
  analyzer: ApiAnalyzer,
  visit: SchemaVisitor,
): void {
  const profile = PROFILES[analyzer.settings.target]

  for (const key of ['inputSchema', 'outputSchema']) {
    if (
      !(
        profile.toolManager?.metadataProperties ?? profile.toolProperties
      ).includes(key)
    ) {
      continue
    }

    const node = getDefinitionProperty(call, key)

    if (node) {
      walkSchema(analyzer.source, node, { ...visit, includeDefinitions: true })
    }
  }
}

/**
 * Traverse local subschemas without following references or example data.
 *
 * @param source ESLint source that supplies scope information.
 * @param node Schema expression at the current traversal depth.
 * @param visit Observers for schema nodes and identifiers.
 * @param parameter Name of the current property schema.
 * @param depth Current recursion depth.
 * @param budget Shared allowance for visiting schema nodes.
 * @returns No value. The visitor receives each known parameter definition.
 */
function walkSchema(
  source: TSESLint.SourceCode,
  node: TSESTree.Node,
  visit: SchemaVisitor,
  parameter?: string,
  depth = 0,
  budget?: AnalysisBudget,
): void {
  const remaining = budget ?? { remaining: ANALYSIS_MAX_NODES }

  if (depth > ANALYSIS_MAX_DEPTH || remaining.remaining-- <= 0) {
    return
  }

  const object = readSchemaObject(source, node)

  if (!object) {
    return
  }

  visit.schema?.(object, parameter)

  for (const [key, property] of object.properties) {
    if (
      [
        'properties',
        '$defs',
        ...(visit.includeDefinitions ? ['definitions'] : []),
        'patternProperties',
        'dependentSchemas',
      ].includes(key)
    ) {
      for (const [name, child] of readSchemaObject(source, property.value)
        ?.properties ?? []) {
        if (['properties', 'definitions', '$defs'].includes(key)) {
          visit.identifier?.(name, child.key)
        }

        walkSchema(
          source,
          child.value,
          visit,
          key === 'properties' ? name : undefined,
          depth + 1,
          remaining,
        )
      }
    } else if (
      [
        'items',
        'additionalProperties',
        'contains',
        'not',
        'if',
        'then',
        'else',
        'propertyNames',
        'unevaluatedProperties',
        'unevaluatedItems',
      ].includes(key)
    ) {
      walkSchema(source, property.value, visit, undefined, depth + 1, remaining)
    } else if (key === 'required' && visit.identifier) {
      const array = resolveExpression(source, property.value)

      if (array.type === 'ArrayExpression') {
        for (const entry of array.elements) {
          if (!entry || entry.type === 'SpreadElement') {
            continue
          }

          const name = readString(source, entry)

          if (name !== undefined) {
            visit.identifier(name, entry)
          }
        }
      }
    } else if (['allOf', 'anyOf', 'oneOf', 'prefixItems'].includes(key)) {
      const array = resolveExpression(source, property.value)
      const elements = array.type === 'ArrayExpression' ? array.elements : []

      for (const child of elements) {
        if (child && child.type !== 'SpreadElement') {
          walkSchema(source, child, visit, undefined, depth + 1, remaining)
        }
      }
    }
  }
}

/**
 * Share the serialization and meta-schema contract across optional schema
 * fields.
 *
 * @param property Optional tool schema field to validate.
 * @returns A target-aware schema validation rule.
 */
export function createSchemaRule(property: 'inputSchema' | 'outputSchema') {
  return createApiRule<
    SchemaOptions,
    'object' | 'serialization' | 'serializedObject' | 'schema'
  >({
    name:
      property === 'inputSchema' ? 'valid-input-schema' : 'valid-output-schema',
    description:
      'Check platform schema boundaries and optionally JSON Schema 2020-12 syntax.',
    recommended: 'error',
    defaultOptions: [{ mode: 'platform' }],
    schema: [
      {
        oneOf: [
          {
            type: 'object',
            properties: { mode: { type: 'string', enum: ['platform'] } },
            required: ['mode'],
            additionalProperties: false,
          },
          {
            type: 'object',
            properties: {
              mode: { type: 'string', enum: ['json-schema'] },
              dialect: { type: 'string', enum: ['2020-12'] },
            },
            required: ['mode', 'dialect'],
            additionalProperties: false,
          },
        ],
      },
    ],
    messages: {
      object: `${property} must be an object when provided.`,
      serialization: `${property} contains a BigInt and cannot be JSON serialized.`,
      serializedObject: `${property} must serialize to a JSON object or array. Check the return value of toJSON().`,
      schema: 'Invalid JSON Schema 2020-12: {{reason}}.',
    },
    check(call, analyzer, context, [options]) {
      const profile = PROFILES[analyzer.settings.target]

      if (
        !(
          profile.toolManager?.metadataProperties ?? profile.toolProperties
        ).includes(property)
      ) {
        return
      }

      const node = getDefinitionProperty(call, property)

      if (!node) {
        return
      }

      const fact = readJsonObject(analyzer.source, node, profile, 'schema')

      if (fact.kind === 'invalid') {
        context.report({ node, messageId: fact.messageId })

        return
      }

      if (
        options.mode !== 'json-schema' ||
        fact.kind !== 'known' ||
        fact.value === undefined
      ) {
        return
      }

      // Validation applies to the JSON representation actually sent to the platform.
      // oxlint-disable-next-line unicorn/prefer-structured-clone -- Validate JSON wire semantics, including omitted undefined fields.
      const schema: unknown = JSON.parse(JSON.stringify(fact.value))

      if (typeof schema !== 'object' || schema === null) {
        return
      }

      if ('$schema' in schema) {
        if (typeof schema.$schema !== 'string') {
          context.report({
            node,
            messageId: 'schema',
            data: { reason: '$schema must be a string' },
          })

          return
        }

        if (
          schema.$schema !== 'https://json-schema.org/draft/2020-12/schema' &&
          schema.$schema !== 'https://json-schema.org/draft/2020-12/schema#'
        ) {
          return
        }
      }

      const ajv = getValidator()

      if (!ajv.validateSchema(schema)) {
        context.report({
          node,
          messageId: 'schema',
          data: { reason: ajv.errorsText(ajv.errors) },
        })
      }
    },
  })
}
