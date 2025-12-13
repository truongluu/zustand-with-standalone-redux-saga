/**
 * Action type constants for the application
 * Centralized action types prevent typos and make refactoring easier
 */

// Counter action types
export const COUNTER_ACTIONS = {
  INCREMENT_ASYNC: 'COUNTER/INCREMENT_ASYNC',
  INCREMENT_STARTED: 'COUNTER/INCREMENT_STARTED',
  INCREMENT_DONE: 'COUNTER/INCREMENT_DONE',
  INCREMENT_FAILED: 'COUNTER/INCREMENT_FAILED',
} as const

// Payment action types
export const PAYMENT_ACTIONS = {
  REQUEST: 'PAYMENT/REQUEST',
  PROCESSING: 'PAYMENT/PROCESSING',
  SUCCESS: 'PAYMENT/SUCCESS',
  FAILED: 'PAYMENT/FAILED',
} as const

// Store action types (dispatched from Zustand stores)
export const STORE_ACTIONS = {
  INCREMENTED: 'STORE/INCREMENTED',
} as const

// Type helpers for creating typed actions
export type CounterAction = 
  | { type: typeof COUNTER_ACTIONS.INCREMENT_ASYNC; payload: { by: number } }
  | { type: typeof COUNTER_ACTIONS.INCREMENT_STARTED; payload: { by: number } }
  | { type: typeof COUNTER_ACTIONS.INCREMENT_DONE; payload: { by: number } }
  | { type: typeof COUNTER_ACTIONS.INCREMENT_FAILED; payload: { err: unknown } }

export type PaymentAction =
  | { type: typeof PAYMENT_ACTIONS.REQUEST; payload: { amount: number } }
  | { type: typeof PAYMENT_ACTIONS.PROCESSING; payload: { amount: number } }
  | { type: typeof PAYMENT_ACTIONS.SUCCESS; payload: { transactionId: string; amount: number } }
  | { type: typeof PAYMENT_ACTIONS.FAILED; payload: { error: string } }

export type StoreAction =
  | { type: typeof STORE_ACTIONS.INCREMENTED; payload: { by: number } }

export type AppAction = CounterAction | PaymentAction | StoreAction
