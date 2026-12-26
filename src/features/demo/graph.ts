import type { Flow, Variant } from '@/types/workflow'

export const edgeId = (from: string, to: string) => `${from}>${to}`

/** Edges that are part of this scenario: both ends run. */
export const activeEdges = (flow: Flow, variant: Variant) => flow.edges.filter((e) => variant.steps[e.from] && variant.steps[e.to])

/** Nodes in the order they become ready (for lists and previews). */
export function runOrder(flow: Flow, variant: Variant): string[] {
  const edges = activeEdges(flow, variant)
  const order: string[] = []
  const pending = flow.nodes.map((n) => n.id).filter((id) => variant.steps[id])
  while (pending.length) {
    const next = pending.findIndex((id) => edges.every((e) => e.to !== id || order.includes(e.from)))
    if (next < 0) throw new Error(`Cycle in flow ${flow.id}`)
    order.push(...pending.splice(next, 1))
  }
  return order
}
