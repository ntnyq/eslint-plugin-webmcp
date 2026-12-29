# no-duplicate-origins

Avoid duplicate origins in a single list.

Recommended: **—**. Strict: **warn**. No automatic fix.

The rule compares each static URL's normalized `origin`. Host case, default ports, paths, queries and fragments do not distinguish origins. Each repeated entry after the first is reported separately.

The rule checks `exposedToOrigins`, `composedUnderAncestorOrigins`, historical `exposedTo` and discovery's `fromOrigins` independently. It skips dynamic entries, spreads inside arrays, wildcards, invalid URLs and opaque origins. See [valid-origin-list](valid-origin-list.md) for syntax checks.

## Incorrect

```js
new ToolSource(window, {
  fromOrigins: ['https://example.com', 'https://EXAMPLE.com:443'],
})
```

## Correct

```js
new ToolSource(window, { fromOrigins: ['https://example.com'] })
```

## Configuration

```js
'webmcp/no-duplicate-origins': 'warn'
```

This rule has no options.

See [static analysis](../analysis.md) and [API targets](../targets.md).
