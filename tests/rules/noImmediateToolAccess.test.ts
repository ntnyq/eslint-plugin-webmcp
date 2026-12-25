import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'no-immediate-tool-access',
  rules['no-immediate-tool-access'],
  {
    valid: [
      'const source=new ToolSource(window);ready && await delay();source.tools[0]',
      'const source = new ToolSource(window)\nsource.onchange=()=>render(source.tools[0])',
      'const source = new ToolSource(window)\nsource.tools.length',
      'const source = new ToolSource(window)\nawait ready;source.tools.at(0)',
      'const source = new ToolSource(window)\nif(ready)source.tools[0]',
      'const source = new ToolSource(window)\nconst later=()=>source.tools[0]',
      {
        code: 'const source = new ToolSource(window)\nconst [tool]=source.tools',
        settings: { webmcp: { target: 'draft-2026-12-18' } },
      },
    ],
    invalid: [
      {
        code: 'const pick = () => new ToolSource(window).tools.at(0)',
        errors: [{ messageId: 'early' }],
      },
      {
        code: "const source=new ToolSource(window); log('await');await source.tools[0].execute()",
        errors: [{ messageId: 'early' }],
      },

      {
        code: 'const source = new ToolSource(window)\nconst [tool]=source.tools',
        errors: [{ messageId: 'early' }],
      },
      {
        code: 'new ToolSource(window).tools.find(matches)',
        errors: [{ messageId: 'early' }],
      },
      {
        code: 'const source = new ToolSource(window)\nconst {tools}=source;tools[0]',
        errors: [{ messageId: 'early' }],
      },
    ],
  },
)
