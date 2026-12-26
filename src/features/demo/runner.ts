import type { Flow, LogTone, NodeState, RunState, Speed, Variant } from '@/types/workflow'
import { activeEdges, edgeId } from './graph'

export const TIMING: Record<Speed, { travel: number; work: number }> = {
  normal: { travel: 600, work: 1800 },
  fast: { travel: 240, work: 700 },
}

export const timingFor = (flow: Flow, speed: Speed) => ({
  travel: Math.round(TIMING[speed].travel * flow.pace),
  work: Math.round(TIMING[speed].work * flow.pace),
})

export function initialRun(flow: Flow): RunState {
  return { status: 'idle', nodes: Object.fromEntries(flow.nodes.map((n) => [n.id, { status: 'idle' }])), travelling: [], log: [] }
}

/**
 * Runs one scenario. A node starts when every incoming step has finished, so parallel
 * branches, merges and approvals need no special cases.
 */
export function createRunner(flow: Flow, variant: Variant, speed: Speed, update: (change: (run: RunState) => RunState) => void) {
  const { travel, work } = timingFor(flow, speed)
  const edges = activeEdges(flow, variant)
  const finished = new Set<string>()
  const queued = new Set<string>()
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const awaiting = new Set<string>()

  const later = (ms: number, task: () => void) => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      task()
    }, ms)
    timers.add(timer)
  }

  const setNode = (id: string, node: NodeState) => update((run) => ({ ...run, nodes: { ...run.nodes, [id]: node } }))
  const log = (nodeId: string, message: string, tone: LogTone = 'success') =>
    update((run) => ({ ...run, log: [...run.log, { id: run.log.length + 1, time: Date.now(), message, tone, nodeId }] }))

  function begin(id: string) {
    const step = variant.steps[id]!
    update((run) => ({ ...run, travelling: run.travelling.filter((e) => !e.endsWith(`>${id}`)) }))
    setNode(id, { status: 'running' })
    const tone: LogTone = step.status === 'success' ? 'success' : 'warning'

    if (step.approval) {
      later(work / 2, () => {
        awaiting.add(id)
        setNode(id, { status: 'waiting' })
        log(id, step.logs[0]!, 'info')
        update((run) => ({ ...run, status: 'waiting' }))
      })
      return
    }

    let offset = 0
    if (step.retry) {
      later(work / 2, () => {
        setNode(id, { status: 'retrying' })
        log(id, step.retry!, 'warning')
      })
      offset = work
    }
    step.logs.forEach((message, i) => later(offset + (work * (i + 1)) / (step.logs.length + 1), () => log(id, message, tone)))
    later(offset + work, () => finish(id))
  }

  function finish(id: string) {
    finished.add(id)
    setNode(id, { status: variant.steps[id]!.status, finishedAt: Date.now() })
    for (const { to } of edges.filter((e) => e.from === id)) {
      const incoming = edges.filter((e) => e.to === to)
      if (queued.has(to) || !incoming.every((e) => finished.has(e.from))) continue
      queued.add(to)
      update((run) => ({ ...run, travelling: [...run.travelling, ...incoming.map((e) => edgeId(e.from, e.to))] }))
      later(travel, () => begin(to))
    }
    if (finished.size === Object.keys(variant.steps).length) {
      update((run) => ({ ...run, status: variant.outcome }))
    }
  }

  return {
    start() {
      update(() => {
        const run = initialRun(flow)
        for (const node of flow.nodes) if (!variant.steps[node.id]) run.nodes[node.id] = { status: 'bypassed' }
        return { ...run, status: 'running' }
      })
      flow.nodes.filter((n) => variant.steps[n.id] && !edges.some((e) => e.to === n.id)).forEach((n) => begin(n.id))
    },
    approve(id: string) {
      if (!awaiting.delete(id)) return
      update((run) => ({ ...run, status: 'running' }))
      log(id, variant.steps[id]!.approval!.approved)
      finish(id)
    },
    stop() {
      timers.forEach(clearTimeout)
      timers.clear()
      awaiting.clear()
    },
  }
}

export function progressOf(run: RunState) {
  const states = Object.values(run.nodes).filter((n) => n.status !== 'bypassed')
  return { done: states.filter((n) => ['success', 'warning', 'skipped'].includes(n.status)).length, total: states.length }
}
