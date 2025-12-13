import type { AppAction } from './actionTypes'

/**
 * Development middleware for logging saga actions
 * Helps debug the action flow between Zustand stores and redux-saga
 */

const isDevelopment = process.env.NODE_ENV === 'development'

interface LoggerOptions {
  enabled?: boolean
  collapsed?: boolean
  colors?: {
    action: string
    prevState: string
    nextState: string
    error: string
  }
}

const defaultColors = {
  action: '#03A9F4',
  prevState: '#9E9E9E',
  nextState: '#4CAF50',
  error: '#F20404',
}

export function createActionLogger(options: LoggerOptions = {}) {
  const {
    enabled = isDevelopment,
    collapsed = true,
    colors = defaultColors,
  } = options

  if (!enabled) {
    return (action: AppAction) => {} // No-op in production
  }

  return (action: AppAction) => {
    const timestamp = new Date().toLocaleTimeString()
    const title = `action ${action.type} @ ${timestamp}`
    
    if (collapsed) {
      console.groupCollapsed(
        `%c${title}`,
        `color: ${colors.action}; font-weight: bold`
      )
    } else {
      console.group(
        `%c${title}`,
        `color: ${colors.action}; font-weight: bold`
      )
    }

    console.log('%cAction:', `color: ${colors.action}; font-weight: bold`, action)
    
    if ('payload' in action) {
      console.log('%cPayload:', `color: ${colors.action}`, action.payload)
    }
    
    console.groupEnd()
  }
}

/**
 * Performance monitoring middleware
 */
export function createPerformanceMonitor() {
  const actionTimes = new Map<string, number>()

  return {
    start: (actionType: string) => {
      actionTimes.set(actionType, performance.now())
    },
    
    end: (actionType: string) => {
      const startTime = actionTimes.get(actionType)
      if (startTime) {
        const duration = performance.now() - startTime
        console.log(
          `%c⏱️ ${actionType} took ${duration.toFixed(2)}ms`,
          'color: #FF9800; font-weight: bold'
        )
        actionTimes.delete(actionType)
      }
    },
  }
}

/**
 * Action replay functionality for debugging
 */
export function createActionRecorder() {
  const history: AppAction[] = []
  const maxHistory = 50

  return {
    record: (action: AppAction) => {
      history.push(action)
      if (history.length > maxHistory) {
        history.shift()
      }
    },
    
    getHistory: () => [...history],
    
    replay: (callback: (action: AppAction) => void) => {
      history.forEach(callback)
    },
    
    clear: () => {
      history.length = 0
    },
    
    export: () => JSON.stringify(history, null, 2),
    
    import: (jsonString: string) => {
      try {
        const actions = JSON.parse(jsonString)
        history.push(...actions)
      } catch (err) {
        console.error('Failed to import actions:', err)
      }
    },
  }
}

// Global instances for easy access
export const actionLogger = createActionLogger()
export const actionRecorder = createActionRecorder()
export const perfMonitor = createPerformanceMonitor()
