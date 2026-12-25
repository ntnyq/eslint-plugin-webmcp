import type { OxlintConfig } from 'oxlint'
import { name } from '../package.json'
import { rules } from './rules'
import type { WebMcpConfigOptions, WebMcpPreset } from './types'
import { resolvePreset } from './utils'

export type {
  WebMcpPreset,
  WebMcpSettings,
  WebMcpTarget,
  WebMcpWrapper,
} from './types'

/**
 * Oxlint selects input files through its own config and CLI.
 */
export type WebMcpOxlintOptions = Pick<WebMcpConfigOptions, 'target' | 'preset'>

/**
 * Create an Oxlint config that loads the published WebMCP JS plugin.
 *
 * @param options Target and preset, defaulting to latest and recommended.
 * @returns An Oxlint config with top-level plugin settings.
 * @throws {Error} If the target or preset is invalid.
 */
export function createConfig(options: WebMcpOxlintOptions = {}) {
  const { settings, rules: enabled } = resolvePreset(options, rules)

  return { jsPlugins: [name], settings, rules: enabled } satisfies OxlintConfig
}

/**
 * Ready-to-use Oxlint configs for the default target.
 */
export const configs: Record<WebMcpPreset, ReturnType<typeof createConfig>> = {
  recommended: createConfig(),
  strict: createConfig({ preset: 'strict' }),
}
