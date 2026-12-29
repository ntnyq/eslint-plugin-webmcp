import { readdirSync } from 'node:fs'
import { defineConfig } from 'vitepress'
import pkg from '../../package.json' with { type: 'json' }

const REPOSITORY_URL = 'https://github.com/ntnyq/eslint-plugin-webmcp'

const rules = readdirSync(new URL('../rules/', import.meta.url))
  .filter(file => file.endsWith('.md') && file !== 'index.md')
  .toSorted()
  .map(file => {
    const text = file.slice(0, -3)

    return {
      text,
      link: `/rules/${text}`,
    }
  })

export default defineConfig({
  title: pkg.name,
  description: pkg.description,
  cleanUrls: true,
  head: [['link', { rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' }]],
  lastUpdated: true,
  themeConfig: {
    logo: '/logo.svg',
    search: {
      provider: 'local',
    },
    editLink: {
      pattern: `${REPOSITORY_URL}/edit/main/docs/:path`,
    },
    socialLinks: [
      {
        icon: 'github',
        link: REPOSITORY_URL,
      },
    ],
    nav: [
      { text: 'Guide', link: '/guide/', activeMatch: '^/guide/' },
      { text: 'Rules', link: '/rules/', activeMatch: '^/rules/' },
      { text: 'API targets', link: '/targets' },
      { text: 'Design', link: '/design/', activeMatch: '^/(design/|analysis)' },
      { text: `v${pkg.version}`, link: `${REPOSITORY_URL}/releases` },
    ],
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Getting started', link: '/guide/' },
          { text: 'Configuration', link: '/guide/configuration' },
          { text: 'Register and discover tools', link: '/guide/tools' },
          { text: 'API targets', link: '/targets' },
          { text: 'Troubleshooting', link: '/guide/troubleshooting' },
          { text: 'Contributing', link: '/guide/contributing' },
        ],
      },
      {
        text: 'Rules',
        link: '/rules/',
        collapsed: true,
        items: rules,
      },
      {
        text: 'Design',
        items: [
          { text: 'Source structure', link: '/design/' },
          { text: 'Static analysis', link: '/analysis' },
          { text: 'Roadmap', link: '/design/roadmap' },
        ],
      },
    ],
    footer: {
      message: 'Released under the MIT License.',
    },
  },
})
