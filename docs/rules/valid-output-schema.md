---
rule: valid-output-schema
---

# valid-output-schema

Check platform schema boundaries and optionally JSON Schema 2020-12 syntax.

<RuleMeta />

The December 18 draft and all `ToolSource` targets check `naturalLanguageProperties.outputSchema`. The field is optional at the top level on November through December 13 targets. On September and October targets, `no-unknown-tool-properties` reports the unsupported field.

This rule shares the conservative validator used by `valid-input-schema`. Platform mode rejects fully known primitives/null and BigInt serialization failures. Arrays count as objects at the platform boundary. Unknown values, dynamic subtrees, cycles, accessors and dynamic serializers are skipped. Opt-in JSON Schema mode validates the JSON representation against the 2020-12 meta-schema; other declared dialects are skipped, and remote references are never fetched.

On the default target, `require-tool-properties` reports missing or undefined schemas inside a supplied `naturalLanguageProperties` dictionary.

On December targets, a simple root `toJSON()` must return a value that serializes to an object or array. JSON Schema mode validates the statically known replacement. See [serialization limits](../analysis.md#json-serialization).

In JSON Schema mode, a provided non-string `$schema` is invalid and cannot bypass validation as another dialect. `$schema: undefined` is omitted from JSON, so the configured 2020-12 dialect applies. Other string dialect declarations remain skipped.

The separate [valid-execute-result](valid-execute-result.md) rule checks serialization. Neither rule compares callback results with the schema. This rule does not require an MCP response envelope, output descriptions or an output schema.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { outputSchema: { toJSON: () => 'text' } },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { outputSchema: { type: 'object' } },
})
```

:::

Examples use the default `latest` target. Other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/valid-output-schema": [
      "error",
      {
        "mode": "platform"
      }
    ]
  }
}
```

The default mode checks platform boundaries. To check JSON Schema syntax:

```json
{
  "rules": {
    "webmcp/valid-output-schema": [
      "error",
      {
        "mode": "json-schema",
        "dialect": "2020-12"
      }
    ]
  }
}
```

The JSON Schema mode requires the explicit dialect. Unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
