import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

createRuleTester('latest').run(
  'valid-execute-result',
  rules['valid-execute-result'],
  {
    valid: [
      'toolManager.registerTool({execute(){log();return Symbol()}})',
      'toolManager.registerTool({execute(){let value=Symbol();return value}})',
      'toolManager.registerTool({execute(){ "use strict"; return }})',
      'toolManager.registerTool({naturalLanguageProperties:{},execute:()=>({then:maybeThen,total:1n})})',
      'toolManager.registerTool({execute:()=>-1n})',
      'toolManager.registerTool({execute(){const obj={};obj.self=obj;return obj}})',
      'toolManager.registerTool({naturalLanguageProperties:{},execute(){const obj={};obj.self=obj;delete obj.self;return obj}})',

      'toolManager.registerTool({naturalLanguageProperties:{},execute:()=>({then(resolve){resolve(1)},total:1n})})',
      'toolManager.registerTool({naturalLanguageProperties:{},execute:()=>({toJSON:()=>42,total:1n})})',
      'function local(Symbol){toolManager.registerTool({execute:()=>Symbol()})}',
      'toolManager.registerTool({execute(){}})',

      "window.toolManager.registerTool({name:'search',naturalLanguageProperties:{description:'Search',inputSchema:{},outputSchema:{}},execute:async()=>({total:'100'})})",
      "window.toolManager.registerTool({name:'search',execute:()=>1n})",
      "window.toolManager.registerTool({name:'search',naturalLanguageProperties:{description:'Search',inputSchema:{},outputSchema:{}},execute:async()=>(undefined)})",
      "window.toolManager.registerTool({name:'search',naturalLanguageProperties:{description:'Search',inputSchema:{},outputSchema:{}},execute:async()=>({ignored:()=>{}})})",
      "window.toolManager.registerTool({name:'search',naturalLanguageProperties:{description:'Search',inputSchema:{},outputSchema:{}},execute:async()=>({toJSON:serialize,total:1n})})",
      "window.toolManager.registerTool({name:'search',naturalLanguageProperties:metadata,execute:()=>1n})",
      "window.toolManager.registerTool({name:'search',execute(){if(flag)return Symbol()}})",
      "window.toolManager.registerTool({name:'search',execute:()=>new Map()})",
      {
        code: "window.toolManager.registerTool({name:'search',naturalLanguageProperties:{description:'Search',inputSchema:{},outputSchema:{}},execute:async()=>({total:100n})})",
        settings: { webmcp: { target: 'draft-2026-12-18' } },
      },
    ],
    invalid: [
      {
        code: 'toolManager.registerTool({execute(){ "use strict"; const result=Symbol(); return result }})',
        errors: [{ messageId: 'clone' }],
      },
      {
        code: 'toolManager.registerTool({naturalLanguageProperties:{},execute:()=>({then:!flag,toJSON:`id-${id}`,total:1n})})',
        errors: [{ messageId: 'json' }],
      },
      {
        code: 'toolManager.registerTool({naturalLanguageProperties:{},execute:()=>({total:-1n})})',
        errors: [{ messageId: 'json' }],
      },
      {
        code: 'toolManager.registerTool({naturalLanguageProperties:{},execute(){const obj={};obj.self=obj;return obj}})',
        errors: [{ messageId: 'json' }],
      },
      {
        code: 'toolManager.registerTool({naturalLanguageProperties:{},execute(){const count=1n;return {count}}})',
        errors: [{ messageId: 'json' }],
      },

      {
        code: 'toolManager.registerTool({naturalLanguageProperties:{},execute:()=>({toJSON:()=>({total:1n})})})',
        errors: [{ messageId: 'json' }],
      },
      {
        code: 'toolManager.registerTool({naturalLanguageProperties:{},execute:()=>({toJSON(){}})})',
        errors: [{ messageId: 'json' }],
      },

      {
        code: "window.toolManager.registerTool({name:'search',naturalLanguageProperties:{description:'Search',inputSchema:{},outputSchema:{}},execute:async()=>({total:100n})})",
        errors: [{ messageId: 'json' }],
      },
      {
        code: "window.toolManager.registerTool({name:'search',execute(){return ()=>{}}})",
        errors: [{ messageId: 'clone' }],
      },
      {
        code: "window.toolManager.registerTool({name:'search',execute:()=>({nested:[Symbol()]})})",
        errors: [{ messageId: 'clone' }],
      },
      {
        code: "window.toolManager.registerTool({name:'search',naturalLanguageProperties:{description:'Search',inputSchema:{},outputSchema:{}},execute:async()=>(Symbol())})",
        errors: [{ messageId: 'json' }],
      },
    ],
  },
)
