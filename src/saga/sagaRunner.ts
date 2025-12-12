import { runSaga } from 'redux-saga'
import { channel } from './channel'
import rootSaga from './rootSaga'

let started = false

export function startSagaRunner() {
  if (started) return
  started = true

  runSaga({
    channel,
    dispatch: (action) => {
      channel.put(action)
      return action
    },
    getState: () => ({}),
  }, rootSaga)
}
