import type { TSESTree } from '@typescript-eslint/utils'
import { PROFILES } from '../constants'
import type { ObjectFacts } from '../types'
import {
  createApiRule,
  getField,
  isDefinition,
  readValue,
  resolveExpression,
} from '../utils'

/**
 * Check required fields in tool definitions and supplied metadata dictionaries.
 */
export const requireToolProperties = createApiRule({
  name: 'require-tool-properties',
  description: 'Require the mandatory tool definition fields.',
  recommended: 'error',
  defaultOptions: [],
  messages: {
    missing: 'Tool definition is missing required property "{{property}}".',
    invalid: 'A tool definition must be a dictionary with {{fields}}.',
    invalidMetadata:
      'naturalLanguageProperties must be a dictionary with description, inputSchema and outputSchema.',
  },
  check(call, analyzer, context) {
    if (!isDefinition(call) || !call.toolNode) {
      return
    }

    const nested = PROFILES[analyzer.settings.target].toolManager

    /**
     * Check known omissions without treating unknown properties as absent.
     *
     * @param node Dictionary expression to report omissions on.
     * @param object Known dictionary entries.
     * @param required Member names required at this level.
     * @param prefix Path to the nested dictionary.
     * @returns Reports missing or undefined members through the rule context.
     */
    function checkFields(
      node: TSESTree.Node,
      object: ObjectFacts | undefined,
      required: string[],
      prefix = '',
    ) {
      const isArray =
        resolveExpression(analyzer.source, node).type === 'ArrayExpression'

      for (const property of required) {
        const field = getField(object, property)
        const value =
          field.kind === 'known'
            ? readValue(analyzer.source, field.node)
            : undefined

        if (
          isArray ||
          field.kind === 'missing' ||
          (value?.kind === 'known' && value.value === undefined)
        ) {
          context.report({
            node: field.kind === 'known' ? field.node : node,
            messageId: 'missing',
            data: { property: prefix + property },
          })
        }
      }
    }

    const fact = readValue(analyzer.source, call.toolNode)

    if (
      fact.kind === 'known' &&
      (fact.value === null || typeof fact.value !== 'object')
    ) {
      context.report({
        node: call.toolNode,
        messageId: 'invalid',
        data: {
          fields: nested ? 'name and execute' : 'name, description and execute',
        },
      })

      return
    }

    checkFields(
      call.toolNode,
      call.tool,
      nested ? ['name', 'execute'] : ['name', 'description', 'execute'],
    )

    const metadata = call.tool?.properties.get(
      'naturalLanguageProperties',
    )?.value

    if (!nested || !metadata) {
      return
    }

    const value = readValue(analyzer.source, metadata)

    if (
      value.kind === 'known' &&
      (value.value === null || typeof value.value !== 'object')
    ) {
      if (value.value !== undefined) {
        context.report({ node: metadata, messageId: 'invalidMetadata' })
      }

      return
    }

    checkFields(
      metadata,
      call.metadata,
      ['description', 'inputSchema', 'outputSchema'],
      'naturalLanguageProperties.',
    )
  },
})
