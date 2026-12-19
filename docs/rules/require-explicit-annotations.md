# require-explicit-annotations

Require explicit evaluation of configured tool hints.

Recommended: **—**. Strict: **—**. No automatic fix.

Optional policy to explicitly evaluate selected fields, default readOnlyHint and consequentialHint. Missing or undefined hints are reported; unknown spreads/dynamic hints are skipped. fields accepts readOnlyHint, untrustedContentHint, consequentialHint and debugging. Fields unsupported by the selected target are skipped: debugging is required on targets from October onward when explicitly configured. It never chooses true or false for the author.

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
    annotations: { readOnlyHint: true, consequentialHint: false },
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
      "consequentialHint"
    ]
  }
]
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
