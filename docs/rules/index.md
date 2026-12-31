# Rules

47 implemented rules. `strict` includes all recommended rules. A dash means disabled by that preset.

| Rule                                                                            | Recommended | Strict | Purpose                                                                     |
| ------------------------------------------------------------------------------- | ----------- | ------ | --------------------------------------------------------------------------- |
| [require-tool-properties](./require-tool-properties.md)                         | error       | error  | Require the mandatory tool definition fields.                               |
| [valid-tool-name](./valid-tool-name.md)                                         | error       | error  | Validate static tool names against the target API.                          |
| [valid-execute](./valid-execute.md)                                             | error       | error  | Reject definitely non-callable execute values.                              |
| [no-empty-description](./no-empty-description.md)                               | warn        | warn   | Require nonempty, non-whitespace tool descriptions.                         |
| [no-unsupported-api](./no-unsupported-api.md)                                   | error       | error  | Report legacy WebMCP entry points and removed methods.                      |
| [no-unbound-api-call](./no-unbound-api-call.md)                                 | error       | error  | Keep the native WebMCP receiver when calling its methods.                   |
| [valid-input-schema](./valid-input-schema.md)                                   | error       | error  | Check platform schema boundaries and optionally JSON Schema 2020-12 syntax. |
| [valid-output-schema](./valid-output-schema.md)                                 | error       | error  | Check platform schema boundaries and optionally JSON Schema 2020-12 syntax. |
| [no-incompatible-execute-arguments](./no-incompatible-execute-arguments.md)     | error       | error  | Use the execution input representation required by the target.              |
| [prefer-parameter-descriptions](./prefer-parameter-descriptions.md)             | —           | warn   | Describe statically known input parameters.                                 |
| [no-unknown-tool-properties](./no-unknown-tool-properties.md)                   | —           | warn   | Catch unrecognized tool definition properties.                              |
| [valid-annotations](./valid-annotations.md)                                     | —           | warn   | Use supported annotation names and values.                                  |
| [require-api-arguments](./require-api-arguments.md)                             | error       | error  | Require mandatory WebMCP call arguments.                                    |
| [no-ignored-registration-options](./no-ignored-registration-options.md)         | error       | error  | Report ignored registration options passed as a second argument.            |
| [no-unknown-api-options](./no-unknown-api-options.md)                           | —           | warn   | Catch unrecognized or misplaced API options.                                |
| [valid-abort-signal](./valid-abort-signal.md)                                   | error       | error  | Reject values that are definitely not AbortSignals.                         |
| [valid-origin-list](./valid-origin-list.md)                                     | error       | error  | Validate known origin lists and absolute URL strings.                       |
| [prefer-canonical-origin](./prefer-canonical-origin.md)                         | —           | warn   | Make origin-wide exposure explicit in URL options.                          |
| [no-preaborted-registration-signal](./no-preaborted-registration-signal.md)     | —           | warn   | Avoid registering with an already-aborted signal.                           |
| [valid-registered-tool](./valid-registered-tool.md)                             | error       | error  | Validate executeTool dictionaries or native Tool arguments by target.       |
| [no-unknown-model-context-events](./no-unknown-model-context-events.md)         | —           | warn   | Catch unrecognized native WebMCP event names.                               |
| [prefer-tool-title](./prefer-tool-title.md)                                     | —           | —      | Opt into human-readable tool titles.                                        |
| [max-description-length](./max-description-length.md)                           | —           | —      | Apply configurable Unicode code-point budgets to descriptions.              |
| [no-placeholder-description](./no-placeholder-description.md)                   | —           | warn   | Replace complete placeholder descriptions with useful text.                 |
| [tool-name-convention](./tool-name-convention.md)                               | —           | —      | Apply a project-specific naming convention to valid tool names.             |
| [require-explicit-annotations](./require-explicit-annotations.md)               | —           | —      | Require explicit evaluation of configured tool hints.                       |
| [require-natural-language-properties](./require-natural-language-properties.md) | —           | —      | Require tool metadata for browser agent access.                             |
| [no-duplicate-registration](./no-duplicate-registration.md)                     | —           | warn   | Catch repeated registrations of one tool name in the same block.            |
| [no-misplaced-event-handlers](./no-misplaced-event-handlers.md)                 | —           | warn   | Assign WebMCP handler properties to the correct receiver.                   |
| [no-mutating-discovered-tool](./no-mutating-discovered-tool.md)                 | error       | error  | Keep native Tool attributes read-only.                                      |
| [prefer-execution-signal](./prefer-execution-signal.md)                         | —           | —      | Supply an AbortSignal when executing a tool.                                |
| [valid-tool-source](./valid-tool-source.md)                                     | error       | error  | Construct ToolSource with a window.                                         |
| [no-immediate-tool-access](./no-immediate-tool-access.md)                       | —           | warn   | Wait for discovery before accessing tools.                                  |
| [no-mutating-tool-source](./no-mutating-tool-source.md)                         | error       | error  | Preserve read-only attributes and frozen lists.                             |
| [no-preaborted-tool-source-signal](./no-preaborted-tool-source-signal.md)       | error       | error  | Start discovery with a live signal.                                         |
| [no-unconstructible-webmcp-objects](./no-unconstructible-webmcp-objects.md)     | error       | error  | Use browser-provided WebMCP instances.                                      |
| [no-stale-tool-list](./no-stale-tool-list.md)                                   | —           | warn   | Read fresh lists in change handlers.                                        |
| [valid-execute-result](./valid-execute-result.md)                               | error       | error  | Check serialization of execute results.                                     |
| [prefer-tool-source-signal](./prefer-tool-source-signal.md)                     | —           | —      | Provide a discovery cancellation signal.                                    |
| [no-ineffective-composition-options](./no-ineffective-composition-options.md)   | —           | warn   | Reserve ancestor composition for agent tools.                               |
| [max-title-length](./max-title-length.md)                                       | —           | —      | Limit tool and schema titles.                                               |
| [max-schema-identifier-length](./max-schema-identifier-length.md)               | —           | —      | Limit schema identifier lengths.                                            |
| [no-duplicate-origins](./no-duplicate-origins.md)                               | —           | warn   | Avoid duplicate origins in a single list.                                   |
| [no-misplaced-execution-options](./no-misplaced-execution-options.md)           | —           | warn   | Pass cancellation options after the tool input.                             |
| [no-misused-wait-for-tools-until](./no-misused-wait-for-tools-until.md)         | —           | warn   | Wait for the promise supplied to waitForToolsUntil().                       |
| [no-preaborted-execution-signal](./no-preaborted-execution-signal.md)           | error       | error  | Execute a tool with a live signal.                                          |
| [prefer-registration-signal](./prefer-registration-signal.md)                   | —           | —      | Supply an AbortSignal when registering a tool.                              |
