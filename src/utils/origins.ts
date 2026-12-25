import type { ESTree } from '@oxlint/plugins'
import { PROFILES, REGISTRATION_ORIGINS } from '../constants'
import type { ApiCall } from '../types'
import { isCurrentCall } from './analysis/api'
import type { ApiAnalyzer } from './analysis/api'
import { resolveExpression } from './analysis/static'

/**
 * Collect all origin lists declared by the selected dictionary.
 *
 * @param call Static facts about the candidate API call.
 * @param analyzer Analyzer providing the selected target.
 * @returns Known list expressions and the corresponding option names.
 */
export function getOrigins(
  call: ApiCall,
  analyzer: ApiAnalyzer,
): [string, ESTree.Node][] {
  if (!isCurrentCall(call)) {
    return []
  }

  const names =
    call.method === 'registerTool'
      ? PROFILES[analyzer.settings.target].toolSourceEvents
        ? REGISTRATION_ORIGINS
        : ['exposedTo']
      : call.method === 'getTools' || call.method === 'ToolSource'
        ? ['fromOrigins']
        : []
  const lists: [string, ESTree.Node][] = []

  for (const name of names) {
    const node = call.options?.properties.get(name)?.value

    if (node) {
      lists.push([name, node])
    }
  }

  return lists
}

/**
 * Read the directly visible entries of an origin list array.
 *
 * @param analyzer Analyzer that provides scope information to resolve aliases.
 * @param node Candidate origin list expression.
 * @returns The visible entries, including holes, with spread elements omitted.
 */
export function getOriginEntries(
  analyzer: ApiAnalyzer,
  node: ESTree.Node,
): (ESTree.Expression | null)[] {
  const expression = resolveExpression(analyzer.source, node)

  return expression.type === 'ArrayExpression'
    ? expression.elements.filter(
        (element): element is ESTree.Expression | null =>
          element === null || element.type !== 'SpreadElement',
      )
    : []
}

/**
 * Parse an absolute URL for an origin list entry.
 *
 * @param value Candidate URL string.
 * @returns The parsed URL, or undefined if the string is invalid.
 */
export function parseOrigin(value: string): URL | undefined {
  try {
    return new URL(value)
  } catch {
    return undefined
  }
}
