---
rule: no-unknown-tool-properties
---

# no-unknown-tool-properties

Catch unrecognized tool definition properties.

<RuleMeta />

For `draft-2026-12-18` and `draft-2026-12-24`, only `name`, `execute` and `naturalLanguageProperties` belong at the top level. Move `title`, `description`, `inputSchema`, `outputSchema` and `annotations` into the nested dictionary. Unknown fields at either level may be ignored. The `allowProperties` option applies to both levels.

Earlier targets use flat fields. September and October targets also report `outputSchema` as unknown.

The [December 29 draft](../targets.md#draft-2026-12-29) and [Chrome WebMCPv2](../targets.md#chrome-2026-12-24) also accept `signal`, `exposedToOrigins` and `composedUnderAncestorOrigins` at the top level. The rule checks these fields alongside the tool definition.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({ description: 'Search products' })
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: {
    description: 'Search products',
    inputSchema: {},
    outputSchema: {},
  },
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/no-unknown-tool-properties": [
      "warn",
      {
        "allowProperties": []
      }
    ]
  }
}
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
