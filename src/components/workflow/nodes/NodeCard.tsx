'use client'

import { clsx } from 'clsx'
import { Check, LoaderCircle, Pause, RefreshCw, TriangleAlert, UserCheck } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useFlow } from '@/features/demo/hooks'
import { useDemo } from '@/features/demo/store'
import type { NodeDef, NodeStatus } from '@/types/workflow'

const BORDER: Record<NodeStatus, string> = {
  idle: 'border-white/10',
  running: 'border-accent',
  retrying: 'border-warn',
  waiting: 'border-warn',
  success: 'border-ok/55',
  warning: 'border-warn/65',
  skipped: 'border-white/20 border-dashed',
  bypassed: 'border-white/8 border-dashed opacity-35',
}

function StatusIcon({ status }: { status: NodeStatus }) {
  const map: Partial<Record<NodeStatus, React.ReactNode>> = {
    running: <LoaderCircle className="size-3.5 animate-spin text-accent" />,
    retrying: <RefreshCw className="size-3.5 animate-spin text-warn" />,
    waiting: <UserCheck className="size-3.5 text-warn" />,
    success: <Check className="size-3.5 text-ok" strokeWidth={3} />,
    warning: <TriangleAlert className="size-3.5 text-warn" />,
    skipped: <Pause className="size-3.5 text-muted" />,
  }
  return (
    <span className="grid size-5 shrink-0 place-items-center" role="img" aria-label={`Status: ${status}`}>
      <AnimatePresence initial={false} mode="wait">
        <motion.span key={status} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.13 }}>
          {map[status] ?? <span className="block size-1.5 rounded-full bg-white/20" />}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function NodeCard({ node, tooltip }: { node: NodeDef; tooltip?: boolean }) {
  const { variant } = useFlow()
  const status = useDemo((s) => s.run.nodes[node.id]?.status ?? 'idle')
  const selected = useDemo((s) => s.selected === node.id)
  const select = useDemo((s) => s.select)
  const approve = useDemo((s) => s.approve)
  const step = variant.steps[node.id]
  const Icon = node.icon
  const line =
    status === 'running' ? 'Working…'
    : status === 'retrying' ? 'Retrying…'
    : status === 'waiting' ? 'Needs approval'
    : status === 'bypassed' ? 'Not needed this time'
    : status === 'idle' ? node.kind
    : step!.result

  return (
    <div className="group relative h-full w-full">
      {(status === 'running' || status === 'retrying' || status === 'waiting') && (
        <span aria-hidden className={clsx('node-glow pointer-events-none absolute -inset-1 rounded-2xl', status === 'running' ? 'shadow-[0_0_30px_2px_var(--accent)]' : 'shadow-[0_0_30px_2px_#fbbf24]')} />
      )}
      <button
        type="button"
        data-testid={`node-${node.id}`}
        data-status={status}
        onClick={() => select(node.id)}
        aria-label={`${node.kind}: ${node.title}. ${line}. Open details`}
        className={clsx(
          'nopan relative flex h-full w-full flex-col justify-between rounded-2xl border bg-raised p-3 text-left shadow-lg shadow-black/50 transition-[transform,border-color,opacity] duration-150 hover:-translate-y-0.5',
          BORDER[status],
          selected && 'ring-2 ring-text ring-offset-2 ring-offset-base',
        )}
      >
        <span className="flex items-start gap-2.5">
          <span className={clsx('grid size-8 shrink-0 place-items-center bg-accent/14 text-accent', node.kind === 'Decision' ? 'rounded-full' : 'rounded-lg')}>
            <Icon className="size-4" />
          </span>
          <span className="min-w-0 flex-1 text-sm leading-tight font-semibold">{node.title}</span>
          <StatusIcon status={status} />
        </span>
        <span className={clsx('truncate text-xs', status === 'success' ? 'text-ok' : status === 'warning' || status === 'waiting' || status === 'retrying' ? 'text-warn' : 'text-muted')}>{line}</span>
      </button>
      {status === 'waiting' && (
        <motion.button
          type="button"
          data-testid="approve-node"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => approve(node.id)}
          className="nopan absolute -bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-warn px-4 py-1 text-xs font-bold whitespace-nowrap shadow-lg"
          style={{ color: '#07080b' }}
        >
          Approve
        </motion.button>
      )}
      {tooltip && status !== 'waiting' && (
        <span role="tooltip" className="pointer-events-none absolute top-full left-0 z-20 mt-2 w-60 rounded-lg bg-text p-3 text-xs leading-relaxed opacity-0 shadow-xl transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100" style={{ color: '#07080b' }}>
          {node.description}
        </span>
      )}
    </div>
  )
}
