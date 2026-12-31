---
rule: no-ignored-registration-options
---

# no-ignored-registration-options

Report ignored registration options passed as a second argument.

<RuleMeta />

On `draft-2026-12-29` and `chrome-2026-12-24`, `registerTool()` reads a single tool definition. A second argument has no effect. A signal passed there cannot unregister the tool, and the browser ignores any origin lists in that argument.

Move `signal`, `exposedToOrigins` and `composedUnderAncestorOrigins` to the top level of the tool definition. Keep `annotations` inside `naturalLanguageProperties`.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool(
  { name, execute },
  { signal: controller.signal },
)
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({ name, execute, signal: controller.signal })
```

:::

The rule reports the second argument once, even when its value is unknown. It skips calls with an argument spread in either of the first two positions. Earlier targets accept separate registration options. Discovery and execution still accept a second argument.

## Configuration

```json
{
  "rules": {
    "webmcp/no-ignored-registration-options": "error"
  }
}
```

This rule has no options. If you enable rules manually, add it alongside [no-unknown-api-options](no-unknown-api-options.md) to retain the second-argument check. See the [migration guide](../targets.md#draft-2026-12-29).

## Resources

<RuleSources />
