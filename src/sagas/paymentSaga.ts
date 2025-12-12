import { call, put, takeEvery } from 'redux-saga/effects'
import { paymentApi } from '../api/paymentApi'
import { usePaymentStore } from '../store/usePaymentStore'

interface PaymentAction {
  type: string
  payload: {
    amount: number
  }
}

function* handlePaymentRequest(action: PaymentAction) {
  try {
    // Notify store that payment is processing
    yield put({ type: 'PAYMENT/PROCESSING', payload: { amount: action.payload.amount } })
    
    // Call the payment API
    const response = yield call(paymentApi.processPayment, {
      amount: action.payload.amount,
    })
    
    // Update store with success
    usePaymentStore.getState().setSuccess(response.transactionId)
    
    yield put({ 
      type: 'PAYMENT/SUCCESS', 
      payload: { 
        transactionId: response.transactionId,
        amount: response.amount 
      } 
    })
  } catch (err: any) {
    // Update store with error
    usePaymentStore.getState().setError(err.message || 'Payment failed')
    
    yield put({ 
      type: 'PAYMENT/FAILED', 
      payload: { 
        error: err.message || 'Payment failed' 
      } 
    })
  }
}

export function* watchPaymentRequest() {
  yield takeEvery('PAYMENT/REQUEST', handlePaymentRequest)
}
