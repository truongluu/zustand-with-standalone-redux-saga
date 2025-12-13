import Counter from './components/Counter'
import OptimisticPayment from './components/OptimisticPayment'
import Payment from './components/Payment'

export default function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>React + Zustand + redux-saga (standalone)</h1>
      <p>A minimal example showing how to run sagas alongside zustand.</p>
      <Counter />
      {/* <Payment /> */}
      <OptimisticPayment />
    </div>
  )
}
