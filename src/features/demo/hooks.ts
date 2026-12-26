import { flowById, variantById } from '@/data/flows'
import { useDemo } from './store'

export function useFlow() {
  const flow = flowById(useDemo((s) => s.flowId))
  const variant = variantById(flow, useDemo((s) => s.variantId))
  return { flow, variant }
}
