---
rule: no-placeholder-description
---

# no-placeholder-description

Replace complete placeholder descriptions with useful text.

<RuleMeta />

Matches the entire trimmed description case-insensitively against placeholders. Defaults are TODO, TBD and FIXME. An explicit placeholders array replaces this list; embedded occurrences and empty descriptions do not trigger this rule.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { description: 'TODO' },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: {
    description: 'List TODO comments in this project',
  },
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/no-placeholder-description": [
      "warn",
      {
        "placeholders": ["TODO", "TBD", "FIXME"]
      }
    ]
  }
}
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
