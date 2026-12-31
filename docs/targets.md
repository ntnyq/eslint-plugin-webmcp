# API targets

The target is a static analysis contract, not browser feature detection. Diagnostics depend on the source, plugin version, rule options and `settings.webmcp`; they never query a browser or the network.

## Target aliases

Both presets, `createConfig()` and manually enabled rules default to `latest`. You can set either alias in `createConfig({ target })` or `settings.webmcp.target`.

| Alias           | Snapshot in this release                  |
| --------------- | ----------------------------------------- |
| `latest`        | [`draft-2026-12-29`](#draft-2026-12-29)   |
| `chrome-latest` | [`chrome-2026-12-24`](#chrome-2026-12-24) |

The installed plugin resolves each alias locally. Generated config names and settings show the resolved date. Upgrading the plugin can advance either alias independently. Pin a dated target to keep the same API contract.

## Snapshot comparison

| Target                        | Execution                        | Input              | `outputSchema`       | `waitForToolsUntil` checks |
| ----------------------------- | -------------------------------- | ------------------ | -------------------- | -------------------------- |
| `draft-2026-12-29` (`latest`) | `tool.execute()`                 | Optional object    | Required in metadata | Yes                        |
| `draft-2026-12-24`            | `tool.execute()`                 | Optional object    | Required in metadata | Yes                        |
| `chrome-2026-12-24`           | `tool.execute()`                 | Optional object    | Required in metadata | Yes                        |
| `draft-2026-12-18`            | `tool.execute()`                 | Optional object    | Required in metadata | Yes                        |
| `draft-2026-12-10`            | `executeTool` with native handle | Optional object    | Optional             | Yes                        |
| `chrome-2026-12-13`           | `executeTool` with native handle | Optional object    | Optional             | Yes                        |
| `draft-2026-11-24`            | `executeTool` with native handle | Optional object    | Optional             | Yes                        |
| `chrome-2026-11-26`           | `executeTool` with native handle | Optional object    | Optional             | Yes                        |
| `draft-2026-11-02`            | `executeTool` with dictionary    | Optional object    | Optional             | —                          |
| `chrome-2026-11-07`           | `executeTool` with native handle | Optional object    | Optional             | —                          |
| `draft-2026-10-13`            | `executeTool` with dictionary    | Optional object    | Unsupported          | —                          |
| `chrome-2026-10-14`           | `executeTool` with dictionary    | Optional object    | Unsupported          | —                          |
| `draft-2026-09-04`            | `executeTool` with dictionary    | Optional object    | Unsupported          | —                          |
| `chrome-2026-09-01`           | `executeTool` with dictionary    | Required JSON text | Unsupported          | —                          |

All snapshots use Promise-based registration and an abort signal for unregistration. All targets from December 24 onward use the `change` event on `ToolSource`. October through December 18 targets also support `annotations.debugging`, `toolactivated` and `toolcancel`. Optional object input defaults to `{}`. Chrome profiles are backed by fixed Chromium development commits; they do not claim that every Chrome release implements those snapshots.

## draft-2026-12-29

The [December 29 community group draft](https://github.com/webmachinelearning/webmcp/blob/3fc5d8c627b0d97cdc3ef4bba6110aa69487b97e/index.bs) moves registration options into `ToolManagerTool` ([PR #445](https://github.com/webmachinelearning/webmcp/pull/445)). Both `latest` and `chrome-latest` now accept a single registration dictionary. To keep the previous two-argument contract, set `target: 'draft-2026-12-24'` in `createConfig()` or `settings.webmcp`.

Move `signal`, `exposedToOrigins` and `composedUnderAncestorOrigins` alongside `name` and `execute`. Keep `annotations` inside `naturalLanguageProperties`.

```js
const tool = { name: 'catalog.search', execute: searchProducts }
const options = {
  signal: controller.signal,
  exposedToOrigins: ['https://catalog.example'],
}

// Before (draft-2026-12-24)
await window.toolManager.registerTool(tool, options)

// After (draft-2026-12-29 and chrome-2026-12-24)
await window.toolManager.registerTool({ ...tool, ...options })
```

A second argument is ignored, so a signal there cannot unregister the tool. Both presets report this as an error through [no-ignored-registration-options](rules/no-ignored-registration-options.md). This also changes the severity for `chrome-2026-12-24`. If you enable rules manually, add the new rule to retain this check alongside [no-unknown-api-options](rules/no-unknown-api-options.md). Configure custom registration fields with [no-unknown-tool-properties](rules/no-unknown-tool-properties.md) using `allowProperties`. Discovery and execution still take options as their second argument. All other checks follow the [December 24 draft](#draft-2026-12-24).

## draft-2026-12-24

The [December 24 community group draft](https://github.com/webmachinelearning/webmcp/blob/33c77fa7c2a20c1fec95dfae0eb287041d5b7980/index.bs) replaces document-based discovery. Registration and readiness still use `window.toolManager`. Discover tools through `new ToolSource(window).tools` and listen for `change` on the source. Call `execute()` on a discovered tool. To retain `document.modelContext.getTools()`, pin `draft-2026-12-18`.

- Read the current frozen `tools` array after each `change` event. The initial array is empty. Aborting the optional `signal` stops observation.
- Replace `ontoolchange` with `source.onchange`. The draft removes `toolactivated` and `toolcancel`.
- Rename `exposedTo` to `exposedToOrigins`. Use `composedUnderAncestorOrigins` to limit ancestor origins. Only this list accepts `['*']` as its entire value. Discovery still uses `fromOrigins`. All three lists default to empty.
- Replace boolean annotations with [enum hints](rules/valid-annotations.md). Each defaults to `'unknown'`.
- With `naturalLanguageProperties`, inputs serialize to JSON objects or arrays and results may be any JSON value. Without it, both use structured clone. See [analysis limits](analysis.md#json-serialization).

```js
const source = new ToolSource(iframe.contentWindow, {
  fromOrigins: ['https://catalog.example'],
  signal: controller.signal,
})
source.addEventListener('change', () => {
  const tool = source.tools.find(item => item.name === 'catalog.search')
  if (tool) enableSearch(tool)
})
```

The `tool-composition` permissions policy, document lifetime and `ToolExecutionError` propagation are runtime concerns. The draft's [metadata length recommendations](https://webmachinelearning.github.io/webmcp/#mitigation-restrict-input-lengths) are advisory. Enable [max-title-length](rules/max-title-length.md) and [max-schema-identifier-length](rules/max-schema-identifier-length.md) for the 128 code point recommendations. Configure [max-description-length](rules/max-description-length.md) with `{ tool: 750, schema: 500 }` for tool and schema descriptions.

Both presets now check [execute results](rules/valid-execute-result.md) on the December 24 target. The [constructor rule](rules/no-unconstructible-webmcp-objects.md) also applies to older targets that expose native Tool or ToolManager interfaces. To preserve earlier preset diagnostics on those targets, override `webmcp/no-unconstructible-webmcp-objects` with `'off'` for the same files.

## chrome-2026-12-24

This profile selects WebMCPv2 at [Chromium commit ca2a707](https://github.com/chromium/chromium/commit/ca2a7079c95c81fded0ab5384ff8dc8e03cfcc89). The [ToolManager interface](https://github.com/chromium/chromium/blob/ca2a7079c95c81fded0ab5384ff8dc8e03cfcc89/third_party/blink/renderer/core/script_tools/tool_manager.idl) takes a single [ToolManagerTool dictionary](https://github.com/chromium/chromium/blob/ca2a7079c95c81fded0ab5384ff8dc8e03cfcc89/third_party/blink/renderer/core/script_tools/tool_manager_tool.idl). To keep the previous `chrome-latest` behavior with `document.modelContext`, pin `chrome-2026-12-13`.

Both December 24 targets use [ToolSource](https://github.com/chromium/chromium/blob/ca2a7079c95c81fded0ab5384ff8dc8e03cfcc89/third_party/blink/renderer/core/script_tools/tool_source.idl), [Tool.execute()](https://github.com/chromium/chromium/blob/ca2a7079c95c81fded0ab5384ff8dc8e03cfcc89/third_party/blink/renderer/core/script_tools/tool.idl), nested metadata, enum annotations and the same serialization checks. Registration uses the same single dictionary as the [December 29 draft](#draft-2026-12-29).

This target excludes the separately gated legacy API and experimental `resumeTool()`.

## draft-2026-12-18

This snapshot follows the [December 18 community group draft](https://github.com/webmachinelearning/webmcp/blob/2821e35d9e03ddd9185f8eaf8bb76c76a316d9fc/index.bs). The snapshot includes the [ToolManager split](https://github.com/webmachinelearning/webmcp/pull/416) and [Tool.execute()](https://github.com/webmachinelearning/webmcp/pull/420).

| Operation                     | `draft-2026-12-10`                                        | `draft-2026-12-18`                               |
| ----------------------------- | --------------------------------------------------------- | ------------------------------------------------ |
| Registration                  | `document.modelContext.registerTool(tool, options)`       | `window.toolManager.registerTool(tool, options)` |
| Readiness                     | `document.modelContext.waitForToolsUntil(promise)`        | `window.toolManager.waitForToolsUntil(promise)`  |
| Discovery                     | `document.modelContext.getTools(options)`                 | Unchanged                                        |
| Execution                     | `document.modelContext.executeTool(tool, input, options)` | `tool.execute(input, options)`                   |
| `toolchange`                  | `document.modelContext`                                   | Unchanged                                        |
| `toolactivated`, `toolcancel` | `document.modelContext`                                   | `window.toolManager`                             |

Keep `name` and the callable `execute` at the top level. Move `description`, `inputSchema`, `outputSchema`, `title` and `annotations` into `naturalLanguageProperties`. The first three fields are required whenever the dictionary is supplied. Omitting the dictionary or supplying `undefined` keeps the tool available for discovery and execution by eligible documents without exposing it to the browser agent. The metadata on discovered Tool handles remains flat.

The recommended preset flags moved methods, missing required fields and writes to read-only Tool attributes. The strict preset also warns about duplicate registrations, misplaced metadata and event listeners or handlers on the wrong receiver. Use [require-natural-language-properties](rules/require-natural-language-properties.md) for registrations that should always be available to the browser agent.

Both execution arguments are optional. To specify a signal without an input, use `tool.execute(undefined, { signal })`. See [handle recognition](analysis.md#consumer-tool-arguments) for the supported discovery patterns.

To keep an earlier API contract in part of a project, set the target explicitly for those files. The same target can be specified in `settings.webmcp.target`.

```js
import { createConfig } from 'eslint-plugin-webmcp'

export default [
  createConfig({ files: ['src/**/*.js'] }),
  createConfig({ target: 'draft-2026-12-10', files: ['legacy/**/*.js'] }),
]
```

## Upgrading presets

Pinning a target preserves the API contract. Upgrading the plugin can enable additional diagnostics for that target.

- Both presets enable [no-mutating-discovered-tool](rules/no-mutating-discovered-tool.md) as an error on native handles. Dictionary targets skip the check. The registering window attribute is `window` on `chrome-2026-11-07` and `source` on later native targets.
- `strict` warns about [duplicate registrations](rules/no-duplicate-registration.md) on the target's registration receiver and [misplaced event handlers](rules/no-misplaced-event-handlers.md) for events declared by the target. September targets only check `ontoolchange`.
- [prefer-execution-signal](rules/prefer-execution-signal.md) remains off in both presets.

To defer the three new checks for legacy files, override the rules after the preset with the same file patterns.

```js
import { createConfig } from 'eslint-plugin-webmcp'

const files = ['legacy/**/*.js']

export default [
  createConfig({ target: 'draft-2026-12-10', preset: 'strict', files }),
  {
    files,
    rules: {
      'webmcp/no-mutating-discovered-tool': 'off',
      'webmcp/no-duplicate-registration': 'off',
      'webmcp/no-misplaced-event-handlers': 'off',
    },
  },
]
```

## draft-2026-12-10

This historical profile follows the [December 10 community group draft](https://github.com/webmachinelearning/webmcp/blob/9c80cb2ae326d109909d3fb2af5dbc7ab7ce4545/index.html) and its [specification source](https://github.com/webmachinelearning/webmcp/blob/1fb314bc5a3c1acdacc9ee43791354432b897941/index.bs).

The draft requires `inputSchema`, `outputSchema` and the optional input to `executeTool()` to produce a JSON object or array after serialization. Returning a primitive from a root `toJSON()` causes a TypeError even when the original argument is an object. See [PR #410](https://github.com/webmachinelearning/webmcp/pull/410).

Registration now defaults `exposedTo` to an empty sequence ([PR #404](https://github.com/webmachinelearning/webmcp/pull/404)). Each `waitForToolsUntil()` call is tracked separately ([PR #400](https://github.com/webmachinelearning/webmcp/pull/400)). The option remains optional and the readiness method still requires one argument.

## chrome-2026-12-13

This profile pins [Chromium 161.0.8217.0](https://github.com/chromium/chromium/blob/a6707c187d1df5e54edd43d2f8216ab123b7b6e1/chrome/VERSION), inspected on December 13. The [ModelContext API](https://github.com/chromium/chromium/blob/a6707c187d1df5e54edd43d2f8216ab123b7b6e1/third_party/blink/renderer/core/script_tools/model_context.idl) and [serialization checks](https://github.com/chromium/chromium/commit/bbca3479654e824750ec7eb8d74151c41537ea29) match the December draft for the rules covered here. The experimental [`window.toolManager` API](https://github.com/chromium/chromium/blob/a6707c187d1df5e54edd43d2f8216ab123b7b6e1/third_party/blink/renderer/core/script_tools/tool_manager.idl) and `resumeTool()` remain outside this profile.

## Migrating to the December targets

The December 10 update changed the default to `draft-2026-12-10`. Set `target: 'draft-2026-11-24'` in `createConfig` or `settings.webmcp` to keep the previous API contract.

- Return an object or array from a root `toJSON()`. For example, replace `toJSON: () => query` with `toJSON: () => ({ query })` when `query` is a string.
- Pass JSON-compatible values in the input object. Convert BigInt to a string when the tool expects decimal text.
- Omit optional inputs and schemas directly or pass `undefined`. Returning `undefined` from `toJSON()` prevents JSON serialization.

The three affected rules are [valid-input-schema](rules/valid-input-schema.md), [valid-output-schema](rules/valid-output-schema.md) and [no-incompatible-execute-arguments](rules/no-incompatible-execute-arguments.md). See the [analysis limits](analysis.md#json-serialization).

## draft-2026-11-24

This historical profile follows the [WebMCP specification at commit 47e2b993ea9fd0599ffca3f58588eb3fd5f474f2](https://github.com/webmachinelearning/webmcp/blob/47e2b993ea9fd0599ffca3f58588eb3fd5f474f2/index.bs), published as the [2026-11-24 community group draft](https://github.com/webmachinelearning/webmcp/blob/7ecbc64d4f1832340be4afb581aff8f9106f9060/index.html).

`getTools()` returns native `Tool` handles, and `executeTool()` requires the original handle for a specific registration. Each handle has a nullable `source` property for the window of the registering document. The schema properties and annotations can also be `null` when omitted at registration. The plugin checks execution arguments. The [read-only attribute check](rules/no-mutating-discovered-tool.md) covers writes to discovered handles. Handle lifetime remains outside static analysis. See [upstream PR #348](https://github.com/webmachinelearning/webmcp/pull/348).

`waitForToolsUntil(promise)` signals tool readiness to the browser agent while work such as asynchronous registration is pending. The existing API rules check required argument presence and receiver binding. The readiness signal, promise settlement and browser observation timing are runtime behavior. The registration dictionaries, option names and event names retain their previous contracts. See [upstream PR #373](https://github.com/webmachinelearning/webmcp/pull/373).

## chrome-2026-11-26

This profile pins Chromium at [ac4ad32645bebf8d9a670ed0ce73ef870e2f3471](https://chromium.googlesource.com/chromium/src/+/ac4ad32645bebf8d9a670ed0ce73ef870e2f3471), development version 160.0.8185.0. Its checked contract matches `draft-2026-11-24`. The [ModelContext IDL](https://chromium.googlesource.com/chromium/src/+/ac4ad32645bebf8d9a670ed0ce73ef870e2f3471/third_party/blink/renderer/core/script_tools/model_context.idl) now exposes `waitForToolsUntil()` under the main WebMCP flag, and the [Tool IDL](https://chromium.googlesource.com/chromium/src/+/ac4ad32645bebf8d9a670ed0ce73ef870e2f3471/third_party/blink/renderer/core/script_tools/tool.idl) uses `source`. The Chromium-only `resumeTool()` remains experimental and outside the checked surface.

## Migrating to the late November targets

The late November update changed the default to `draft-2026-11-24`. To keep the early November API contract, pin `target: 'draft-2026-11-02'` in `createConfig` or `settings.webmcp.target`.

- Pass the original handle from `getTools()` to `executeTool()`. Hand-written objects and spread copies of a handle now trigger `valid-registered-tool` under the default target.
- When moving from `chrome-2026-11-07`, read `tool.source` in place of `tool.window`. Account for `null` when the registering document is no longer active.
- Call `waitForToolsUntil(pendingRegistration)` on `document.modelContext` when using the readiness API. Web IDL converts JavaScript argument values to promises, so the lint rule checks omission and leaves value conversion to the platform. See the [Web IDL promise conversion](https://webidl.spec.whatwg.org/#es-promise).

```js
const [tool] = await document.modelContext.getTools()
if (tool) {
  await document.modelContext.executeTool(tool, { query: 'keyboard' })
}
```

## draft-2026-11-02

This historical profile follows the [WebMCP specification at commit 6cd745ac8a186122bd3f4aeaeb1d6cfa820251d2](https://github.com/webmachinelearning/webmcp/blob/6cd745ac8a186122bd3f4aeaeb1d6cfa820251d2/index.bs), the community draft dated 2026-11-02, inspected on 2026-11-07.

It retains the October draft's document receiver, registration lifecycle, annotations, events and optional object input. Tool definitions and discovered `RegisteredTool` dictionaries add optional `object outputSchema`. The new `valid-output-schema` rule shares the input-schema platform and opt-in JSON Schema 2020-12 checks. No schema is required, and callback results are not analyzed. `executeTool` still accepts a `RegisteredTool` dictionary with `name`, `description`, `window` and `origin`.

## chrome-2026-11-07

This profile pins Chromium at [36c121be58126ddbb0686965897b8c8ff9b246fb](https://chromium.googlesource.com/chromium/src/+/36c121be58126ddbb0686965897b8c8ff9b246fb), inspected on 2026-11-07. Its development version is 159.0.8149.0; the target date identifies this inspection, not a stable Chrome release. The contract comes from the [ModelContext IDL](https://chromium.googlesource.com/chromium/src/+/36c121be58126ddbb0686965897b8c8ff9b246fb/third_party/blink/renderer/core/script_tools/model_context.idl), [registration dictionary](https://chromium.googlesource.com/chromium/src/+/36c121be58126ddbb0686965897b8c8ff9b246fb/third_party/blink/renderer/core/script_tools/model_context_tool.idl) and [Tool IDL](https://chromium.googlesource.com/chromium/src/+/36c121be58126ddbb0686965897b8c8ff9b246fb/third_party/blink/renderer/core/script_tools/tool.idl).

Registration supports optional `outputSchema`, with the same checked schema boundaries as the November draft. Annotations, events, API options and optional object inputs retain October behavior.

The consumer contract differs: `getTools()` returns native `Tool` objects, and `executeTool()` requires one of these handles. A complete hand-written dictionary or `{ ...tool }` is insufficient because it lacks the native identity. `valid-registered-tool` rejects provably incompatible literals and copies instead of requiring dictionary fields. Unknown values are skipped; the plugin does not prove discovery provenance or handle freshness. Discovered `inputSchema`, `outputSchema` and `annotations` can be `null` when omitted at registration; the read-only attribute check uses `window` for this snapshot.

The pinned implementation also contains `resumeTool()` and `waitForToolsUntil()` behind separate experimental flags. These methods and their options are outside this profile's checked surface; selecting this target does not enable experimental API validation.

## Migrating to the November targets

The early November update changed the default to `draft-2026-11-02`. These migration details apply to the explicit `draft-2026-11-02` and `chrome-2026-11-07` targets.

- To keep the October API contract, pin `target: 'draft-2026-10-13'` in `createConfig` or `settings.webmcp.target`.
- November targets recognize optional `outputSchema`. Earlier targets continue to report it through `no-unknown-tool-properties`; `valid-output-schema` skips unsupported targets even when manually enabled.
- `valid-output-schema` is an error in both presets. Its default platform mode accepts omission/`undefined`, rejects fully known primitives/null and BigInt serialization failures, and skips dynamic schemas. JSON Schema 2020-12 validation is opt-in, just as for `valid-input-schema`.
- When migrating to `chrome-2026-11-07`, pass the original `Tool` from `getTools()` into `executeTool()`. The `draft-2026-11-02` target accepts complete dictionaries.

## draft-2026-10-13

This historical profile follows the [WebMCP specification at commit eada13b575187ba9a523adc0c52e294ebdb6b597](https://github.com/webmachinelearning/webmcp/blob/eada13b575187ba9a523adc0c52e294ebdb6b597/index.bs), dated 2026-10-13.

It retains the September draft's document receiver, required tool dictionaries, registration lifecycle and API options. `executeTool` accepts an optional object input; omission supplies an empty object. Discovered `inputSchema` values are objects. The annotation set adds the boolean `debugging` field, and ModelContext declares `toolchange`, `toolactivated` and `toolcancel` events.

## chrome-2026-10-14

This profile pins the [Chromium ModelContext IDL at c954af10a8f0a843f40f7999f2b46daccd35868e](https://chromium.googlesource.com/chromium/src/+/c954af10a8f0a843f40f7999f2b46daccd35868e/third_party/blink/renderer/core/script_tools/model_context.idl) and its [tool/annotation dictionaries](https://chromium.googlesource.com/chromium/src/+/c954af10a8f0a843f40f7999f2b46daccd35868e/third_party/blink/renderer/core/script_tools/model_context_tool.idl), inspected on 2026-10-14. The development snapshot reports Chromium 158.0.8104.0; the target date identifies this inspection, not a stable Chrome release.

The checked input, annotation and event contracts match `draft-2026-10-13`. In particular, `executeTool` accepts an optional object input and discovery returns schema objects. Return-value differences and discovery-result data flow are not analyzed by this release. The [Chrome imperative guide](https://developer.chrome.com/docs/ai/webmcp/imperative-api#execute_tool) documents the move away from JSON text input from Chrome 155.

## Migrating to the October targets

The October update changed the default target to `draft-2026-10-13`. The November update above supersedes that default; these migration differences still apply to explicit October targets. Explicit September targets retain their original semantics.

- To keep the September API contract, set `target: 'draft-2026-09-04'` in `createConfig`, or set `settings.webmcp.target` to that value.
- When migrating from `chrome-2026-09-01` to `chrome-2026-10-14`, pass an input object directly instead of serialized JSON text. Omit the second argument for tools with no inputs.
- October targets recognize `annotations.debugging` and the `toolactivated`/`toolcancel` events on `document.modelContext`. The September targets still report these as unknown.
- `require-explicit-annotations` accepts `debugging` in its `fields` option. It skips fields unsupported by the selected target, allowing a shared rule policy without requiring unsupported annotations on older targets. Its default fields are unchanged.

The `strict` preset checks `addEventListener` and `removeEventListener` calls. It also enables [no-misplaced-event-handlers](rules/no-misplaced-event-handlers.md) to flag legacy `window.ontoolactivated` and `window.ontoolcancel` assignments. The [Chrome declarative guide](https://developer.chrome.com/docs/ai/webmcp/declarative-api) documents their removal from Chrome 156.

## draft-2026-09-04

This historical profile follows the [WebMCP specification at commit 7b3f50f31848b529e69bedbbdf8da0edccba055f](https://github.com/webmachinelearning/webmcp/blob/7b3f50f31848b529e69bedbbdf8da0edccba055f/index.bs).

- `document.modelContext` provides `registerTool`, `getTools` and `executeTool`.
- Tool definitions require `name`, `description` and callable `execute`. `title`, `inputSchema` and `annotations` are optional.
- `executeTool` requires a RegisteredTool dictionary, including `name`, `description`, `window` and `origin`. Its input object is optional.
- Registration options are `exposedTo` and `signal`; discovery options are `fromOrigins`; execution options contain `signal`.
- Supported annotations are `readOnlyHint`, `untrustedContentHint` and `consequentialHint`.
- `provideContext`, `clearContext` and `unregisterTool` are removed methods.

The draft is a community proposal, not a W3C standard. Web IDL coercion matters: a non-string name is not automatically invalid, a synchronous callback is allowed, and annotation values are converted by truthiness. Quality rules describe authoring policies rather than claiming every warning causes a browser exception.

## chrome-2026-09-01

This profile combines the [Chrome imperative documentation dated 2026-09-01](https://developer.chrome.com/docs/ai/webmcp/imperative-api) with the explicitly inspected [Chromium ModelContext IDL at d9687b8cd9866b12d5c553630505fc5fb963f59d](https://chromium.googlesource.com/chromium/src/+/d9687b8cd9866b12d5c553630505fc5fb963f59d/third_party/blink/renderer/core/script_tools/model_context.idl).

The development snapshot reports Chromium 155.0.8044.0. It shares the modern document receiver, registration lifecycle, required dictionaries, events and options with the draft. Its consumer API requires a second `DOMString` JSON input argument, and discovery returns schema JSON text. The plugin checks the argument difference; discovery-result data flow is deferred.

```js
// draft-2026-09-04
await document.modelContext.executeTool(tool, { query: 'keyboard' })

// chrome-2026-09-01
await document.modelContext.executeTool(
  tool,
  JSON.stringify({ query: 'keyboard' }),
)
```

This profile does not select or claim support for a specific stable Chrome version. There is no `legacy-navigator` profile until a complete historical snapshot is specified and tested.

## Schema and origin references

- [JSON Schema 2020-12 validation vocabulary](https://json-schema.org/draft/2020-12/json-schema-validation.html): opt-in meta-schema validation. `required` does not need to be a subset of `properties`.
- [Web IDL ECMAScript bindings](https://webidl.spec.whatwg.org/#ecmascript-binding): dictionary, object, callback, boolean and sequence conversions.
- [Secure Contexts: potentially trustworthy origins](https://w3c.github.io/webappsec-secure-contexts/#is-origin-trustworthy): origin trust is environment-dependent; this release checks parseability, not a simplified HTTPS allowlist.
- [ESLint plugin documentation](https://eslint.org/docs/latest/extend/plugins): Flat Config plugin and preset contracts.

September sources were checked on 2026-09-07, October sources on 2026-10-14, November sources on 2026-11-07 and 2026-11-26, and December sources on 2026-12-13, 2026-12-19, 2026-12-25, 2026-12-29 and 2026-12-31. The package never fetches them while linting.
