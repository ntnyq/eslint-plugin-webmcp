import type { Rule } from 'eslint'
import { Linter } from 'eslint'
import { expect, it, vi } from 'vitest'
import { createConfig } from '../src'

it('bounds reference scans independently of the number of calls on a binding', () => {
  let scans = 0
  const count: Rule.RuleModule = {
    create(context) {
      return {
        Program(node) {
          for (const variable of context.sourceCode.getScope(node)
            .childScopes[0]!.variables) {
            const ref = variable.references[0]!

            for (const method of ['isWrite', 'isRead'] as const) {
              const original = ref[method].bind(ref)

              vi.spyOn(ref, method).mockImplementation(() => {
                scans++

                return original()
              })
            }
          }
        },
      }
    },
  }
  const probe: Linter.Config = {
    plugins: { probe: { rules: { count } } },
    rules: { 'probe/count': 'error' },
  }
  const code =
    'const client=makeClient();const read=client.read;' +
    'client.read();read();'.repeat(100)

  expect(
    new Linter().verify(code, [probe, createConfig({ preset: 'strict' })]),
  ).toEqual([])
  expect(scans).toBeGreaterThan(0)
  expect(scans).toBeLessThan(20)
})
