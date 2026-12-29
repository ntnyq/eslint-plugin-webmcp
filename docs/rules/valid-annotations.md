# valid-annotations

Use hint names and values supported by the selected target.

Recommended: **—**. Strict: **warn**. No automatic fix.

Both December 24 targets accept three case-sensitive enum hints. Omitted or undefined hints default to `'unknown'`. Dynamic values and objects requiring user-defined coercion are skipped.

| Hint              | Values                                         |
| ----------------- | ---------------------------------------------- |
| `effectHint`      | `unknown`, `none`, `modifies`, `consequential` |
| `outputTrustHint` | `unknown`, `trusted`, `untrusted`              |
| `audienceHint`    | `unknown`, `user`, `developer`                 |

Historical targets check explicit booleans for `readOnlyHint`, `untrustedContentHint` and `consequentialHint`. October through December 18 targets also support `debugging`.

## Incorrect

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { annotations: { effectHint: 'invalid' } },
})
```

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { annotations: { effectHint: 'modifies' } },
})
```

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```js
'webmcp/valid-annotations': 'warn'
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
