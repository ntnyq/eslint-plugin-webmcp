# Implementation scope and remaining design

The plugin implements [47 rules](../rules/index.md). Of the 46 original candidates, 28 are implemented. The additional rules cover output schemas, browser agent metadata event handlers, ToolSource discovery, result serialization, composition, metadata limits, registration and execution options, readiness and origin lists.

The remaining 18 candidates are deferred.

| Area                            | Deferred rules                                                                                                                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Feature detection and lifecycle | `prefer-feature-detection`                                                                                                                                                                                          |
| Cross-domain semantic checks    | `no-schema-execute-mismatch`, `no-readonly-write`                                                                                                                                                                   |
| Discovery data flow             | `no-incompatible-tool-schema-use`                                                                                                                                                                                   |
| Schema quality                  | `no-contradictory-schema-constraints`, `valid-schema-examples`, `require-input-bounds`                                                                                                                              |
| Declarative structure           | `declarative-valid-tool`, `declarative-valid-attribute-placement`, `declarative-control-name`, `declarative-valid-parameter-shape`, `declarative-valid-toolautosubmit`                                              |
| Declarative submission          | `declarative-require-agent-guard`, `declarative-require-prevent-default`, `declarative-no-late-respond-with`, `declarative-no-native-submit`, `declarative-no-unknown-tool-attributes`, `declarative-no-autosubmit` |

Before adding declarative rules, implement and verify separate HTML, JSX and Vue adapters against a dated Chrome implementation, with a separate opt-in configuration. The draft removed its declarative API placeholder on 2026-10-08 ([upstream PR #338](https://github.com/webmachinelearning/webmcp/pull/338)); Chrome still documents the feature. Declarative rules must not be presented as a shared draft requirement. Before adding type-based rules, define an explicit type-checked preset and require parser services. The current lifecycle and discovery checks follow the [static analysis contract](../analysis.md). Extending them across branches or asynchronous callbacks requires additional control-flow analysis.

Future improvements to existing rules can include safely analyzing shared immutable definitions, bound registration calls, registration signal cancellation in straight-line code and additional wrapper import forms. These must add false-positive regression tests before broadening the default presets.
