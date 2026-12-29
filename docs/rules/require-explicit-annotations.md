---
rule: require-explicit-annotations
---

# require-explicit-annotations

Require explicit evaluation of configured tool hints.

<RuleMeta />

The default policy requires all three enum hints on both December 24 targets and `readOnlyHint` and `consequentialHint` on historical targets. The `fields` option accepts all [supported hints](valid-annotations.md), including `debugging`. Unsupported fields, unresolved spreads and dynamic values are skipped. Missing and undefined values are reported.

Set `allowUnknown: false` to require a concrete value for each selected enum hint. The default is `true`. This option leaves historical boolean hints unchanged and skips dynamic expressions.

On the default target, this policy applies only inside a supplied `naturalLanguageProperties` dictionary.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { annotations: {} },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: {
    annotations: {
      effectHint: 'none',
      outputTrustHint: 'trusted',
      audienceHint: 'user',
    },
  },
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/require-explicit-annotations": [
      "warn",
      {
        "allowUnknown": true,
        "fields": [
          "readOnlyHint",
          "consequentialHint",
          "effectHint",
          "outputTrustHint",
          "audienceHint"
        ]
      }
    ]
  }
}
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
