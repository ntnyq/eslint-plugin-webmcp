# Static analysis contract

The shared analyzer identifies API calls before any rule inspects fields. An arbitrary `server.registerTool()` method is outside the plugin's scope. A local `ToolSource`, `toolManager`, `document`, `window`, `globalThis`, `navigator`, `AbortController` or `AbortSignal` value binding overrides its global name. TypeScript interfaces, type aliases and type-only imports leave the enclosing value binding visible.

## Supported syntax

- Direct document receivers and static computed member names. The December 18 draft and all `ToolSource` targets also recognize `window.toolManager`, `globalThis.toolManager`, the bare global `toolManager` and direct const destructuring from either global object.
- On those targets, registration metadata is read only inside `naturalLanguageProperties`. The same rule applies to configured definition wrappers. Missing or unknown metadata does not trigger title or annotation requirements.
- On `draft-2026-12-29` and `chrome-2026-12-24`, registration checks read origins and cancellation from the tool definition. A second argument never supplies fields or overrides inline values. Other targets read registration options from the second argument.
- Computed member and dictionary keys support primitive expressions such as `["register" + "Tool"]` and interpolated templates with literal substitutions. Key evaluation does not follow variable bindings or invoke functions.
- Optional chaining, non-null assertions, `as`, angle-bracket assertions and `satisfies` wrappers.
- Same-execution-scope const receiver aliases with no mutation or escape. For call analysis, property writes invalidate these aliases, including destructuring assignments, loop assignment targets and TypeScript-wrapped targets; ordinary member reads do not.
- Const tool/schema/value aliases with no reassignment; object aliases require a single read, no exports and no cross-function access.
- Static strings, substitution-free templates, literals, arrays, object literals and simple numeric unary expressions, including negated BigInt literals. Other value expressions and calls remain unknown. Callability checks can still rule out functions for interpolated strings, unary results such as `typeof callback`, and statically evaluated binary expressions.
- Known object spreads and last-property-wins behavior. Unknown spreads/computed keys invalidate fields before them. Explicit properties after them remain known; absent fields remain unknown.
- Direct, const-extracted, destructured and sequence-extracted API methods for the unbound-call rule. Explicit `call`, `apply` and `bind` forms are not treated as unbound calls; tool definitions passed through those forms are currently skipped.
- `waitForToolsUntil()` is recognized for the late November and December targets. Analysis checks argument presence and the receiver. [no-misused-wait-for-tools-until](rules/no-misused-wait-for-tools-until.md) checks direct awaits and Promise method calls on the result. Promise settlement and browser readiness are handled at runtime.
- Named import wrappers identified by the configured source module and imported name.

## Conservative skips

Getters, setters and `__proto__` keys can change dictionary conversion behavior and cause the containing object to be skipped. Imported data, shared mutable objects, closures, runtime factories, custom class instances and dynamic keys are not evaluated. Invalid or unresolved facts never become missing properties.

Object facts distinguish a known node, a provably absent field, and an unknown field. Statically known `undefined` remains distinct from unknown; required dictionary members set to `undefined` are reported. Duplicate explicit properties use the last value.

Required tool dictionary checks also recognize array literals and safe const array aliases as missing named required members, regardless of their elements. This does not change the platform schema rules, where arrays remain objects. Mutable, shared and escaped aliases retain the usual conservative skips.

Platform globals are assumed not to be monkey-patched or affected by prototype pollution. The analyzer does not prove effects of external code. Conservative alias restrictions may intentionally skip correct or incorrect code that a fuller data-flow analysis could understand.

## JSON serialization

On all `ToolSource` targets, a discovered handle does not reveal the registration metadata statically. The analyzer rejects primitive inputs and skips BigInt inside objects because structured clone supports it. A visible object method `toJSON` returning a primitive or an object containing BigInt fails both paths. JSON requires an object or array and structured clone cannot copy the enumerable function. Schema checks always use JSON.

On December targets, the schema rules and `no-incompatible-execute-arguments` inspect the root object's final `toJSON` property. A synchronous method, function expression or arrow can supply a statically readable replacement via an expression body or a single return. An empty body or bare return produces `undefined`. Primitives, including `null` and `undefined`, cannot produce the required JSON object or array. A known BigInt inside an object or array also prevents serialization.

The analyzer never calls a serializer. It skips async functions, generators, complex parameters, control flow, dynamic returns and unresolved overrides. The object requirement applies only to the root. Nested serializers remain unknown. Earlier targets skip custom serializers and retain their original execution input checks.

[valid-execute-result](rules/valid-execute-result.md) selects JSON for a known metadata dictionary and structured cloning for absent or explicitly undefined metadata. It inspects expression-bodied arrows, final returns following directives and local constants and simple self-references, including async callbacks. A JSON callback returning undefined yields null, while a root serializer returning undefined fails. Unknown metadata, unresolved thenables, dynamic serializers and complex control flow are skipped. The rule does not compare values to output schemas.

## Schema checks

The input and output schema rules share the same validator. Output schemas are checked by November and December targets. Both schemas are required inside a supplied `naturalLanguageProperties` dictionary on the December 18 draft and all `ToolSource` targets. Earlier targets allow omission. Callback results are not inferred or checked against them. Platform mode checks fully statically readable values: a provided primitive/null schema is invalid, and BigInt within a serializable static object causes JSON serialization failure. `undefined` is treated as omission. Dynamic subtrees, cycles, accessors, functions and `toJSON` methods are not executed or fully modeled; unknown schemas are skipped. Arrays are objects at the platform layer.

JSON Schema mode additionally validates the actual JSON representation with Ajv's 2020-12 meta-schema. There is no compilation of user schemas, remote `$ref` resolution, user format execution, input validation or claim that every contradictory schema is detected. Other declared dialects are skipped; formats and custom keywords are not rejected. Parameter-description traversal visits schema keywords only, not data inside defaults, examples or enums. Schema branches and property maps with a potentially callable `toJSON` are skipped, including unknown spreads that could supply it. A provably non-callable `toJSON` does not block traversal. Unaffected sibling branches remain analyzable. Parameter definitions using `$ref` or `$dynamicRef` are not assumed to lack descriptions.

## Consumer tool arguments

On all `ToolSource` targets, the analyzer traces `tool.execute(input, options)` to handles from `ToolSource.tools`. It recognizes global, `window` and `globalThis` constructors, safe const aliases, and sources captured by change callbacks. It also follows `find()`, `findLast()` and `at()` on the frozen array. Assigning `onchange` preserves source recognition. On `draft-2026-12-18`, it recognizes `tool.execute(input, options)` through a bound, awaited `document.modelContext.getTools()` call. It follows direct const array destructuring, static numeric indices, `for (const tool of ...)` bindings and safe local aliases. A historical `getTools()` result stored in a variable must have a single read. The frozen `ToolSource.tools` array supports repeated reads through const bindings. Assignments, escaped handles, destructuring defaults, arbitrary factories and unrelated `execute()` calls are skipped. The analyzer does not infer a tool from its variable name or TypeScript type. Truthiness checks and equality comparisons against null or the global `undefined` preserve handle recognition. It checks the first argument as input and the second as options. The rule `valid-registered-tool` applies only to earlier targets.

September and October targets and `draft-2026-11-02` inspect `RegisteredTool` dictionaries. Other targets with `executeTool()` require the native `Tool` interface. Literals and object copies are rejected even when their dictionary fields cannot be read. No accessor or spread is executed to reach this conclusion. Safe const aliases and TypeScript wrappers are resolved using the same ownership limits as other values. Unresolved handles and arbitrary calls remain unknown; the argument check skips native branding of unknown objects and handle freshness.

## Discovery lifetime

[no-immediate-tool-access](rules/no-immediate-tool-access.md) checks synchronous lookups in a single statement list. An intervening suspension or control flow ends the check. A delay alone does not establish readiness. [no-stale-tool-list](rules/no-stale-tool-list.md) compares the construction sites of the listener receiver and a captured array. Inline change handlers should read the current array on each event. Copies and unrelated sources are skipped.

[no-preaborted-tool-source-signal](rules/no-preaborted-tool-source-signal.md) recognizes direct aborted signals and simple same-block controller cancellation before construction. [prefer-tool-source-signal](rules/prefer-tool-source-signal.md) checks presence only. Neither rule infers disposal timing.

## Registration and member writes

[no-duplicate-registration](rules/no-duplicate-registration.md) compares direct registration statements with matching static names within a single statement list. It tracks earlier calls only when no cancellation signal can be supplied. A definition wrapper alone never registers a name. The check keeps separate histories for each block and file.

The member checks follow local const aliases across writes to known event handlers and read-only Tool attributes. Assigning a method or writing an unknown key invalidates the alias. Reassignment of the binding itself, escapes and cross-function alias uses other than captured sources remain unsupported. This separate analysis preserves the alias restrictions for API calls. [no-misplaced-event-handlers](rules/no-misplaced-event-handlers.md) checks known event handler properties. [no-mutating-discovered-tool](rules/no-mutating-discovered-tool.md) uses the discovery patterns above on all native Tool targets and checks only top-level read-only attributes.

[prefer-execution-signal](rules/prefer-execution-signal.md) checks target-specific execution options. [prefer-registration-signal](rules/prefer-registration-signal.md) follows the selected registration dictionary. Signal presence checks distinguish a known omission from dynamic options or a spread that could supply a signal.

[no-preaborted-execution-signal](rules/no-preaborted-execution-signal.md) shares the discovery signal checks. [no-misplaced-execution-options](rules/no-misplaced-execution-options.md) checks a single complete input object with only a recognizable native signal. It skips unknown factories and additional fields.

[no-duplicate-origins](rules/no-duplicate-origins.md) compares normalized non-opaque URL origins within each list. Unknown entries do not hide duplicates among visible entries.

## Performance and safety

Analysis is cached per SourceCode, target, wrapper configuration, analysis mode and call node using weak maps. Each variable’s reassignment and read information is computed once. Receiver safety is cached separately for each analyzer. Traversals have depth, property-count and value-node limits; over-budget analysis becomes unknown. No cross-file registry or mutable global tool-name set is used. A file's diagnostics do not depend on the order of prior linted files.

The plugin does not execute tool callbacks, imported modules, factories or getters; open network connections; rename tools; invent descriptions; change origins; or infer security from annotations. It performs no automatic fixes or suggestions with edits.
