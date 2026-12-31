---
rule: no-unknown-api-options
---

# no-unknown-api-options

Catch unrecognized or misplaced API options.

<RuleMeta />

On `latest` and `chrome-latest`, [no-ignored-registration-options](no-ignored-registration-options.md) reports a second argument to `registerTool()`. [no-unknown-tool-properties](no-unknown-tool-properties.md) checks the tool definition, including `signal`, `exposedToOrigins` and `composedUnderAncestorOrigins`. Use its `allowProperties` option for custom registration fields.

The rule checks `ToolSource` options (`fromOrigins`, `signal`) and execution options (`signal`). On `draft-2026-12-24`, it also checks the three registration fields in the second argument. Earlier targets use `exposedTo` and `signal` for registration and `fromOrigins` for discovery through `getTools()`. Use `allowOptions` for custom option keys.

::: incorrect

## Incorrect

```js
new ToolSource(window, { exposedToOrigins: ['https://catalog.example'] })
```

:::

::: correct

## Correct

```js
new ToolSource(window, { fromOrigins: ['https://catalog.example'] })
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-unknown-api-options": [
      "warn",
      {
        "allowOptions": []
      }
    ]
  }
}
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
