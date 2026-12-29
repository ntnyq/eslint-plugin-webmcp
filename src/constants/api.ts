/**
 * Zero-based positions of native method options dictionaries.
 */
export const API_OPTION_INDICES: Readonly<Record<string, number>> = {
  registerTool: 1,
  getTools: 0,
  ToolSource: 1,
  executeTool: 2,
  execute: 1,
}

/**
 * Origin lists accepted by registerTool on ToolSource targets.
 */
export const REGISTRATION_ORIGINS = [
  'exposedToOrigins',
  'composedUnderAncestorOrigins',
]

/**
 * EventTarget operations available on the target's event receivers.
 */
export const EVENT_METHODS = [
  'addEventListener',
  'removeEventListener',
  'dispatchEvent',
]
