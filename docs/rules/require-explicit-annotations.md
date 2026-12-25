# require-explicit-annotations

Require explicit evaluation of configured tool hints.

Recommended: **—**. Strict: **—**. No automatic fix.

The default policy requires all three enum hints on the December 24 draft and `readOnlyHint` and `consequentialHint` on historical targets. The `fields` option accepts all [supported hints](valid-annotations.md), including `debugging`. Unsupported fields, unresolved spreads and dynamic values are skipped. Missing and undefined values are reported.

On the default target, this policy applies only inside a supplied `naturalLanguageProperties` dictionary.

## Incorrect

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { annotations: {} },
})
```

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

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```js
'webmcp/require-explicit-annotations': [
  "warn",
  {
    "fields": [
      "readOnlyHint",
      "consequentialHint",
      "effectHint",
      "outputTrustHint",
      "audienceHint"
    ]
  }
]
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
