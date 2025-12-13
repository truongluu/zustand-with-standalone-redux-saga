import React from 'react'
import { useStore } from '../store/useStore'
import { channel } from '../saga/channel'

export default function Counter() {
  
  
  const { count, increment, decrement, incrementAsync } = useStore()

  return (
    <div style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
      <div style={{ fontSize: 24 }}>Count: {count}</div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => increment(1)}>+1 (direct)</button>
        <button onClick={() => decrement(1)}>-1 (direct)</button>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => incrementAsync(2)}>+2 (via channel)</button>
        <button
          onClick={() => channel.put({ type: 'COUNTER/INCREMENT_ASYNC', payload: { by: 5 } })}
        >
          +5 (put directly to channel)
        </button>
      </div>

      <div style={{ marginTop: 8 }}>
        <small>
          Try both: calling `incrementAsync` (which `channel.put`'s internally) and
          `channel.put(...)` directly. Sagas will listen and update zustand.
        </small>
      </div>
    </div>
  )
}
