---
layout: home

hero:
  name: WebMCP
  image:
    src: /logo.svg
    alt: eslint-plugin-webmcp
  text: Lint browser tools with ESLint or Oxlint
  tagline: Check tool definitions, discovery and execution against the WebMCP API your project uses.
  actions:
    - theme: brand
      text: Get started
      link: /guide/
    - theme: alt
      text: Browse 47 rules
      link: /rules/

features:
  - title: Define a tool
    details: Check required fields, descriptions and schemas before registering a tool with the browser.
    link: /guide/tools
    linkText: See a registration example
  - title: Discover and execute
    details: Find lookups that run before discovery completes and handlers that read an outdated list.
    link: /rules/no-stale-tool-list
    linkText: Compare discovery patterns
  - title: Choose an API target
    details: Follow the supported draft or Chromium profile, or pin a dated snapshot while you migrate.
    link: /targets
    linkText: Compare snapshots
---

## Choose a preset

Start with `recommended` for API errors and empty descriptions. Use `strict` to also flag duplicate registrations, misplaced handlers and other issues. Both presets leave naming conventions and length limits to your project.

[Configure your linter](./guide/configuration.md) or [check what the analyzer can infer](./analysis.md).
