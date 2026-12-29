declare module 'virtual:uno.css'
declare module '@shikijs/vitepress-twoslash/style.css'

declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent

  export default component
}
