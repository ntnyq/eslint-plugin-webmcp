import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'no-stale-tool-list',
  rules['no-stale-tool-list'],
  {
    valid: [
      'const source=new ToolSource(window); const list=source.tools; source.onchange=()=>{type List=typeof list}',
      'const source = new ToolSource(window)\nsource.onchange=()=>render(source.tools)',
      'const source = new ToolSource(window)\nconst old=source.tools; const other=new ToolSource(window);other.onchange=()=>render(old)',
      'const source = new ToolSource(window)\nsource.onchange=()=>{const list=source.tools;render(list)}',
      {
        code: 'const source = new ToolSource(window)\nconst {tools}=source\nsource.onchange=()=>render(tools)',
        settings: { webmcp: { target: 'draft-2026-12-18' } },
      },
    ],
    invalid: [
      {
        code: 'const source = new ToolSource(window)\nconst {tools}=source\nsource.onchange=()=>render(tools)',
        errors: [{ messageId: 'stale' }],
      },
      {
        code: "const source = new ToolSource(window)\nconst alias=source;const list=alias.tools;source.addEventListener('change',()=>render(list))",
        errors: [{ messageId: 'stale' }],
      },
    ],
  },
)
