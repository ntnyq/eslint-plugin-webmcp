---
rule: valid-input-schema
---

# valid-input-schema

Check platform schema boundaries and optionally JSON Schema 2020-12 syntax.

<RuleMeta />

Platform mode checks fully known primitives/null and BigInt serialization failures. Optional mode json-schema with dialect 2020-12 checks the JSON representation against its meta-schema. Unknown values, other declared dialects and dynamic schemas are skipped. No remote references, input validation, closed-object policy or required/properties subset rule is imposed.

On the default target, `require-tool-properties` reports missing or undefined schemas inside a supplied `naturalLanguageProperties` dictionary.

On December targets, a simple root `toJSON()` must return a value that serializes to an object or array. JSON Schema mode validates the statically known replacement. See [serialization limits](../analysis.md#json-serialization).

In JSON Schema mode, a provided non-string `$schema` is invalid and cannot bypass validation as another dialect. `$schema: undefined` is omitted from JSON, so the configured 2020-12 dialect applies. Other string dialect declarations remain skipped.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { inputSchema: { toJSON: () => 'text' } },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { inputSchema: { type: 'object' } },
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/valid-input-schema": [
      "warn",
      {
        "mode": "platform"
      }
    ]
  }
}
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
