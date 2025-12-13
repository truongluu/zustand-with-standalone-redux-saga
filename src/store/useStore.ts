import { create } from 'zustand'
import type { CounterState } from './types'
import { channel } from '../saga/channel'
import { STORE_ACTIONS, COUNTER_ACTIONS } from './actionTypes'

export const useStore = create<CounterState>((set) => ({
  count: 0,
  increment: (by = 1) => {
    set((s) => ({ count: s.count + by }))
    channel.put({ type: STORE_ACTIONS.INCREMENTED, payload: { by } })
  },
  decrement: (by = 1) => set((s) => ({ count: s.count - by })),
  incrementAsync: (by = 1) => {
    channel.put({ type: COUNTER_ACTIONS.INCREMENT_ASYNC, payload: { by } })
  },
}))
