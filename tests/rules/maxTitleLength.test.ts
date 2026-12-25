import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run('max-title-length', rules['max-title-length'], {
  valid: [
    "window.toolManager.registerTool({name:'search',execute, naturalLanguageProperties:{title:'Search',inputSchema:{title:'Query'}}})",
    "window.toolManager.registerTool({name:'search',execute, naturalLanguageProperties:{title:'😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀'}})",
    "window.toolManager.registerTool({name:'search',execute, naturalLanguageProperties:{inputSchema:{toJSON:serialize,title:'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'}}})",
  ],
  invalid: [
    {
      code: "window.toolManager.registerTool({name:'search',execute, naturalLanguageProperties:{title:'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'}})",
      errors: [{ messageId: 'long' }],
    },
    {
      code: "window.toolManager.registerTool({name:'search',execute, naturalLanguageProperties:{outputSchema:{oneOf:[{title:'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'}]}}})",
      errors: [{ messageId: 'long' }],
    },
    {
      code: "window.toolManager.registerTool({naturalLanguageProperties:{inputSchema:{title:'Query'}}})",
      errors: [{ messageId: 'long' }],
      options: [{ schema: 3, tool: 5 }],
    },
  ],
})
