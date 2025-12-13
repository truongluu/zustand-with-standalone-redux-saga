# Better Zustand + Redux-Saga Architecture

This guide explains the improved patterns for integrating Zustand with redux-saga.

## 🎯 Key Improvements

### 1. **Decoupled Sagas**

Sagas no longer directly call store methods. They only dispatch actions.

**Before:**

```typescript
// ❌ Saga directly mutates store
function* handlePayment(action) {
  const response = yield call(api.pay);
  usePaymentStore.getState().setSuccess(response.id); // Direct coupling
}
```

**After:**

```typescript
// ✅ Saga only dispatches events
function* handlePayment(action) {
  const response = yield call(api.pay);
  yield put({ type: PAYMENT_ACTIONS.SUCCESS, payload: response });
}
```

### 2. **Reactive Store Updates**

Stores automatically react to saga events via channel subscription.

**Pattern A - Manual Subscription (Current):**

```typescript
export const usePaymentStore = create<PaymentState>((set) => ({
  // ... state & actions
}))

// Subscribe to saga events
channel.take((action: PaymentAction) => {
  switch (action.type) {
    case PAYMENT_ACTIONS.SUCCESS:
      usePaymentStore.setState({ status: 'success', ... })
      break
  }
})
```

**Pattern B - With Middleware (Recommended):**

```typescript
export const usePaymentStore = create<PaymentState>(
  createStoreWithSaga(
    (set) => ({
      // ... state & actions
    }),
    // Automatic event handlers
    {
      [PAYMENT_ACTIONS.SUCCESS]: (action) => ({
        status: "success",
        transactionId: action.payload.transactionId,
      }),
    }
  )
);
```

### 3. **Centralized Action Constants**

All action types are defined in one place with TypeScript types.

```typescript
// src/store/actionTypes.ts
export const PAYMENT_ACTIONS = {
  REQUEST: "PAYMENT/REQUEST",
  SUCCESS: "PAYMENT/SUCCESS",
  FAILED: "PAYMENT/FAILED",
} as const;

export type PaymentAction =
  | { type: typeof PAYMENT_ACTIONS.REQUEST; payload: { amount: number } }
  | {
      type: typeof PAYMENT_ACTIONS.SUCCESS;
      payload: { transactionId: string };
    };
```

## 📁 File Structure

```
src/
├── store/
│   ├── actionTypes.ts        # All action constants & types
│   ├── sagaMiddleware.ts     # Helper to connect stores to sagas
│   ├── devtools.ts           # Logging & debugging utilities
│   ├── usePaymentStore.ts    # Payment store (current pattern)
│   └── usePaymentStore.v2.ts # Payment store (with middleware)
├── sagas/
│   ├── paymentSaga.ts        # Payment business logic
│   └── exampleSaga.ts        # Counter example
└── saga/
    ├── channel.ts            # Redux-saga stdChannel
    └── rootSaga.ts           # Combine all sagas
```

## 🚀 Usage Examples

### Dispatching Actions

```typescript
// From a store action
startPayment: (amount: number) => {
  dispatchToSaga({
    type: PAYMENT_ACTIONS.REQUEST,
    payload: { amount },
  });
};

// From a component
import { dispatchToSaga } from "./store/sagaMiddleware";

function MyComponent() {
  const handlePay = () => {
    dispatchToSaga({
      type: PAYMENT_ACTIONS.REQUEST,
      payload: { amount: 100 },
    });
  };
}
```

### Debugging

```typescript
import { actionLogger, actionRecorder } from "./store/devtools";

// Enable logging (automatic in development)
channel.take((action) => {
  actionLogger(action);
  actionRecorder.record(action);
});

// Export action history for debugging
console.log(actionRecorder.export());
```

## ✅ Benefits

1. **Better Separation of Concerns**: Sagas handle async logic, stores handle state
2. **Easier Testing**: Test sagas and stores independently
3. **Type Safety**: Full TypeScript support with action types
4. **Debuggability**: Action logger shows all dispatched events
5. **Maintainability**: Change action names in one place
6. **Scalability**: Easy to add new stores and sagas

## 🔄 Migration Path

To migrate existing code:

1. ✅ Define action constants in `actionTypes.ts`
2. ✅ Update sagas to remove direct store calls
3. ✅ Add channel subscription to stores OR use `createStoreWithSaga`
4. ✅ Update store actions to dispatch via channel
5. 🆕 Optional: Add dev middleware for logging
