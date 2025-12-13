import { create } from 'zustand'
import type { PaymentState } from './types'
import { PAYMENT_ACTIONS } from './actionTypes'
import { createStoreWithSaga, dispatchToSaga } from './sagaMiddleware'

/**
 * Payment store with optimistic updates
 * Updates UI immediately, rolls back on failure
 */

interface OptimisticPaymentState extends PaymentState {
  optimisticTransactionId: string | null
  isOptimistic: boolean
  rollback: () => void
}

export const useOptimisticPaymentStore = create<OptimisticPaymentState>(
  createStoreWithSaga<OptimisticPaymentState>(
    (set, get) => ({
      status: 'idle',
      transactionId: null,
      error: null,
      amount: 0,
      optimisticTransactionId: null,
      isOptimistic: false,
      
      startPayment: (amount: number) => {
        // Generate optimistic transaction ID
        const optimisticId = `OPT-${Date.now()}-${Math.random().toString(36).substring(7)}`
        
        // Optimistically update UI immediately
        set({
          status: 'processing',
          error: null,
          transactionId: optimisticId,
          optimisticTransactionId: optimisticId,
          amount,
          isOptimistic: true,
        })
        
        // Dispatch actual saga action
        dispatchToSaga({ 
          type: PAYMENT_ACTIONS.REQUEST, 
          payload: { amount } 
        })
      },
      
      rollback: () => {
        set({
          status: 'idle',
          transactionId: null,
          optimisticTransactionId: null,
          error: null,
          amount: 0,
          isOptimistic: false,
        })
      },
      
      resetPayment: () => {
        set({ 
          status: 'idle', 
          transactionId: null, 
          optimisticTransactionId: null,
          error: null, 
          amount: 0,
          isOptimistic: false,
        })
      },
    }),
    // Saga event handlers
    {
      [PAYMENT_ACTIONS.PROCESSING]: (action: any, getState) => {
        const state = getState()
        // Keep optimistic state during processing
        return state.isOptimistic ? {} : {
          status: 'processing' as const,
          error: null,
          amount: action.payload.amount,
        }
      },
      
      [PAYMENT_ACTIONS.SUCCESS]: (action: any, getState) => {
        const state = getState()
        // Replace optimistic ID with real transaction ID
        return {
          status: 'success' as const,
          transactionId: action.payload.transactionId,
          optimisticTransactionId: null,
          isOptimistic: false,
          error: null,
        }
      },
      
      [PAYMENT_ACTIONS.FAILED]: (action: any, getState) => {
        const state = getState()
        
        // Rollback optimistic update on failure
        if (state.isOptimistic) {
          return {
            status: 'error' as const,
            error: action.payload.error,
            transactionId: null,
            optimisticTransactionId: null,
            isOptimistic: false,
          }
        }
        
        return {
          status: 'error' as const,
          error: action.payload.error,
          transactionId: null,
        }
      },
    }
  )
)
