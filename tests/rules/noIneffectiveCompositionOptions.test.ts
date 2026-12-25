import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'no-ineffective-composition-options',
  rules['no-ineffective-composition-options'],
  {
    valid: [
      "window.toolManager.registerTool({name:'search',execute},{exposedToOrigins:['https://app.example']})",
      "toolManager.registerTool({execute,...tool},{composedUnderAncestorOrigins:['https://app.example']})",
      "toolManager.registerTool({execute,naturalLanguageProperties:meta},{composedUnderAncestorOrigins:['https://app.example']})",
      {
        code: "window.toolManager.registerTool({name:'search',execute},{composedUnderAncestorOrigins:['https://app.example']})",
        settings: { webmcp: { target: 'draft-2026-12-18' } },
      },
    ],
    invalid: [
      {
        code: "window.toolManager.registerTool({name:'search',execute},{composedUnderAncestorOrigins:['https://app.example']})",
        errors: [{ messageId: 'ineffective' }],
      },
      {
        code: "toolManager.registerTool({naturalLanguageProperties:undefined},{composedUnderAncestorOrigins:['https://app.example']})",
        errors: [{ messageId: 'ineffective' }],
      },
    ],
  },
)
