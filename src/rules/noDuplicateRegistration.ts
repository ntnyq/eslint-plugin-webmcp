import type { TSESTree } from '@typescript-eslint/utils'
import {
  createRule,
  getAnalyzer,
  isCurrentCall,
  isSignalMissing,
  isValidToolName,
  readString,
  unwrap,
} from '../utils'

/**
 * Find repeated registrations with a known name and no prior cancellation.
 */
export const noDuplicateRegistration = createRule({
  name: 'no-duplicate-registration',
  meta: {
    type: 'problem',
    docs: {
      strict: 'warn',
      description: 'Avoid registering the same tool name twice in one block.',
    },
    schema: [],
    messages: {
      duplicate:
        'Duplicate registerTool() call for "{{name}}". The first call is on line {{line}}.',
    },
  },
  defaultOptions: [],
  create(context) {
    const analyzer = getAnalyzer(
      context.sourceCode,
      context.settings['webmcp'],
      'members',
    )

    /**
     * Compare direct sibling registrations within one statement list.
     *
     * @param block Program or block with its own registration history.
     * @returns Reports repeated names at the later registration site.
     */
    function checkBlock(
      block: TSESTree.Program | TSESTree.BlockStatement | TSESTree.StaticBlock,
    ) {
      const registrations = new Map<string, number>()

      for (const statement of block.body) {
        if (statement.type !== 'ExpressionStatement') {
          continue
        }

        const expression = unwrap(statement.expression)
        const node =
          expression.type === 'AwaitExpression'
            ? unwrap(expression.argument)
            : expression

        if (
          node.type !== 'CallExpression' ||
          node.optional ||
          (node.callee.type === 'MemberExpression' && node.callee.optional)
        ) {
          continue
        }

        const call = analyzer.identify(node)

        if (!call || call.method !== 'registerTool' || !isCurrentCall(call)) {
          continue
        }

        const name = readString(
          analyzer.source,
          call.tool?.properties.get('name')?.value,
        )

        if (!name || !isValidToolName(name)) {
          continue
        }

        const line = registrations.get(name)

        if (line !== undefined) {
          context.report({ node, messageId: 'duplicate', data: { name, line } })
        } else if (isSignalMissing(call, analyzer)) {
          registrations.set(name, node.loc.start.line)
        }
      }
    }

    return {
      Program: checkBlock,
      BlockStatement: checkBlock,
      StaticBlock: checkBlock,
    }
  },
})
