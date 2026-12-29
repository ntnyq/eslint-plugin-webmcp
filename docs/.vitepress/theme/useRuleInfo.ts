import { useData } from 'vitepress'
import { computed } from 'vue'
import type { RuleInfo } from '../rules'

export function useRuleInfo() {
  const { frontmatter } = useData()

  return computed<RuleInfo | undefined>(() => frontmatter.value['ruleInfo'])
}
