import { createApiRule, visitSchemas } from '../utils'

/**
 * Measure schema property names, required entries and definition keys.
 */
export const maxSchemaIdentifierLength = createApiRule({
  name: 'max-schema-identifier-length',
  type: 'suggestion',
  description: 'Limit schema identifiers in Unicode code points.',
  defaultOptions: [{ max: 128 }],
  schema: [
    {
      type: 'object',
      properties: { max: { type: 'integer', minimum: 1 } },
      additionalProperties: false,
    },
  ],
  messages: {
    long: 'This schema identifier has {{length}} code points. The limit is {{max}}.',
  },
  check(call, analyzer, context, [{ max }]) {
    visitSchemas(call, analyzer, {
      identifier(name, node) {
        const length = [...name].length

        if (length > max) {
          context.report({ node, messageId: 'long', data: { length, max } })
        }
      },
    })
  },
})
