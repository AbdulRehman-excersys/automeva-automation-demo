import { create } from 'zustand'
import { flowById, variantById } from '@/data/flows'
import type { RunState, Speed } from '@/types/workflow'
import { createRunner, initialRun } from './runner'

interface DemoStore {
  flowId: string
  variantId: string
  speed: Speed
  follow: boolean
  selected: string | null
  runId: number
  run: RunState
  start: () => void
  replay: () => void
  reset: () => void
  approve: (nodeId: string) => void
  setFlow: (id: string) => void
  setVariant: (id: string) => void
  setSpeed: (speed: Speed) => void
  setFollow: (follow: boolean) => void
  select: (id: string | null) => void
}

export const isBusy = (run: RunState) => run.status === 'running' || run.status === 'waiting'

let runner: ReturnType<typeof createRunner> | null = null

export const useDemo = create<DemoStore>((set, get) => {
  const begin = () => {
    runner?.stop()
    const { flowId, variantId, speed, runId } = get()
    const flow = flowById(flowId)
    set({ runId: runId + 1 })
    runner = createRunner(flow, variantById(flow, variantId), speed, (change) => set((s) => ({ run: change(s.run) })))
    runner.start()
  }
  const reset = () => {
    runner?.stop()
    runner = null
    set({ run: initialRun(flowById(get().flowId)), selected: null })
  }
  const first = flowById('home')

  return {
    flowId: first.id,
    variantId: first.variants[0]!.id,
    speed: 'normal',
    follow: true,
    selected: null,
    runId: 0,
    run: initialRun(first),
    start: () => {
      if (!isBusy(get().run)) begin()
    },
    replay: begin,
    reset,
    approve: (nodeId) => runner?.approve(nodeId),
    setFlow: (id) => {
      const flow = flowById(id)
      set({ flowId: flow.id, variantId: flow.variants[0]!.id })
      reset()
    },
    setVariant: (variantId) => {
      set({ variantId })
      reset()
    },
    setSpeed: (speed) => {
      if (!isBusy(get().run)) set({ speed })
    },
    setFollow: (follow) => set({ follow }),
    select: (selected) => set({ selected }),
  }
})
