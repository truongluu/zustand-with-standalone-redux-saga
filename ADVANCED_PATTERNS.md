# Advanced Patterns: Error Boundaries, Optimistic Updates & Cancellation

## 🛡️ 1. Error Boundaries for Saga Failures

### Component: `SagaErrorBoundary`

Catches and handles errors from saga-dispatching components.

**Usage:**

```typescript
import { SagaErrorBoundary } from "./components/SagaErrorBoundary";

function App() {
  return (
    <SagaErrorBoundary
      fallback={(error, reset) => (
        <div>
          <h3>Error: {error.message}</h3>
          <button onClick={reset}>Try Again</button>
        </div>
      )}
      onError={(error, errorInfo) => {
        // Log to error tracking service
        console.error("Saga error:", error, errorInfo);
      }}
    >
      <PaymentComponent />
    </SagaErrorBoundary>
  );
}
```

### Error Handling Utilities

**Retry with exponential backoff:**

```typescript
import { retrySaga } from "../saga/errorHandling";

function* handlePayment(action) {
  const response = yield call(
    retrySaga,
    function* () {
      return yield call(paymentApi.processPayment, action.payload);
    },
    {
      maxAttempts: 3,
      delayMs: 1000,
      backoff: "exponential",
      onRetry: (attempt, error) => {
        console.log(`Retry attempt ${attempt}:`, error);
      },
    }
  );
}
```

**Timeout protection:**

```typescript
import { withTimeout } from "../saga/errorHandling";

function* handlePayment(action) {
  const response = yield call(
    withTimeout,
    function* () {
      return yield call(paymentApi.processPayment, action.payload);
    },
    10000, // 10 second timeout
    { type: "PAYMENT/TIMEOUT" } // Optional timeout action
  );
}
```

## ⚡ 2. Optimistic Updates

### Store: `useOptimisticPaymentStore`

Updates UI immediately, rolls back on failure.

**Features:**

- ✅ Instant UI feedback
- ✅ Automatic rollback on error
- ✅ Tracks optimistic vs confirmed state

**Usage:**

```typescript
import { useOptimisticPaymentStore } from "./store/useOptimisticPaymentStore";

function PaymentButton() {
  const { startPayment, isOptimistic, optimisticTransactionId } =
    useOptimisticPaymentStore();

  return (
    <div>
      <button onClick={() => startPayment(100)}>Pay $100</button>
      {isOptimistic && <span>⚡ Processing: {optimisticTransactionId}</span>}
    </div>
  );
}
```

**How it works:**

1. User clicks "Pay" → UI updates immediately with optimistic ID
2. Saga processes payment in background
3. On success → Replace optimistic ID with real transaction ID
4. On failure → Rollback to previous state + show error

**State shape:**

```typescript
{
  status: 'processing',
  transactionId: 'OPT-1234567890-abc', // Temporary ID
  optimisticTransactionId: 'OPT-1234567890-abc',
  isOptimistic: true, // Flag indicating optimistic state
  amount: 100
}
```

## 🚫 3. Saga Cancellation

### Automatic Cancellation with `takeLatest`

Prevents race conditions from concurrent requests.

**Before (Race condition possible):**

```typescript
// ❌ Multiple requests can complete in wrong order
export function* watchPaymentRequest() {
  yield takeEvery(PAYMENT_ACTIONS.REQUEST, handlePaymentRequest);
}

// User clicks 3 times rapidly:
// Request 1: $100 (takes 3s)
// Request 2: $200 (takes 1s) ✓ completes first
// Request 3: $300 (takes 2s) ✓ completes second
// Request 1: $100 ✓ completes last ❌ WRONG!
```

**After (Latest request wins):**

```typescript
// ✅ Automatically cancels previous requests
export function* watchPaymentRequest() {
  yield takeLatest(PAYMENT_ACTIONS.REQUEST, handlePaymentRequest);
}

// User clicks 3 times rapidly:
// Request 1: $100 → CANCELLED
// Request 2: $200 → CANCELLED
// Request 3: $300 → ✓ Completes (latest)
```

### Manual Cancellation

For more control:

```typescript
import { cancel, fork, take } from "redux-saga/effects";

export function* watchPaymentRequestWithManualCancellation() {
  let currentTask = null;

  while (true) {
    const action = yield take(PAYMENT_ACTIONS.REQUEST);

    // Cancel previous request if still running
    if (currentTask) {
      console.log("Cancelling previous payment");
      yield cancel(currentTask);
    }

    // Start new request
    currentTask = yield fork(handlePaymentRequest, action);
  }
}
```

### Debounced Saga

Waits for user to stop typing before executing:

```typescript
import { debouncedSaga } from "../saga/errorHandling";

export function* watchSearchSaga() {
  yield call(
    debouncedSaga,
    "SEARCH/QUERY",
    handleSearch,
    500 // Wait 500ms after last keystroke
  );
}
```

## 📊 Complete Example

Combining all three patterns:

```typescript
// Saga with retry, timeout, and cancellation
import { call, takeLatest } from "redux-saga/effects";
import { retrySaga, withTimeout } from "../saga/errorHandling";

function* handlePayment(action) {
  try {
    const response = yield call(
      retrySaga,
      function* () {
        return yield call(
          withTimeout,
          function* () {
            return yield call(paymentApi.processPayment, action.payload);
          },
          10000
        );
      },
      { maxAttempts: 3 }
    );

    yield put({ type: "PAYMENT/SUCCESS", payload: response });
  } catch (error) {
    yield put({ type: "PAYMENT/FAILED", payload: { error } });
  }
}

export function* watchPaymentRequest() {
  yield takeLatest("PAYMENT/REQUEST", handlePayment);
}
```

```typescript
// Component with error boundary and optimistic store
import { SagaErrorBoundary } from "./components/SagaErrorBoundary";
import { useOptimisticPaymentStore } from "./store/useOptimisticPaymentStore";

function PaymentPage() {
  return (
    <SagaErrorBoundary>
      <OptimisticPaymentForm />
    </SagaErrorBoundary>
  );
}
```

## 🎯 When to Use Each Pattern

| Pattern                | Use When                                 | Benefits                                       |
| ---------------------- | ---------------------------------------- | ---------------------------------------------- |
| **Error Boundaries**   | User-facing saga actions                 | Graceful error handling, better UX             |
| **Optimistic Updates** | Predictable success rate (>90%)          | Instant feedback, faster perceived performance |
| **Cancellation**       | Rapid user actions, search, autocomplete | Prevents race conditions, saves resources      |

## ⚠️ Important Notes

1. **Optimistic Updates**: Only use when rollback is acceptable (e.g., not for financial transactions unless confirmed)
2. **Cancellation**: Tasks cancelled mid-flight may leave partial state - ensure cleanup
3. **Error Boundaries**: Don't catch all errors - some should propagate (e.g., authentication)
