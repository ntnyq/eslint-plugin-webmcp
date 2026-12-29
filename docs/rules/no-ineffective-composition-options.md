---
rule: no-ineffective-composition-options
---

# no-ineffective-composition-options

Reserve ancestor composition for agent tools.

<RuleMeta />

Without `naturalLanguageProperties`, a tool is unavailable to the browser agent. Document access through `exposedToOrigins` remains independent. On `chrome-latest`, put both origin lists directly on the tool definition. The draft examples below use a separate options argument.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool(
  { name: 'search', execute },
  { composedUnderAncestorOrigins: ['https://app.example'] },
)
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool(
  { name: 'search', execute },
  { exposedToOrigins: ['https://app.example'] },
)
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-ineffective-composition-options": "warn"
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
