import { ref } from 'vue'
import type { HistoryAction } from '@/data/puzzles'

export function useHistory() {
  const history = ref<HistoryAction[]>([])

  function push(action: HistoryAction) {
    history.value.push(action)
  }

  function pop(): HistoryAction | undefined {
    return history.value.pop()
  }

  function clear() {
    history.value = []
  }

  function canUndo(): boolean {
    return history.value.length > 0
  }

  function pushBatch(actions: HistoryAction[]) {
    for (const action of actions) {
      history.value.push(action)
    }
  }

  return { history, push, pop, clear, canUndo, pushBatch }
}
