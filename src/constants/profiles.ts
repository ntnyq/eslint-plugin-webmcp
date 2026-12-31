import type { WebMcpProfile, WebMcpSnapshot, WebMcpTarget } from '../types'
import { REGISTRATION_ORIGINS } from './api'

/**
 * Snapshots selected by the aliases in this release.
 */
export const TARGET_ALIASES = {
  latest: 'draft-2026-12-29',
  'chrome-latest': 'chrome-2026-12-24',
} as const satisfies Record<
  Exclude<WebMcpTarget, WebMcpSnapshot>,
  WebMcpSnapshot
>

/**
 * Alias selected when no target is configured.
 */
export const DEFAULT_TARGET = 'latest'

/**
 * Properties accepted in the original tool definition dictionary.
 */
const TOOL_PROPERTIES = [
  'name',
  'title',
  'description',
  'inputSchema',
  'execute',
  'annotations',
]

/**
 * Tool annotation names supported by the September snapshots.
 */
const LEGACY_ANNOTATIONS = [
  'readOnlyHint',
  'untrustedContentHint',
  'consequentialHint',
]

/**
 * Tool annotation names supported by the boolean hint snapshots from October onward.
 */
export const ANNOTATIONS = [...LEGACY_ANNOTATIONS, 'debugging']

/**
 * Read-only attributes shared by all native Tool snapshots.
 */
const TOOL_ATTRIBUTES = [
  'name',
  'title',
  'description',
  'origin',
  'inputSchema',
  'outputSchema',
  'annotations',
]

/**
 * Capabilities of the first snapshot that accepts native Tool handles.
 */
const NATIVE_TOOL_PROFILE: WebMcpProfile = {
  executeInput: 'optional-object',
  executeToolArgument: 'native-tool',
  readonlyToolProperties: [...TOOL_ATTRIBUTES, 'window'],
  toolProperties: [...TOOL_PROPERTIES, 'outputSchema'],
  annotations: ANNOTATIONS,
  events: ['toolchange', 'toolactivated', 'toolcancel'],
}

/**
 * Native Tool capabilities with waitForToolsUntil support.
 */
const TOOL_READINESS_PROFILE: WebMcpProfile = {
  ...NATIVE_TOOL_PROFILE,
  readonlyToolProperties: [...TOOL_ATTRIBUTES, 'source'],
  supportsWaitForToolsUntil: true,
}

/**
 * December snapshots validate the JSON representation of schemas and inputs.
 */
const JSON_OBJECT_PROFILE: WebMcpProfile = {
  ...TOOL_READINESS_PROFILE,
  requiresJsonObject: true,
}

/**
 * Registration and execution after the ToolManager split.
 */
const TOOL_MANAGER_PROFILE = {
  ...JSON_OBJECT_PROFILE,
  executeToolArgument: 'receiver',
  toolProperties: ['name', 'naturalLanguageProperties', 'execute'],
  events: ['toolchange'],
  toolManager: {
    events: ['toolactivated', 'toolcancel'],
    metadataProperties: [
      'title',
      'description',
      'inputSchema',
      'outputSchema',
      'annotations',
    ],
  },
} satisfies WebMcpProfile

/**
 * Web IDL enum values for the December 24 annotation dictionary.
 */
export const ANNOTATION_VALUES = {
  effectHint: ['unknown', 'none', 'modifies', 'consequential'],
  outputTrustHint: ['unknown', 'trusted', 'untrusted'],
  audienceHint: ['unknown', 'user', 'developer'],
} as const

/**
 * Shared discovery, execution and annotation behavior for ToolSource targets.
 */
const TOOL_SOURCE_PROFILE = {
  ...TOOL_MANAGER_PROFILE,
  events: [],
  toolManager: { ...TOOL_MANAGER_PROFILE.toolManager, events: [] },
  toolSourceEvents: ['change'],
  supportsStructuredClone: true,
  annotations: Object.keys(ANNOTATION_VALUES),
  annotationValues: ANNOTATION_VALUES,
} satisfies WebMcpProfile

/**
 * ToolSource targets that read registration options from ToolManagerTool.
 */
const INLINE_REGISTRATION_PROFILE = {
  ...TOOL_SOURCE_PROFILE,
  toolManager: {
    ...TOOL_SOURCE_PROFILE.toolManager,
    inlineRegistrationOptions: true,
  },
  toolProperties: [
    ...TOOL_SOURCE_PROFILE.toolProperties,
    ...REGISTRATION_ORIGINS,
    'signal',
  ],
} satisfies WebMcpProfile

/**
 * Capabilities of each supported upstream API snapshot.
 */
export const PROFILES: Readonly<Record<WebMcpSnapshot, WebMcpProfile>> = {
  'draft-2026-09-04': {
    executeInput: 'optional-object',
    executeToolArgument: 'registered-tool',
    toolProperties: TOOL_PROPERTIES,
    annotations: LEGACY_ANNOTATIONS,
    events: ['toolchange'],
  },
  'chrome-2026-09-01': {
    executeInput: 'required-json-text',
    executeToolArgument: 'registered-tool',
    toolProperties: TOOL_PROPERTIES,
    annotations: LEGACY_ANNOTATIONS,
    events: ['toolchange'],
  },
  'draft-2026-10-13': {
    executeInput: 'optional-object',
    executeToolArgument: 'registered-tool',
    toolProperties: TOOL_PROPERTIES,
    annotations: ANNOTATIONS,
    events: ['toolchange', 'toolactivated', 'toolcancel'],
  },
  'chrome-2026-10-14': {
    executeInput: 'optional-object',
    executeToolArgument: 'registered-tool',
    toolProperties: TOOL_PROPERTIES,
    annotations: ANNOTATIONS,
    events: ['toolchange', 'toolactivated', 'toolcancel'],
  },
  'draft-2026-11-02': {
    executeInput: 'optional-object',
    executeToolArgument: 'registered-tool',
    toolProperties: [...TOOL_PROPERTIES, 'outputSchema'],
    annotations: ANNOTATIONS,
    events: ['toolchange', 'toolactivated', 'toolcancel'],
  },
  'chrome-2026-11-07': NATIVE_TOOL_PROFILE,
  'draft-2026-11-24': TOOL_READINESS_PROFILE,
  'chrome-2026-11-26': TOOL_READINESS_PROFILE,
  'draft-2026-12-10': JSON_OBJECT_PROFILE,
  'chrome-2026-12-13': JSON_OBJECT_PROFILE,
  'draft-2026-12-18': TOOL_MANAGER_PROFILE,
  'draft-2026-12-24': TOOL_SOURCE_PROFILE,
  'chrome-2026-12-24': INLINE_REGISTRATION_PROFILE,
  'draft-2026-12-29': INLINE_REGISTRATION_PROFILE,
}

/**
 * Recognized option dictionary keys by API method.
 */
export const API_OPTIONS: Readonly<Record<string, readonly string[]>> = {
  registerTool: ['exposedTo', 'signal'],
  getTools: ['fromOrigins'],
  ToolSource: ['fromOrigins', 'signal'],
  executeTool: ['signal'],
  execute: ['signal'],
}

/**
 * Methods removed from the supported WebMCP API snapshots.
 */
export const LEGACY_METHODS = [
  'provideContext',
  'clearContext',
  'unregisterTool',
]
