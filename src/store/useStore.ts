import { create } from 'zustand'
import type { CounterState } from './types'
import { channel } from '../saga/channel'

export const useStore = create<CounterState>((set, get) => ({
  count: 0,
  increment: (by = 1) => {
    set((s) => ({ count: s.count + by }))
    channel.put({ type: 'STORE/INCREMENTED', payload: { by } })
  },
  decrement: (by = 1) => set((s) => ({ count: s.count - by })),
  incrementAsync: (by = 1) => {
    channel.put({ type: 'COUNTER/INCREMENT_ASYNC', payload: { by } })
  },
}))
