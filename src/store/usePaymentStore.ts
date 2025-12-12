import { create } from 'zustand'
import type { PaymentState } from './types'
import { channel } from '../saga/channel'

export const usePaymentStore = create<PaymentState>((set) => ({
  status: 'idle',
  transactionId: null,
  error: null,
  amount: 0,
  
  startPayment: (amount: number) => {
    set({ status: 'processing', error: null, transactionId: null, amount })
    channel.put({ type: 'PAYMENT/REQUEST', payload: { amount } })
  },
  
  setSuccess: (transactionId: string) => {
    set({ status: 'success', transactionId, error: null })
  },
  
  setError: (error: string) => {
    set({ status: 'error', error, transactionId: null })
  },
  
  resetPayment: () => {
    set({ status: 'idle', transactionId: null, error: null, amount: 0 })
  },
}))
