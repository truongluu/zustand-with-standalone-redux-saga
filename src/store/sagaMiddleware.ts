import { StateCreator, StoreMutatorIdentifier } from 'zustand'
import { channel } from '../saga/channel'
import type { AppAction } from './actionTypes'
import { END } from 'redux-saga'

/**
 * Enhanced Zustand middleware that connects stores to redux-saga channel
 * Provides automatic action subscription and dispatch capabilities
 */

type SagaMiddleware = <
  T,
  Mps extends [StoreMutatorIdentifier, unknown][] = [],
  Mcs extends [StoreMutatorIdentifier, unknown][] = []
>(
  config: StateCreator<T, Mps, Mcs>,
  actionHandlers?: Partial<Record<string, (action: AppAction) => Partial<T>>>
) => StateCreator<T, Mps, Mcs>

type SagaMiddlewareImpl = <T>(
  config: StateCreator<T, [], []>,
  actionHandlers?: Partial<Record<string, (action: AppAction) => Partial<T>>>
) => StateCreator<T, [], []>

const sagaMiddlewareImpl: SagaMiddlewareImpl = (config, actionHandlers) => (set, get, api) => {
  // Create the store normally
  const store = config(set, get, api)
  
  // If action handlers are provided, subscribe to channel continuously
  if (actionHandlers) {
    const handleAction = (action: unknown) => {
      if (!action || typeof action !== 'object') return
      
      const appAction = action as AppAction
      const handler = actionHandlers[appAction.type]
      if (handler) {
        const update = handler(appAction)
        if (update) {
          set(update)
        }
      }
      // Continue listening for more actions
      channel.take(handleAction)
    }
    
    // Start listening
    channel.take(handleAction)
  }
  
  return store
}

export const sagaMiddleware = sagaMiddlewareImpl as unknown as SagaMiddleware

/**
 * Helper to create a store with automatic saga integration
 */
export function createStoreWithSaga<T>(
  initializer: StateCreator<T>,
  actionHandlers?: Partial<Record<string, (action: AppAction, getState: () => T) => Partial<T>>>
) {
  return (set: any, get: any, api: any) => {
    const store = initializer(set, get, api)
      
    // Subscribe to channel events continuously
    if (actionHandlers) {
      const handleAction = (message: unknown) => {
        if (!message || typeof message !== 'object') return
        
        const appAction = message as AppAction
        const handler = actionHandlers[appAction.type]
        if (handler) {
          const update = handler(appAction, get)
          if (update) {
            set(update)
          }
        }
        if (message === END) {
          console.log('Channel closed');
          return;
      }
        // Continue listening for more actions
        channel.take(handleAction)
      }
      
      // Start listening
      channel.take(handleAction)
    }
    
    return store
  }
}

/**
 * Helper to dispatch actions to saga channel from anywhere
 */
export function dispatchToSaga(action: AppAction) {
  channel.put(action)
}

/**
 * HOC to enhance any action creator with automatic saga dispatch
 */
export function withSagaDispatch<TArgs extends any[], TAction extends AppAction>(
  actionCreator: (...args: TArgs) => TAction
) {
  return (...args: TArgs) => {
    const action = actionCreator(...args)
    dispatchToSaga(action)
    return action
  }
}
