import {
  createApiRule,
  getDefinitionProperty,
  readString,
  visitSchemas,
} from '../utils'

/**
 * Measure tool and schema titles in Unicode code points.
 */
export const maxTitleLength = createApiRule<
  [{ tool?: number; schema?: number }],
  'long'
>({
  name: 'max-title-length',
  type: 'suggestion',
  description: 'Limit tool and schema titles in Unicode code points.',
  defaultOptions: [{ tool: 128, schema: 128 }],
  schema: [
    {
      type: 'object',
      properties: {
        tool: { type: 'integer', minimum: 1 },
        schema: { type: 'integer', minimum: 1 },
      },
      additionalProperties: false,
    },
  ],
  messages: {
    long: 'This title has {{length}} code points. The limit is {{limit}}.',
  },
  check(call, analyzer, context, [options]) {
    const check = (node: Parameters<typeof readString>[1], limit: number) => {
      const title = readString(analyzer.source, node)

      if (node && title !== undefined && [...title].length > limit) {
        context.report({
          node,
          messageId: 'long',
          data: { length: [...title].length, limit },
        })
      }
    }

    check(getDefinitionProperty(call, 'title'), options.tool ?? 128)
    visitSchemas(call, analyzer, {
      schema(object) {
        check(object.properties.get('title')?.value, options.schema ?? 128)
      },
    })
  },
})
