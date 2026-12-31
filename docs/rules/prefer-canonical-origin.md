---
rule: prefer-canonical-origin
---

# prefer-canonical-origin

Make origin-wide exposure explicit in URL options.

<RuleMeta />

Reports credentials, non-root paths, queries and fragments because the permission matches the entire origin. A trailing root slash is accepted. Invalid URLs are left to valid-origin-list. No fix changes authorization scope.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  name,
  execute,
  exposedToOrigins: ['https://agent.example/private?team=alpha'],
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  name,
  execute,
  exposedToOrigins: ['https://agent.example'],
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/prefer-canonical-origin": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
