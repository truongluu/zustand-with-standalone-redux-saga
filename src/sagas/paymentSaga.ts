import { call, cancel, fork, put, take, takeLatest } from 'redux-saga/effects'
import { paymentApi } from '../api/paymentApi'
import { PAYMENT_ACTIONS, type PaymentAction } from '../store/actionTypes'
import { retrySaga, withTimeout } from '../saga/errorHandling'

function* handlePaymentRequest(action: Extract<PaymentAction, { type: typeof PAYMENT_ACTIONS.REQUEST }>) {
  try {
    // Notify that payment is processing (store will react to this)
    yield put({ type: PAYMENT_ACTIONS.PROCESSING, payload: { amount: action.payload.amount } })
    
    // Call the payment API with retry and timeout
    const response: Awaited<ReturnType<typeof paymentApi.processPayment>> = yield call(
      retrySaga,
      function* () {
        return yield call(
          withTimeout,
          function* () {
            return yield call(paymentApi.processPayment, {
              amount: action.payload.amount,
            })
          },
          10000 // 10 second timeout
        )
      },
      {
        maxAttempts: 2,
        delayMs: 1000,
        onRetry: (attempt, error) => {
          console.log(`Payment retry attempt ${attempt}:`, error)
        }
      }
    )
    
    // Dispatch success action (store will react to this)
    yield put({ 
      type: PAYMENT_ACTIONS.SUCCESS, 
      payload: { 
        transactionId: response.transactionId,
        amount: response.amount 
      } 
    })
  } catch (err: unknown) {
    // Dispatch failure action (store will react to this)
    yield put({ 
      type: PAYMENT_ACTIONS.FAILED, 
      payload: { 
        error: err instanceof Error ? err.message : 'Payment failed' 
      } 
    })
  }
}

/**
 * Watch payment requests with automatic cancellation
 * Uses takeLatest to cancel previous requests if a new one comes in
 */
export function* watchPaymentRequest() {
  yield takeLatest(PAYMENT_ACTIONS.REQUEST, handlePaymentRequest)
}

/**
 * Alternative: Manual cancellation with task management
 * Allows more control over concurrent requests
 */
export function* watchPaymentRequestWithManualCancellation(): Generator {
  let currentTask: any = null

  while (true) {
    const action: Extract<PaymentAction, { type: typeof PAYMENT_ACTIONS.REQUEST }> = yield take(PAYMENT_ACTIONS.REQUEST)
    
    // Cancel previous payment request if still running
    if (currentTask) {
      console.log('Cancelling previous payment request')
      yield cancel(currentTask)
    }
    
    // Start new payment request
    currentTask = yield fork(handlePaymentRequest, action)
  }
}
