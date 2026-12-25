import { PROFILES } from '../constants'
import {
  createApiRule,
  getDefinitionProperty,
  readObject,
  readValue,
} from '../utils'

/**
 * Check that known annotations use the target’s names and values.
 */
export const validAnnotations = createApiRule({
  name: 'valid-annotations',
  description: 'Use supported annotation names and values.',
  type: 'suggestion',
  strict: 'warn',
  defaultOptions: [],
  messages: {
    unknown:
      'Annotation "{{name}}" is not declared by {{target}} and may be ignored.',
    enum: 'Use one of {{values}} for "{{name}}".',
    boolean:
      'Write an explicit boolean for "{{name}}"; Web IDL coerces other values by truthiness.',
    dictionary: 'Use an annotations dictionary.',
  },
  check(call, analyzer, context) {
    const node = getDefinitionProperty(call, 'annotations')

    if (!node) {
      return
    }

    const fact = readValue(analyzer.source, node)

    if (
      fact.kind === 'known' &&
      fact.value !== null &&
      fact.value !== undefined &&
      typeof fact.value !== 'object'
    ) {
      context.report({ node, messageId: 'dictionary' })

      return
    }

    const profile = PROFILES[analyzer.settings.target]

    for (const [name, property] of readObject(analyzer.source, node)
      ?.properties ?? []) {
      if (profile.annotations.includes(name)) {
        const value = readValue(analyzer.source, property.value)

        if (value.kind !== 'known' || value.value === undefined) {
          continue
        }

        const values = profile.annotationValues?.[name]

        if (values) {
          if (
            (value.value === null || typeof value.value !== 'object') &&
            !values.includes(String(value.value))
          ) {
            context.report({
              node: property.value,
              messageId: 'enum',
              data: { name, values: values.join(', ') },
            })
          }
        } else if (typeof value.value !== 'boolean') {
          context.report({
            node: property.value,
            messageId: 'boolean',
            data: { name },
          })
        }
      } else {
        context.report({
          node: property.key,
          messageId: 'unknown',
          data: { name, target: analyzer.settings.target },
        })
      }
    }
  },
})
