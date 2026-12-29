import { rules } from '../../src/rules'
import { createRuleTester } from '../helpers'

const tester = createRuleTester()

tester.run('no-unbound-api-call', rules['no-unbound-api-call'], {
  valid: [
    'document.modelContext.registerTool(tool)',
    'const context = document.modelContext; context.registerTool(tool)',
    'const register = document.modelContext.registerTool.bind(document.modelContext); register(tool)',
    'document.modelContext.registerTool.call(document.modelContext, tool)',
    'document.modelContext.registerTool.apply(document.modelContext, [tool])',
    'const { registerTool } = custom; registerTool(tool)',
    'let register = document.modelContext.registerTool; register = custom; register(tool)',
  ],
  invalid: [
    {
      code: 'const register = document.modelContext.registerTool; register(tool); register(other)',
      errors: [{ messageId: 'unbound' }, { messageId: 'unbound' }],
    },
    {
      code: 'const register = document.modelContext.registerTool; register(tool)',
      errors: [{ messageId: 'unbound' }],
    },
    {
      code: 'const { registerTool } = document.modelContext; registerTool(tool)',
      errors: [{ messageId: 'unbound' }],
    },
    {
      code: 'const { registerTool: register } = document.modelContext; register(tool)',
      errors: [{ messageId: 'unbound' }],
    },
    {
      code: "const { ['getTools']: get } = document.modelContext; get()",
      errors: [{ messageId: 'unbound' }],
    },
    {
      code: '(0, document.modelContext.registerTool)(tool)',
      errors: [{ messageId: 'unbound' }],
    },
  ],
})

createRuleTester('latest').run('event methods', rules['no-unbound-api-call'], {
  valid: [
    'const s=new ToolSource(window); s.addEventListener("change",fn)',
    'const s=new ToolSource(window); const listen=s.addEventListener.bind(s);listen("change",fn)',
    'const s=new ToolSource(window);s.dispatchEvent.call(s,event); s.removeEventListener.apply(s,args)',
    'const {addEventListener}=other;addEventListener("change",fn)',
    'const {dispatchEvent}=toolManager;dispatchEvent(event)',
    {
      code: 'const {dispatchEvent}=new ToolSource(window); dispatchEvent(event)',
      settings: { webmcp: { target: 'draft-2026-12-18' } },
    },
  ],
  invalid: [
    ...[
      'const s=new ToolSource(window); const listen=s.addEventListener;listen("change",fn)',
      'const {removeEventListener}=new ToolSource(window); removeEventListener("change",fn)',
      '(0,new ToolSource(window).dispatchEvent)(event)',
    ].map(code => ({ code, errors: [{ messageId: 'unbound' as const }] })),
    {
      code: 'const {dispatchEvent}=toolManager;dispatchEvent(event)',
      settings: { webmcp: { target: 'draft-2026-12-18' } },
      errors: [{ messageId: 'unbound' }],
    },
    {
      code: 'const {addEventListener}=document.modelContext;addEventListener("toolchange",fn)',
      settings: { webmcp: { target: 'draft-2026-12-10' } },
      errors: [{ messageId: 'unbound' }],
    },
  ],
})
