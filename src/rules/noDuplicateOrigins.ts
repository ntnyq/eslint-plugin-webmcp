import {
  createApiRule,
  getOriginEntries,
  getOrigins,
  parseOrigin,
  readString,
} from '../utils'

/**
 * Compare normalized URL origins within each access list.
 */
export const noDuplicateOrigins = createApiRule({
  name: 'no-duplicate-origins',
  description: 'Avoid duplicate origins in a single list.',
  type: 'suggestion',
  strict: 'warn',
  defaultOptions: [],
  messages: {
    duplicate: 'The origin "{{origin}}" already appears in {{name}}.',
  },
  check(call, analyzer, context) {
    for (const [name, node] of getOrigins(call, analyzer)) {
      const seen = new Set<string>()

      for (const entry of getOriginEntries(analyzer, node)) {
        if (!entry) {
          continue
        }

        const value = readString(analyzer.source, entry)
        const origin =
          value === undefined ? undefined : parseOrigin(value)?.origin

        if (!origin || origin === 'null') {
          continue
        }

        if (seen.has(origin)) {
          context.report({
            node: entry,
            messageId: 'duplicate',
            data: { origin, name },
          })
        }

        seen.add(origin)
      }
    }
  },
})
