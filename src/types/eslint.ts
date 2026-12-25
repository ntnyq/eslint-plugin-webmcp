import type { ESLint, Linter } from 'eslint'
import type { WebMcpPreset } from './plugin'

/**
 * Native ESLint types keep consumer configs compatible with ESLint 9 and 10.
 */
export interface WebMcpPlugin extends ESLint.Plugin {
  /**
   * Registered WebMCP rules keyed by their unprefixed IDs.
   */
  rules: NonNullable<ESLint.Plugin['rules']>

  /**
   * Ready-to-use flat configs keyed by preset.
   */
  configs: Record<WebMcpPreset, Linter.Config>
}
