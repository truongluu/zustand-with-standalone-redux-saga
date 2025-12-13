/**
 * Mock payment API - simulates a payment processing flow
 * Replace with real API calls in production
 */

export interface PaymentRequest {
  amount: number
}

export interface PaymentResponse {
  transactionId: string
  status: 'success' | 'failed'
  amount: number
}

export const paymentApi = {
  processPayment: async (request: PaymentRequest): Promise<PaymentResponse> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Simulate 80% success rate
    const isSuccess = Math.random() > 0.2
    
    
    if (isSuccess) {
      return {
        transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(7)}`,
        status: 'success',
        amount: request.amount,
      }
    } else {
      throw new Error('Payment processing failed. Please try again.')
    }
  },
}
