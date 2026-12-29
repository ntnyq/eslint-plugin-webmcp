import 'virtual:uno.css'
import '@shikijs/vitepress-twoslash/style.css'
import Twoslash from '@shikijs/vitepress-twoslash/client'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import RuleExample from './ruleExample.vue'
import RuleMeta from './ruleMeta.vue'
import RuleSources from './ruleSources.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(Twoslash)
    app.component('RuleExample', RuleExample)
    app.component('RuleMeta', RuleMeta)
    app.component('RuleSources', RuleSources)
  },
} satisfies Theme
