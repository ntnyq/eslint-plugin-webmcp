import { homepage } from '../../package.json'

/**
 * JavaScript and TypeScript file globs used by the built-in flat configs.
 */
export const DEFAULT_FILES = ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}'] as const

/**
 * Base URL of the published rule documentation.
 */
export const RULE_DOCS_BASE_URL = `${homepage}/rules`
