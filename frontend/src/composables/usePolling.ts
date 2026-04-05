import { ref, onUnmounted } from 'vue'

export function usePolling(fn: () => Promise<boolean>, intervalMs: number = 1000) {
  const isPolling = ref(false)
  let timer: ReturnType<typeof setInterval> | null = null

  function start() {
    if (timer) return
    isPolling.value = true
    timer = setInterval(async () => {
      const shouldStop = await fn()
      if (shouldStop) stop()
    }, intervalMs)
  }

  function stop() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    isPolling.value = false
  }

  onUnmounted(stop)

  return { start, stop, isPolling }
}
