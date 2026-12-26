'use client'

import { clsx } from 'clsx'
import { useEffect, useRef } from 'react'
import { useFlow } from '@/features/demo/hooks'
import { useDemo } from '@/features/demo/store'
import { NodeCard } from './nodes/NodeCard'

export function VerticalFlow() {
  const { flow } = useFlow()
  const run = useDemo((s) => s.run)
  const refs = useRef<Record<string, HTMLDivElement | null>>({})
  const active = flow.nodes.find((n) => ['running', 'waiting'].includes(run.nodes[n.id]?.status ?? ''))?.id
  // Nodes in the same column run side by side (parallel jobs or alternative paths).
  const columns = [...new Set(flow.nodes.map((n) => n.col))].map((col) => flow.nodes.filter((n) => n.col === col))

  useEffect(() => {
    if (active && active !== flow.nodes[0]!.id) refs.current[active]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [active, flow])

  return (
    <ol className="mx-auto max-w-md px-4 py-5" aria-label={`${flow.title} workflow`}>
      {columns.map((nodes, i) => {
        const reached = nodes.some((n) => !['idle', 'bypassed'].includes(run.nodes[n.id]?.status ?? 'idle'))
        return (
          <li key={`${flow.id}-${i}`}>
            {i > 0 && <span aria-hidden className={clsx('mx-auto block h-5 w-0.5 transition-colors', reached ? 'bg-accent' : 'bg-white/15')} />}
            <div className={clsx(nodes.length > 1 && 'grid grid-cols-2 gap-2 rounded-2xl border border-white/8 p-2')}>
              {nodes.map((node) => (
                <div key={node.id} ref={(el) => { refs.current[node.id] = el }} className={clsx(nodes.length > 1 ? 'h-[108px]' : 'h-[92px]', 'scroll-my-24')}>
                  <NodeCard node={node} />
                </div>
              ))}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
