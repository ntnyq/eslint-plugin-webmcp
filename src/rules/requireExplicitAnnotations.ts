import {
  ANNOTATIONS,
  ANNOTATION_VALUES,
  DEFAULT_EXPLICIT_ANNOTATION_FIELDS,
  PROFILES,
} from '../constants'
import {
  createApiRule,
  getField,
  isDefinition,
  readObject,
  readValue,
} from '../utils'

/**
 * Check that configured annotation fields supported by the target are present.
 */
export const requireExplicitAnnotations = createApiRule<
  [{ fields?: string[]; allowUnknown?: boolean }],
  'missing' | 'unknown'
>({
  name: 'require-explicit-annotations',
  description: 'Require explicit evaluation of configured tool hints.',
  type: 'suggestion',
  defaultOptions: [
    {
      allowUnknown: true,
    },
  ],
  schema: [
    {
      type: 'object',
      properties: {
        allowUnknown: { type: 'boolean' },
        fields: {
          type: 'array',
          items: {
            type: 'string',
            enum: [...ANNOTATIONS, ...Object.keys(ANNOTATION_VALUES)],
          },
          minItems: 1,
          uniqueItems: true,
        },
      },
      additionalProperties: false,
    },
  ],
  messages: {
    unknown: 'Choose a specific value for "{{name}}" instead of "unknown".',
    missing: 'Explicitly evaluate the "{{name}}" annotation for this tool.',
  },
  check(call, analyzer, context, [options]) {
    if (!isDefinition(call) || !call.toolNode) {
      return
    }

    const field = getField(call.metadata, 'annotations')
    const object =
      field.kind === 'known'
        ? readObject(analyzer.source, field.node)
        : undefined
    const value =
      field.kind === 'known'
        ? readValue(analyzer.source, field.node)
        : undefined
    const profile = PROFILES[analyzer.settings.target]
    const fields = (
      options.fields ?? [
        ...DEFAULT_EXPLICIT_ANNOTATION_FIELDS,
        ...Object.keys(ANNOTATION_VALUES),
      ]
    ).filter(name => profile.annotations.includes(name))

    for (const name of fields) {
      const annotation = getField(object, name)
      const hint =
        annotation.kind === 'known'
          ? readValue(analyzer.source, annotation.node)
          : undefined

      if (
        options.allowUnknown === false &&
        profile.annotationValues?.[name] &&
        annotation.kind === 'known' &&
        hint?.kind === 'known' &&
        hint.value === 'unknown'
      ) {
        context.report({
          node: annotation.node,
          messageId: 'unknown',
          data: { name },
        })
      }

      if (
        field.kind === 'missing' ||
        (value?.kind === 'known' &&
          (value.value === null || value.value === undefined)) ||
        annotation.kind === 'missing' ||
        (hint?.kind === 'known' && hint.value === undefined)
      ) {
        context.report({
          node: field.kind === 'known' ? field.node : call.toolNode,
          messageId: 'missing',
          data: { name },
        })
      }
    }
  },
})
