import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FLOWS } from '@/data/flows'
import { activeEdges, runOrder } from '@/features/demo/graph'
import { initialRun, progressOf } from '@/features/demo/runner'
import { useDemo } from '@/features/demo/store'
import { validateEnquiry } from '@/services/enquiry'
import type { Speed } from '@/types/workflow'

const cases = FLOWS.flatMap((flow) => flow.variants.map((variant) => [`${flow.id}/${variant.id}`, flow, variant] as const))

/** Runs to the end, approving whenever asked. Returns the time spent running. */
function playOut() {
  let ms = 0
  for (let i = 0; i < 2000; i++) {
    const { run, approve } = useDemo.getState()
    if (run.status === 'completed' || run.status === 'review') return ms
    const waiting = Object.entries(run.nodes).find(([, n]) => n.status === 'waiting')
    if (waiting) approve(waiting[0])
    else {
      vi.advanceTimersByTime(100)
      ms += 100
    }
  }
  throw new Error('run did not finish')
}

function load(flowId: string, variantId: string, speed: Speed) {
  const s = useDemo.getState()
  s.reset()
  s.setFlow(flowId)
  s.setVariant(variantId)
  s.setSpeed(speed)
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  useDemo.getState().reset()
  vi.useRealTimers()
})

describe('flow definitions', () => {
  it('has four flows of rising complexity', () => {
    expect(FLOWS.map((f) => f.level)).toEqual([1, 2, 3, 4])
    const sizes = FLOWS.map((f) => f.nodes.length)
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b))
  })
  it.each(cases)('%s is one connected graph with a single trigger', (_, flow, variant) => {
    const edges = activeEdges(flow, variant)
    const roots = runOrder(flow, variant).filter((id) => !edges.some((e) => e.to === id))
    expect(roots).toHaveLength(1)
    expect(Object.keys(variant.steps).every((id) => flow.nodes.some((n) => n.id === id))).toBe(true)
  })
})

describe('runs', () => {
  it.each(cases)('%s finishes in time at both speeds', (_, flow, variant) => {
    for (const [speed, limit] of [['normal', 30_000], ['fast', 12_000]] as const) {
      load(flow.id, variant.id, speed)
      useDemo.getState().start()
      expect(playOut()).toBeLessThanOrEqual(limit)
      const { run } = useDemo.getState()
      expect(run.status).toBe(variant.outcome)
      expect(progressOf(run)).toEqual({ done: Object.keys(variant.steps).length, total: Object.keys(variant.steps).length })
      expect(run.travelling).toEqual([])
    }
  })
  it('starts parallel jobs together and waits for all of them', () => {
    load('agency', 'standard', 'normal')
    useDemo.getState().start()
    const jobs = ['invoice', 'workspace', 'channel', 'folders']
    while (useDemo.getState().run.nodes.invoice!.status !== 'running') vi.advanceTimersByTime(50)
    expect(jobs.map((id) => useDemo.getState().run.nodes[id]!.status)).toEqual(Array(4).fill('running'))
    expect(useDemo.getState().run.nodes.ready!.status).toBe('idle')
  })
  it('pauses for approval until a person approves', () => {
    load('agency', 'standard', 'fast')
    useDemo.getState().start()
    vi.advanceTimersByTime(60_000)
    expect(useDemo.getState().run.status).toBe('waiting')
    expect(useDemo.getState().run.nodes.welcome!.status).toBe('idle')
    useDemo.getState().approve('approve')
    vi.advanceTimersByTime(60_000)
    expect(useDemo.getState().run.status).toBe('completed')
  })
  it('retries the failed payment', () => {
    load('supply', 'exceptions', 'fast')
    useDemo.getState().start()
    playOut()
    expect(useDemo.getState().run.log.some((l) => l.message.includes('retrying'))).toBe(true)
  })
  it('skips nodes that are not on the chosen path', () => {
    load('realty', 'hot', 'fast')
    useDemo.getState().start()
    playOut()
    expect(useDemo.getState().run.nodes.listings!.status).toBe('bypassed')
  })
  it('ignores a second start and cancels cleanly on reset', () => {
    load('home', 'complete', 'normal')
    useDemo.getState().start()
    const { runId } = useDemo.getState()
    useDemo.getState().start()
    expect(useDemo.getState().runId).toBe(runId)
    vi.advanceTimersByTime(4000)
    useDemo.getState().reset()
    vi.runAllTimers()
    expect(useDemo.getState().run).toEqual(initialRun(FLOWS[0]!))
  })
  it('reports the missing field in the incomplete enquiry', () => {
    expect(validateEnquiry({ customer: 'A', email: 'a@example.com', service: '', message: 'm', source: 's' }).missing).toEqual(['Service'])
  })
})
