import {
  DEFAULT_TARGET,
  EVENT_METHODS,
  PROFILES,
  TARGET_ALIASES,
} from '../constants'
import type { ApiCall, WebMcpSnapshot, WebMcpWrapper } from '../types'

/**
 * Resolve the receiver required for a method on a fixed API snapshot.
 *
 * @param target API snapshot used for linting.
 * @param method Native member name.
 * @param receiver Observed receiver for methods shared by several interfaces.
 * @returns The required receiver, or undefined for an unsupported method.
 */
export function getMethodReceiver(
  target: WebMcpSnapshot,
  method: string,
  receiver: ApiCall['receiver'],
): ApiCall['expectedReceiver'] {
  const profile = PROFILES[target]

  if (EVENT_METHODS.includes(method)) {
    if (profile.toolSourceEvents) {
      return receiver === 'source' ? 'source' : undefined
    }

    if (
      receiver === 'document' ||
      (receiver === 'manager' && profile.toolManager)
    ) {
      return receiver
    }

    return undefined
  }

  switch (method) {
    case 'getTools':
      return profile.toolSourceEvents ? undefined : 'document'
    case 'registerTool':
    case 'waitForToolsUntil':
      if (
        method === 'waitForToolsUntil' &&
        !profile.supportsWaitForToolsUntil
      ) {
        return undefined
      }

      return profile.toolManager ? 'manager' : 'document'
    case 'executeTool':
      return profile.executeToolArgument === 'receiver' ? undefined : 'document'
    case 'execute':
      return profile.executeToolArgument === 'receiver' ? 'tool' : undefined
    default:
      return undefined
  }
}

/**
 * Check a target against the registered profiles, excluding inherited keys.
 *
 * @param target Unvalidated target from the configuration.
 * @returns Whether the target names a supported snapshot.
 */
function isSnapshot(target: unknown): target is WebMcpSnapshot {
  return typeof target === 'string' && Object.hasOwn(PROFILES, target)
}

/**
 * Validate the configured target and supply the default when omitted.
 *
 * @param target Target value read from ESLint settings or config options.
 * @returns A supported API snapshot identifier.
 * @throws {Error} If the provided target is unsupported.
 */
export function resolveTarget(
  target: unknown = DEFAULT_TARGET,
): WebMcpSnapshot {
  if (target === 'latest' || target === 'chrome-latest') {
    return TARGET_ALIASES[target]
  }

  if (isSnapshot(target)) {
    return target
  }

  throw new Error(
    `webmcp: target must be one of ${[...Object.keys(TARGET_ALIASES), ...Object.keys(PROFILES)].join(', ')}.`,
  )
}

/**
 * Check whether a wrapper setting specifies a usable named import and argument.
 *
 * @param wrapper Unvalidated wrapper setting.
 * @returns Whether the value satisfies the wrapper contract.
 */
function isWrapper(wrapper: unknown): wrapper is WebMcpWrapper {
  return (
    typeof wrapper === 'object' &&
    wrapper !== null &&
    'module' in wrapper &&
    typeof wrapper.module === 'string' &&
    wrapper.module.length > 0 &&
    'imported' in wrapper &&
    typeof wrapper.imported === 'string' &&
    wrapper.imported.length > 0 &&
    'toolArgument' in wrapper &&
    typeof wrapper.toolArgument === 'number' &&
    Number.isSafeInteger(wrapper.toolArgument) &&
    wrapper.toolArgument >= 0 &&
    'kind' in wrapper &&
    wrapper.kind === 'definition'
  )
}

/**
 * Validate WebMCP settings and supply defaults for omitted settings.
 *
 * @param settings Raw value of the ESLint webmcp setting.
 * @returns The selected target and validated wrapper list.
 * @throws {Error} If the settings, target or wrappers are invalid.
 */
export function resolveSettings(settings: unknown): {
  target: WebMcpSnapshot
  wrappers: WebMcpWrapper[]
} {
  if (settings === undefined) {
    return { target: resolveTarget(), wrappers: [] }
  }

  if (
    typeof settings !== 'object' ||
    settings === null ||
    Array.isArray(settings)
  ) {
    throw new Error('webmcp: settings.webmcp must be an object.')
  }

  const target = resolveTarget(
    'target' in settings ? settings.target : undefined,
  )
  const wrappers = 'wrappers' in settings ? settings.wrappers : []

  if (
    !Array.isArray(wrappers) ||
    wrappers.includes(undefined) ||
    !wrappers.every(wrapper => isWrapper(wrapper))
  ) {
    throw new Error(
      'webmcp: wrappers must contain module, imported, toolArgument and kind: "definition".',
    )
  }

  return { target, wrappers }
}
