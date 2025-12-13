import { channel } from '../saga/channel'
import { PAYMENT_ACTIONS, COUNTER_ACTIONS, type AppAction } from '../store/actionTypes'

/**
 * Creates a subscriber that listens to saga channel events and updates a Zustand store
 * This pattern decouples sagas from direct store manipulation
 */
type StoreSubscriber<T> = {
  store: { setState: (partial: Partial<T> | ((state: T) => Partial<T>)) => void }
  handlers: Record<string, (action: AppAction, state: T) => Partial<T> | void>
}

export function createChannelSubscriber<T>(config: StoreSubscriber<T>) {
  const unsubscribe = channel.take((action: AppAction) => {
    const handler = config.handlers[action.type]
    if (handler) {
      const update = handler(action, config.store.getState?.() as T)
      if (update) {
        config.store.setState(update)
      }
    }
  })

  return unsubscribe
}

/**
 * Alternative: Subscribe to multiple actions at once
 */
export function subscribeToActions<T>(
  store: any,
  actionHandlers: Record<string, (action: any, getState: () => T) => Partial<T> | void>
) {
  const handleAction = (action: AppAction) => {
    const handler = actionHandlers[action.type]
    if (handler) {
      const update = handler(action, store.getState)
      if (update) {
        store.setState(update)
      }
    }
  }

  // Subscribe to channel
  const subscription = channel.take(handleAction)
  
  return () => {
    // Cleanup subscription if needed
    subscription?.()
  }
}

// Export pre-configured action matchers
export const actionMatchers = {
  isPaymentAction: (action: AppAction) => 
    action.type.startsWith('PAYMENT/'),
  
  isCounterAction: (action: AppAction) => 
    action.type.startsWith('COUNTER/'),
  
  isStoreAction: (action: AppAction) =>
    action.type.startsWith('STORE/'),
}
