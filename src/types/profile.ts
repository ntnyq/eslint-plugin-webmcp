/**
 * API capabilities and accepted dictionary fields for a fixed target.
 */
export interface WebMcpProfile {
  /**
   * Input encoding and presence requirements for tool execution.
   */
  executeInput: 'optional-object' | 'required-json-text'

  /**
   * Tool supplied to executeTool or used as the receiver of execute.
   */
  executeToolArgument: 'registered-tool' | 'native-tool' | 'receiver'

  /**
   * Read-only attributes on discovered handles on native Tool targets.
   * Dictionary targets omit this list.
   */
  readonlyToolProperties?: readonly string[]

  /**
   * Event names on ToolSource when it replaces ModelContext discovery.
   */
  toolSourceEvents?: readonly string[]

  /**
   * Accepted enum strings by hint name. Older targets use booleans.
   */
  annotationValues?: Readonly<Record<string, readonly string[]>>

  /**
   * Registration capabilities for targets that expose window.toolManager.
   */
  toolManager?: {
    /**
     * Whether registerTool reads options from the tool definition itself.
     */
    inlineRegistrationOptions?: true

    /**
     * Event names declared on ToolManager.
     */
    events: readonly string[]

    /**
     * Allowed members of the optional naturalLanguageProperties dictionary.
     */
    metadataProperties: readonly string[]
  }

  /**
   * Supported properties of a tool definition.
   */
  toolProperties: readonly string[]

  /**
   * Supported names in a tool’s annotations dictionary.
   */
  annotations: readonly string[]

  /**
   * Event names exposed by ModelContext for this target.
   */
  events: readonly string[]

  /**
   * Whether the target exposes waitForToolsUntil.
   */
  supportsWaitForToolsUntil?: true

  /**
   * Whether execution can use structured clone instead of JSON.
   */
  supportsStructuredClone?: true

  /**
   * Whether schemas and execution inputs must serialize to objects or arrays.
   */
  requiresJsonObject?: true
}
