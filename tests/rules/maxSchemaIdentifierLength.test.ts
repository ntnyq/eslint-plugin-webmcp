import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'max-schema-identifier-length',
  rules['max-schema-identifier-length'],
  {
    valid: [
      "window.toolManager.registerTool({name:'search',execute, naturalLanguageProperties:{inputSchema:{properties:{query:{}},required:['query']}}})",
      "window.toolManager.registerTool({name:'search',execute, naturalLanguageProperties:{outputSchema:{examples:[{properties:{xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx:{}}}]}}})",
    ],
    invalid: [
      {
        code: "window.toolManager.registerTool({name:'search',execute, naturalLanguageProperties:{inputSchema:{required:['xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx']}}})",
        errors: [{ messageId: 'long' }],
      },
      {
        code: "window.toolManager.registerTool({name:'search',execute, naturalLanguageProperties:{outputSchema:{properties:{xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx:{}},$defs:{xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx:{}},definitions:{xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx:{}}}}})",
        errors: [
          { messageId: 'long' },
          { messageId: 'long' },
          { messageId: 'long' },
        ],
      },
      {
        code: "window.toolManager.registerTool({naturalLanguageProperties:{inputSchema:{required:['query']}}})",
        errors: [{ messageId: 'long' }],
        options: [{ max: 3 }],
      },
    ],
  },
)
