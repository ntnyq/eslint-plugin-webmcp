import { LEGACY_METHODS } from '../constants'
import { createApiRule, isNativeMethod } from '../utils'

/**
 * Report recognized WebMCP methods called after losing their native
 * receiver.
 */
export const noUnboundApiCall = createApiRule({
  name: 'no-unbound-api-call',
  description: 'Keep the native WebMCP receiver when calling its methods.',
  recommended: 'error',
  defaultOptions: [],
  messages: {
    unbound:
      'Call {{method}} on its native receiver, or explicitly bind the method to that receiver.',
  },
  check(call, _analyzer, context) {
    if (
      isNativeMethod(call) &&
      !call.bound &&
      (call.expectedReceiver === call.receiver ||
        call.receiver === 'navigator' ||
        LEGACY_METHODS.includes(call.method))
    ) {
      context.report({
        node: call.node.callee,
        messageId: 'unbound',
        data: { method: call.method },
      })
    }
  },
})
