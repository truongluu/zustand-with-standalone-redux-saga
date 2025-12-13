import { call, put, takeEvery } from 'redux-saga/effects'
import { useStore } from '../store/useStore'
import { COUNTER_ACTIONS, type CounterAction } from '../store/actionTypes'

function fakeApiIncrement(by: number) {
  return new Promise<number>((resolve) => {
    setTimeout(() => resolve(by), 500)
  })
}

function* handleIncrementAsync(action: Extract<CounterAction, { type: typeof COUNTER_ACTIONS.INCREMENT_ASYNC }>) {
  try {
    yield put({ type: COUNTER_ACTIONS.INCREMENT_STARTED, payload: action.payload })
    const by: number = yield call(fakeApiIncrement, action.payload.by)
    useStore.getState().increment(by)
    yield put({ type: COUNTER_ACTIONS.INCREMENT_DONE, payload: { by } })
  } catch (err) {
    yield put({ type: COUNTER_ACTIONS.INCREMENT_FAILED, payload: { err } })
  }
}

export function* watchIncrementAsync() {
  yield takeEvery(COUNTER_ACTIONS.INCREMENT_ASYNC, handleIncrementAsync)
}
