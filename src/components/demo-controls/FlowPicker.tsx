'use client'

import { clsx } from 'clsx'
import { motion } from 'motion/react'
import { FLOWS } from '@/data/flows'
import { useDemo } from '@/features/demo/store'

export function FlowPicker() {
  const current = useDemo((s) => s.flowId)
  const setFlow = useDemo((s) => s.setFlow)
  return (
    <div role="group" aria-label="Choose a business workflow" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {FLOWS.map((flow) => {
        const on = flow.id === current
        return (
          <button
            key={flow.id}
            type="button"
            data-testid={`flow-${flow.id}`}
            aria-pressed={on}
            onClick={() => !on && setFlow(flow.id)}
            className={clsx('panel relative overflow-hidden px-4 py-3 text-left transition-[transform,background-color] duration-150 hover:-translate-y-0.5', on ? 'bg-raised' : 'hover:bg-raised/70')}
          >
            {on && <motion.span layoutId="flow-bar" className="absolute inset-x-0 top-0 h-0.5" style={{ background: flow.accent }} />}
            <span className="flex items-center justify-between gap-2 text-xs text-muted">
              <span className="truncate">
                {flow.industry}<span className="max-sm:hidden"> · {flow.nodes.length} steps</span>
              </span>
              <span className="flex gap-0.5" role="img" aria-label={`Complexity ${flow.level} of 4: ${flow.levelLabel}`} title={flow.levelLabel}>
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className="h-1.5 w-3 rounded-full" style={{ background: n <= flow.level ? flow.accent : 'rgb(255 255 255 / 0.14)' }} />
                ))}
              </span>
            </span>
            <span className="mt-1.5 block text-sm leading-tight font-semibold">{flow.title}</span>
          </button>
        )
      })}
    </div>
  )
}
