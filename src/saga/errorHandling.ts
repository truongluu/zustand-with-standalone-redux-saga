import { call, delay, put, race, take, takeLatest } from 'redux-saga/effects'
import type { AppAction } from '../store/actionTypes'

/**
 * Error handling utilities for sagas
 */

interface RetryOptions {
  maxAttempts?: number
  delayMs?: number
  backoff?: 'linear' | 'exponential'
  onRetry?: (attempt: number, error: unknown) => void
}

/**
 * Retry a saga function with exponential backoff
 */
export function* retrySaga<T>(
  saga: () => Generator,
  options: RetryOptions = {}
): Generator<any, T, any> {
  const {
    maxAttempts = 3,
    delayMs = 1000,
    backoff = 'exponential',
    onRetry,
  } = options

  let lastError: unknown

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return (yield call(saga)) as T
    } catch (error) {
      lastError = error
      
      if (attempt < maxAttempts) {
        onRetry?.(attempt, error)
        
        const retryDelay = backoff === 'exponential' 
          ? delayMs * Math.pow(2, attempt - 1)
          : delayMs * attempt
        
        console.warn(`Saga attempt ${attempt} failed, retrying in ${retryDelay}ms...`, error)
        yield delay(retryDelay)
      }
    }
  }

  throw lastError
}

/**
 * Timeout wrapper for sagas
 */
export function* withTimeout<T>(
  saga: () => Generator,
  timeoutMs: number,
  timeoutAction?: AppAction
): Generator<any, T, any> {
  const { result, timeout } = yield race({
    result: call(saga),
    timeout: delay(timeoutMs),
  })

  if (timeout) {
    if (timeoutAction) {
      yield put(timeoutAction)
    }
    throw new Error(`Saga timed out after ${timeoutMs}ms`)
  }

  return result as T
}

/**
 * Global error handler for sagas
 */
export function* sagaErrorHandler(error: unknown, action?: AppAction) {
  console.error('Saga error:', error, 'Action:', action)
  
  // You can dispatch a global error action here
  yield put({
    type: 'SAGA/ERROR',
    payload: {
      error: error instanceof Error ? error.message : String(error),
      action,
      timestamp: Date.now(),
    },
  })
}

/**
 * Wrapper to add error handling to any saga
 */
export function* withErrorHandler(saga: () => Generator, action?: AppAction) {
  try {
    yield call(saga)
  } catch (error) {
    yield call(sagaErrorHandler, error, action)
    throw error // Re-throw to allow caller to handle
  }
}

/**
 * Create a cancellable saga that can be interrupted
 */
export function createCancellableSaga<TAction extends AppAction>(
  actionType: string,
  saga: (action: TAction) => Generator,
  onCancel?: () => Generator
) {
  return function* () {
    yield takeLatest(actionType, function* (action: TAction) {
      try {
        yield call(saga, action)
      } catch (error) {
        if (error instanceof Error && error.name === 'CancelError') {
          console.log(`Saga for ${actionType} was cancelled`)
          if (onCancel) {
            yield call(onCancel)
          }
        } else {
          throw error
        }
      }
    })
  }
}

/**
 * Debounce saga execution
 */
export function* debouncedSaga<TAction extends AppAction>(
  actionType: string,
  saga: (action: TAction) => Generator,
  debounceMs: number = 500
): Generator {
  let lastTask: any = null

  while (true) {
    const action: TAction = yield take(actionType)
    
    if (lastTask) {
      // Cancel previous task
      lastTask.cancel()
    }

    yield delay(debounceMs)
    lastTask = yield call(saga, action)
  }
}
