import { PROFILES } from '../constants'
import { createApiRule, isDefinition, stringListOption } from '../utils'

/**
 * Report definition fields absent from the chosen target and allowProperties
 * list.
 */
export const noUnknownToolProperties = createApiRule({
  name: 'no-unknown-tool-properties',
  description: 'Catch unrecognized tool definition properties.',
  type: 'suggestion',
  strict: 'warn',
  defaultOptions: [{ allowProperties: [] as string[] }],
  schema: stringListOption('allowProperties'),
  messages: {
    misplaced: 'Move "{{name}}" into naturalLanguageProperties for {{target}}.',
    unknown:
      'Tool property "{{name}}" is not declared by {{target}} and may be ignored.',
  },
  check(call, analyzer, context, [options]) {
    if (!isDefinition(call)) {
      return
    }

    const { target } = analyzer.settings
    const profile = PROFILES[target]
    const nested = profile.toolManager?.metadataProperties

    for (const [name, property] of call.tool?.properties ?? []) {
      if (
        !profile.toolProperties.includes(name) &&
        !options.allowProperties.includes(name)
      ) {
        context.report({
          node: property.key,
          messageId: nested?.includes(name) ? 'misplaced' : 'unknown',
          data: { name, target },
        })
      }
    }

    if (!nested) {
      return
    }

    for (const [name, property] of call.metadata?.properties ?? []) {
      if (!nested.includes(name) && !options.allowProperties.includes(name)) {
        context.report({
          node: property.key,
          messageId: 'unknown',
          data: { name, target },
        })
      }
    }
  },
})
