'use client'

import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useState } from 'react'
import { StepPreview } from '@/components/execution/StepPreview'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useFlow } from '@/features/demo/hooks'
import { useDemo } from '@/features/demo/store'
import { clock } from '@/lib/format'
import type { NodeStatus, Rows } from '@/types/workflow'

const STATUS: Record<NodeStatus, [string, 'neutral' | 'accent' | 'ok' | 'warn']> = {
  idle: ['Not run yet', 'neutral'],
  running: ['Running', 'accent'],
  retrying: ['Retrying', 'warn'],
  waiting: ['Waiting for approval', 'warn'],
  success: ['Succeeded', 'ok'],
  warning: ['Needs attention', 'warn'],
  skipped: ['On hold', 'warn'],
  bypassed: ['Not used in this scenario', 'neutral'],
}

function Table({ title, rows }: { title: string; rows: Rows }) {
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold text-muted">{title}</h3>
      <dl className="rounded-lg bg-raised px-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex gap-3 border-b border-white/6 py-2 text-sm last:border-0">
            <dt className="w-28 shrink-0 text-muted">{label}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function NodeDrawer() {
  const { flow, variant } = useFlow()
  const selected = useDemo((s) => s.selected)
  const select = useDemo((s) => s.select)
  const nodes = useDemo((s) => s.run.nodes)
  // Keep the last node so the drawer can animate out with its content.
  const [shown, setShown] = useState<string | null>(null)
  if (selected && selected !== shown) setShown(selected)

  const node = flow.nodes.find((n) => n.id === shown) ?? flow.nodes[0]!
  const step = variant.steps[node.id]
  const state = nodes[node.id] ?? { status: 'idle' as const }
  const [label, tone] = STATUS[state.status]
  const ran = ['success', 'warning', 'skipped'].includes(state.status)

  return (
    <Dialog.Root open={selected !== null} onOpenChange={(open) => !open && select(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-overlay fixed inset-0 z-40 bg-black/65" />
        <Dialog.Content
          className="drawer fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto border-l border-white/10 bg-surface p-5 shadow-2xl"
          style={{ '--accent': flow.accent } as React.CSSProperties}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            document.querySelector<HTMLElement>(`[data-testid="node-${node.id}"]`)?.focus({ preventScroll: true })
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-accent">{node.kind}</p>
              <Dialog.Title className="text-2xl font-semibold tracking-tight">{node.title}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted">{node.description}</Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close details" className="rounded-lg p-1.5 hover:bg-white/10">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <StatusBadge tone={tone}>{label}</StatusBadge>
            <span className="font-mono text-xs text-muted">{state.finishedAt ? clock(state.finishedAt) : 'No timestamp yet'}</span>
          </div>
          <div className="mt-5 space-y-5">
            {step ? (
              <>
                <Table title="Input data" rows={step.input} />
                <section>
                  <h3 className="mb-1 text-xs font-semibold text-muted">{ran ? 'Output data' : 'Output preview'}</h3>
                  <StepPreview output={step.output} />
                </section>
              </>
            ) : (
              <p className="rounded-lg bg-raised p-3 text-sm text-muted">This step is on a path that “{variant.label}” does not use. Change the scenario to see it run.</p>
            )}
            <Table title="Configuration (read only)" rows={node.config} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
