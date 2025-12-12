import { call, put, takeEvery } from 'redux-saga/effects'
import { useStore } from '../store/useStore'

function fakeApiIncrement(by: number) {
  return new Promise<number>((resolve) => {
    setTimeout(() => resolve(by), 500)
  })
}

function* handleIncrementAsync(action: any) {
  try {
    yield put({ type: 'COUNTER/INCREMENT_STARTED', payload: action.payload })
    const by = yield call(fakeApiIncrement, action.payload.by)
    useStore.getState().increment(by)
    yield put({ type: 'COUNTER/INCREMENT_DONE', payload: { by } })
  } catch (err) {
    yield put({ type: 'COUNTER/INCREMENT_FAILED', payload: { err } })
  }
}

export function* watchIncrementAsync() {
  yield takeEvery('COUNTER/INCREMENT_ASYNC', handleIncrementAsync)
}
