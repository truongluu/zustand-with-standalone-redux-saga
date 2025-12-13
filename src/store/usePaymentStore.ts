import { create } from 'zustand'
import type { PaymentState } from './types'
import { PAYMENT_ACTIONS } from './actionTypes'
import { createStoreWithSaga, dispatchToSaga } from './sagaMiddleware'

/**
 * Improved payment store with automatic saga event handling
 * No manual setSuccess/setError needed - store reacts to saga events
 */
export const usePaymentStore = create<PaymentState>(
  createStoreWithSaga<PaymentState>(
    (set) => ({
      status: 'idle',
      transactionId: null,
      error: null,
      amount: 0,
      
      startPayment: (amount: number) => {
        // Simply dispatch action - saga and channel subscribers handle the rest
        
        dispatchToSaga({ 
          type: PAYMENT_ACTIONS.REQUEST, 
          payload: { amount } 
        })
      },
      
      resetPayment: () => {
        set({ 
          status: 'idle', 
          transactionId: null, 
          error: null, 
          amount: 0 
        })
      },
    }),
    // Automatic saga event handlers - store reacts to these events
    {
      [PAYMENT_ACTIONS.PROCESSING]: (action: any, getState) => ({
        status: 'processing' as const,
        error: null,
        transactionId: null,
        amount: action.payload.amount,
      }),
      
      [PAYMENT_ACTIONS.SUCCESS]: (action: any, getState) => ({
        status: 'success' as const,
        transactionId: action.payload.transactionId,
        error: null,
      }),
      
      [PAYMENT_ACTIONS.FAILED]: (action: any, getState) => ({
        status: 'error' as const,
        error: action.payload.error,
        transactionId: null,
      }),
    }
  )
)
