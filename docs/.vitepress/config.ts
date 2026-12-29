import { readdirSync } from 'node:fs'
import { presetWind3, presetIcons } from 'unocss'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vitepress'
import pkg from '../../package.json' with { type: 'json' }
import { configureExamples, ruleInfo, transformers } from './rules.ts'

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
  head: [
    [
      'link',
      {
        rel: 'icon',
        href: '/logo.svg',
        type: 'image/svg+xml',
      },
    ],
  ],
  lastUpdated: true,
  vite: {
    plugins: [
      UnoCSS({
        inspector: false,
        presets: [
          presetWind3(),
          presetIcons({
            autoInstall: true,
            scale: 1.2,
            extraProperties: {},
          }),
        ],
        content: {
          pipeline: {
            include: [/\/\.vitepress\/theme\/.*\.vue(?:\?|$)/u],
          },
        },
      }),
    ],
  },
  markdown: {
    config: configureExamples,
    codeTransformers: transformers,
  },
  transformPageData({ frontmatter, relativePath }) {
    if (
      relativePath.startsWith('rules/') &&
      relativePath !== 'rules/index.md'
    ) {
      const name: unknown = frontmatter['rule']

      if (relativePath !== `rules/${name}.md`) {
        throw new Error(`Rule frontmatter mismatch in ${relativePath}`)
      }

      frontmatter['ruleInfo'] = ruleInfo(name)
    }
  },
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
