export interface CounterState {
  count: number
  increment: (by?: number) => void
  decrement: (by?: number) => void
  incrementAsync: (by?: number) => void
}

export interface PaymentState {
  status: 'idle' | 'processing' | 'success' | 'error'
  transactionId: string | null
  error: string | null
  amount: number
  startPayment: (amount: number) => void
  resetPayment: () => void
}