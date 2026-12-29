# no-ineffective-composition-options

Reserve ancestor composition for agent tools.

Recommended: **—**. Strict: **warn**. No automatic fix.

Without `naturalLanguageProperties`, a tool is unavailable to the browser agent. Document access through `exposedToOrigins` remains independent. On `chrome-latest`, put both origin lists directly on the tool definition. The draft examples below use a separate options argument.

## Incorrect

```js
window.toolManager.registerTool(
  { name: 'search', execute },
  { composedUnderAncestorOrigins: ['https://app.example'] },
)
```

## Correct

```js
window.toolManager.registerTool(
  { name: 'search', execute },
  { exposedToOrigins: ['https://app.example'] },
)
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
