import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'valid-tool-source',
  rules['valid-tool-source'],
  {
    valid: [
      'function local(ToolSource){ type ToolSource = unknown; new ToolSource() }',
      'function outer(ToolSource){ function inner(){interface ToolSource {} new ToolSource()} }',
      'class ToolSource {} new ToolSource()',
      'import {ToolSource} from "local"; new ToolSource()',
      'new ToolSource(window)',
      'new ToolSource(iframe.contentWindow)',
      'new ToolSource(...args)',
      'function local(ToolSource){ToolSource(null)}',
      'new ToolSource(candidate)',
      {
        code: 'new ToolSource(document)',
        settings: { webmcp: { target: 'draft-2026-12-18' } },
      },
    ],
    invalid: [
      ...[
        'interface ToolSource {}',
        'type ToolSource = unknown',
        'import type {ToolSource} from "types"',
        'import {type ToolSource} from "types"',
      ].map(declaration => ({
        code: declaration + '; new ToolSource()',
        errors: [{ messageId: 'window' as const }],
      })),
      { code: 'new ToolSource(document)', errors: [{ messageId: 'window' }] },
      { code: 'new ToolSource()', errors: [{ messageId: 'window' }] },
      {
        code: 'const S=window.ToolSource; S(window)',
        errors: [{ messageId: 'construct' }],
      },
      {
        code: 'new globalThis.ToolSource(null)',
        errors: [{ messageId: 'window' }],
      },
      { code: "new ToolSource('url')", errors: [{ messageId: 'window' }] },
    ],
  },
)
