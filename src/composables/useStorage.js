import { effectScope, ref, watch } from 'vue'

const cache = {}
const scope = effectScope(true)

export function useStorage(key, initial) {
  if (cache[key]) return cache[key]

  const name = `maquette:${key}`
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(name))
  } catch {
    saved = null
  }

  const state = ref(saved ?? initial)
  scope.run(() =>
    watch(
      state,
      (value) => {
        try {
          localStorage.setItem(name, JSON.stringify(value))
        } catch {
          return
        }
      },
      { deep: true, flush: 'sync' },
    ),
  )
  return (cache[key] = state)
}
