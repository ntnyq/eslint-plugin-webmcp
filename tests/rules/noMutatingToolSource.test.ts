import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'no-mutating-tool-source',
  rules['no-mutating-tool-source'],
  {
    valid: [
      'const source = new ToolSource(window)\nconst sorted=[...source.tools].sort(compare)',
      'const source = new ToolSource(window)\nsource.tools.toSorted(compare)',
      'const source = new ToolSource(window)\nsource.onchange=refresh',
      'other.tools.reverse()',
      {
        code: 'const source = new ToolSource(window)\nsource.tools.sort(compare)',
        settings: { webmcp: { target: 'draft-2026-12-18' } },
      },
    ],
    invalid: [
      {
        code: 'const source = new ToolSource(window)\nsource.tools.sort(compare)',
        errors: [{ messageId: 'frozen' }],
      },
      {
        code: 'const source = new ToolSource(window)\nsource.tools=[]',
        errors: [{ messageId: 'readonly' }],
      },
      {
        code: 'const source = new ToolSource(window)\ndelete source.source',
        errors: [{ messageId: 'readonly' }],
      },
      {
        code: 'const source = new ToolSource(window)\nconst {tools}=source;tools.length=0; tools.push(tool);tools[0]=tool',
        errors: [
          { messageId: 'frozen' },
          { messageId: 'frozen' },
          { messageId: 'frozen' },
        ],
      },
    ],
  },
)
