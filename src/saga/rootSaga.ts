import { all } from 'redux-saga/effects'
import { watchIncrementAsync } from '../sagas/exampleSaga'
import { watchPaymentRequest } from '../sagas/paymentSaga'

export default function* rootSaga() {
  yield all([
    watchIncrementAsync(),
    watchPaymentRequest(),
  ])
}
