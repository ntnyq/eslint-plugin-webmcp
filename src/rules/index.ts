import { maxDescriptionLength } from './maxDescriptionLength'
import { maxSchemaIdentifierLength } from './maxSchemaIdentifierLength'
import { maxTitleLength } from './maxTitleLength'
import { noDuplicateOrigins } from './noDuplicateOrigins'
import { noDuplicateRegistration } from './noDuplicateRegistration'
import { noEmptyDescription } from './noEmptyDescription'
import { noIgnoredRegistrationOptions } from './noIgnoredRegistrationOptions'
import { noImmediateToolAccess } from './noImmediateToolAccess'
import { noIncompatibleExecuteArguments } from './noIncompatibleExecuteArguments'
import { noIneffectiveCompositionOptions } from './noIneffectiveCompositionOptions'
import { noMisplacedEventHandlers } from './noMisplacedEventHandlers'
import { noMisplacedExecutionOptions } from './noMisplacedExecutionOptions'
import { noMisusedWaitForToolsUntil } from './noMisusedWaitForToolsUntil'
import { noMutatingDiscoveredTool } from './noMutatingDiscoveredTool'
import { noMutatingToolSource } from './noMutatingToolSource'
import { noPlaceholderDescription } from './noPlaceholderDescription'
import { noPreabortedExecutionSignal } from './noPreabortedExecutionSignal'
import { noPreabortedRegistrationSignal } from './noPreabortedRegistrationSignal'
import { noPreabortedToolSourceSignal } from './noPreabortedToolSourceSignal'
import { noStaleToolList } from './noStaleToolList'
import { noUnboundApiCall } from './noUnboundApiCall'
import { noUnconstructibleWebmcpObjects } from './noUnconstructibleWebmcpObjects'
import { noUnknownApiOptions } from './noUnknownApiOptions'
import { noUnknownModelContextEvents } from './noUnknownModelContextEvents'
import { noUnknownToolProperties } from './noUnknownToolProperties'
import { noUnsupportedApi } from './noUnsupportedApi'
import { preferCanonicalOrigin } from './preferCanonicalOrigin'
import { preferExecutionSignal } from './preferExecutionSignal'
import { preferParameterDescriptions } from './preferParameterDescriptions'
import { preferRegistrationSignal } from './preferRegistrationSignal'
import { preferToolSourceSignal } from './preferToolSourceSignal'
import { preferToolTitle } from './preferToolTitle'
import { requireApiArguments } from './requireApiArguments'
import { requireExplicitAnnotations } from './requireExplicitAnnotations'
import { requireNaturalLanguageProperties } from './requireNaturalLanguageProperties'
import { requireToolProperties } from './requireToolProperties'
import { toolNameConvention } from './toolNameConvention'
import { validAbortSignal } from './validAbortSignal'
import { validAnnotations } from './validAnnotations'
import { validExecute } from './validExecute'
import { validExecuteResult } from './validExecuteResult'
import { validInputSchema } from './validInputSchema'
import { validOriginList } from './validOriginList'
import { validOutputSchema } from './validOutputSchema'
import { validRegisteredTool } from './validRegisteredTool'
import { validToolName } from './validToolName'
import { validToolSource } from './validToolSource'

/**
 * Registry of all plugin rules keyed by their unprefixed ESLint rule IDs.
 */
export const rules = {
  'require-tool-properties': requireToolProperties,
  'valid-tool-name': validToolName,
  'valid-execute': validExecute,
  'no-empty-description': noEmptyDescription,
  'no-unsupported-api': noUnsupportedApi,
  'no-unbound-api-call': noUnboundApiCall,
  'valid-input-schema': validInputSchema,
  'valid-output-schema': validOutputSchema,
  'no-incompatible-execute-arguments': noIncompatibleExecuteArguments,
  'prefer-parameter-descriptions': preferParameterDescriptions,
  'no-unknown-tool-properties': noUnknownToolProperties,
  'valid-annotations': validAnnotations,
  'require-api-arguments': requireApiArguments,
  'no-ignored-registration-options': noIgnoredRegistrationOptions,
  'no-unknown-api-options': noUnknownApiOptions,
  'valid-abort-signal': validAbortSignal,
  'valid-origin-list': validOriginList,
  'prefer-canonical-origin': preferCanonicalOrigin,
  'no-preaborted-registration-signal': noPreabortedRegistrationSignal,
  'valid-registered-tool': validRegisteredTool,
  'no-unknown-model-context-events': noUnknownModelContextEvents,
  'prefer-tool-title': preferToolTitle,
  'max-description-length': maxDescriptionLength,
  'no-placeholder-description': noPlaceholderDescription,
  'tool-name-convention': toolNameConvention,
  'require-explicit-annotations': requireExplicitAnnotations,
  'require-natural-language-properties': requireNaturalLanguageProperties,
  'no-duplicate-registration': noDuplicateRegistration,
  'no-misplaced-event-handlers': noMisplacedEventHandlers,
  'no-mutating-discovered-tool': noMutatingDiscoveredTool,
  'prefer-execution-signal': preferExecutionSignal,
  'max-schema-identifier-length': maxSchemaIdentifierLength,
  'max-title-length': maxTitleLength,
  'no-immediate-tool-access': noImmediateToolAccess,
  'no-ineffective-composition-options': noIneffectiveCompositionOptions,
  'no-mutating-tool-source': noMutatingToolSource,
  'no-preaborted-tool-source-signal': noPreabortedToolSourceSignal,
  'no-stale-tool-list': noStaleToolList,
  'no-unconstructible-webmcp-objects': noUnconstructibleWebmcpObjects,
  'prefer-tool-source-signal': preferToolSourceSignal,
  'valid-execute-result': validExecuteResult,
  'valid-tool-source': validToolSource,
  'no-duplicate-origins': noDuplicateOrigins,
  'no-misplaced-execution-options': noMisplacedExecutionOptions,
  'no-misused-wait-for-tools-until': noMisusedWaitForToolsUntil,
  'no-preaborted-execution-signal': noPreabortedExecutionSignal,
  'prefer-registration-signal': preferRegistrationSignal,
}
