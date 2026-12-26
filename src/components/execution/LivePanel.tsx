'use client'

import { UserCheck } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { runOrder } from '@/features/demo/graph'
import { useFlow } from '@/features/demo/hooks'
import { progressOf } from '@/features/demo/runner'
import { useDemo } from '@/features/demo/store'
import { CompletionSummary } from './CompletionSummary'
import { StepPreview } from './StepPreview'

const STATUS = {
  idle: { label: 'Ready to run', tone: 'neutral' },
  running: { label: 'Running', tone: 'accent' },
  waiting: { label: 'Waiting for approval', tone: 'warn' },
  completed: { label: 'Completed', tone: 'ok' },
  review: { label: 'Needs Human Review', tone: 'warn' },
} as const

export function LivePanel() {
  const { flow, variant } = useFlow()
  const run = useDemo((s) => s.run)
  const approve = useDemo((s) => s.approve)
  const order = runOrder(flow, variant)
  const { done } = progressOf(run)
  const total = order.length
  const finished = run.status === 'completed' || run.status === 'review'
  const live = order.filter((id) => ['running', 'retrying', 'waiting'].includes(run.nodes[id]?.status ?? ''))
  const lastDone = [...order].reverse().find((id) => run.nodes[id]?.status !== 'idle')
  const focus = live[0] ?? lastDone ?? order[0]!
  const node = flow.nodes.find((n) => n.id === focus)!
  const step = variant.steps[focus]!
  const waiting = run.nodes[focus]?.status === 'waiting'
  const parallel = live.length > 1

  return (
    <section aria-label="Live execution" className="panel flex min-h-0 flex-col p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Live execution</h2>
        <StatusBadge tone={STATUS[run.status].tone}>{STATUS[run.status].label}</StatusBadge>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Workflow progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
        <div className={`h-full origin-left transition-transform duration-300 ${run.status === 'review' ? 'bg-warn' : run.status === 'completed' ? 'bg-ok' : 'bg-accent'}`} style={{ transform: `scaleX(${done / total})` }} />
      </div>
      <p className="mt-1.5 text-xs text-muted" data-testid="progress">
        {done} of {total} steps completed{parallel && ` · ${live.length} running at once`}
      </p>
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto" data-testid="live-output">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={finished ? 'summary' : `${flow.id}-${run.status}-${parallel ? 'parallel' : focus}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.13 }}>
            {finished ? (
              <CompletionSummary variant={variant} />
            ) : parallel ? (
              <>
                <h3 className="mb-2 font-semibold">Running at the same time</h3>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {live.map((id) => (
                    <li key={id} className="rounded-xl border border-accent/40 bg-raised p-3">
                      <p className="text-sm font-semibold">{flow.nodes.find((n) => n.id === id)!.title}</p>
                      <p className="text-xs text-muted">{variant.steps[id]!.logs[0]}</p>
                      <span className="mt-2 block h-1 animate-pulse rounded-full bg-accent" />
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <h3 className="mb-2 font-semibold">{run.status === 'idle' ? 'Incoming: ' : ''}{node.title}</h3>
                {waiting && (
                  <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-warn/50 bg-warn/10 p-3">
                    <UserCheck className="size-5 shrink-0 text-warn" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{step.approval!.question}</p>
                      <p className="text-xs text-muted">{step.approval!.role} decides. The workflow is paused.</p>
                    </div>
                    <button type="button" data-testid="approve" onClick={() => approve(focus)} className="rounded-lg bg-warn px-5 py-2 text-sm font-bold" style={{ color: '#07080b' }}>
                      Approve
                    </button>
                  </div>
                )}
                {!waiting && <StepPreview output={step.output} />}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
