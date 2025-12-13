import { useState } from 'react'
import { useOptimisticPaymentStore } from '../store/useOptimisticPaymentStore'
import { SagaErrorBoundary } from './SagaErrorBoundary'

/**
 * Payment component with optimistic updates
 * Shows immediate feedback before saga completes
 */
function OptimisticPaymentContent() {
  const [amount, setAmount] = useState('100')
  const { 
    status, 
    transactionId, 
    optimisticTransactionId,
    isOptimistic,
    error, 
    startPayment, 
    resetPayment 
  } = useOptimisticPaymentStore()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const parsedAmount = parseFloat(amount)
    if (!isNaN(parsedAmount) && parsedAmount > 0) {
      startPayment(parsedAmount)
    }
  }

  const isProcessing = status === 'processing'
  const isSuccess = status === 'success'
  const isError = status === 'error'

  return (
    <div style={{ 
      border: '1px solid #ddd', 
      borderRadius: 8, 
      padding: 24, 
      maxWidth: 400,
      marginTop: 24 
    }}>
      <h2>💨 Optimistic Payment</h2>
      <p style={{ fontSize: 14, color: '#666' }}>
        Updates instantly, rolls back on failure
      </p>
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="amount" style={{ display: 'block', marginBottom: 8 }}>
            Amount ($):
          </label>
          <input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={isProcessing}
            min="0.01"
            step="0.01"
            style={{ 
              width: '100%', 
              padding: 8, 
              fontSize: 16,
              borderRadius: 4,
              border: '1px solid #ccc'
            }}
          />
        </div>

        <button
          type="submit"
          disabled={isProcessing || isSuccess}
          style={{
            padding: '12px 24px',
            fontSize: 16,
            backgroundColor: isProcessing ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: isProcessing ? 'not-allowed' : 'pointer',
            width: '100%',
          }}
        >
          {isProcessing ? 'Processing...' : 'Make Payment'}
        </button>
      </form>

      {isOptimistic && (
        <div style={{ 
          marginTop: 16, 
          padding: 12, 
          backgroundColor: '#e3f2fd', 
          borderRadius: 4,
          color: '#1976d2'
        }}>
          ⚡ Processing optimistically...
          <br />
          <strong>Temp ID:</strong> {optimisticTransactionId}
        </div>
      )}

      {isProcessing && !isOptimistic && (
        <div style={{ 
          marginTop: 16, 
          padding: 12, 
          backgroundColor: '#fff3cd', 
          borderRadius: 4,
          color: '#856404'
        }}>
          ⏳ Processing payment of ${amount}...
        </div>
      )}

      {isSuccess && transactionId && (
        <div style={{ 
          marginTop: 16, 
          padding: 12, 
          backgroundColor: '#d4edda', 
          borderRadius: 4,
          color: '#155724'
        }}>
          ✅ Payment confirmed!
          <br />
          <strong>Transaction ID:</strong> {transactionId}
          <br />
          <button
            onClick={resetPayment}
            style={{
              marginTop: 8,
              padding: '8px 16px',
              fontSize: 14,
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            Make Another Payment
          </button>
        </div>
      )}

      {isError && error && (
        <div style={{ 
          marginTop: 16, 
          padding: 12, 
          backgroundColor: '#f8d7da', 
          borderRadius: 4,
          color: '#721c24'
        }}>
          ❌ {error}
          <br />
          <button
            onClick={resetPayment}
            style={{
              marginTop: 8,
              padding: '8px 16px',
              fontSize: 14,
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            Try Again
          </button>
        </div>
      )}

      <div style={{ marginTop: 16, fontSize: 12, color: '#666' }}>
        <strong>Status:</strong> {status}
        {isOptimistic && ' (optimistic)'}
      </div>
    </div>
  )
}

/**
 * Export with error boundary wrapper
 */
export default function OptimisticPayment() {
  return (
    <SagaErrorBoundary
      fallback={(error, reset) => (
        <div style={{ padding: 24, border: '2px solid red', borderRadius: 8 }}>
          <h3>Payment Error</h3>
          <p>{error.message}</p>
          <button onClick={reset}>Reset</button>
        </div>
      )}
    >
      <OptimisticPaymentContent />
    </SagaErrorBoundary>
  )
}
