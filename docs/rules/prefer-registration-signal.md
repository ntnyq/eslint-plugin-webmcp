---
rule: prefer-registration-signal
---

# prefer-registration-signal

Supply an AbortSignal when registering a tool.

<RuleMeta />

Enable this rule when a component must unregister its tools on disposal. Aborting the supplied signal removes the registration. On `chrome-2026-12-24` (`chrome-latest`), put `signal` on the tool definition itself, as in `toolManager.registerTool({ name, execute, signal })`. Other targets read the second argument.

The rule reports known omissions and explicit `undefined`. It skips unknown options, spreads that could supply a signal, missing tool arguments and definition wrappers. [valid-abort-signal](valid-abort-signal.md) checks incompatible values.

::: incorrect

## Incorrect

```js
await window.toolManager.registerTool({ name: 'search', execute })
```

:::

::: correct

## Correct

```js
const controller = new AbortController()
await window.toolManager.registerTool(
  { name: 'search', execute },
  { signal: controller.signal },
)
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/prefer-registration-signal": "warn"
  }
}
```

This rule has no options.

See [static analysis](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
