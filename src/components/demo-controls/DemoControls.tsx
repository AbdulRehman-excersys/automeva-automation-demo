'use client'

import { clsx } from 'clsx'
import { LoaderCircle, Play, Repeat, RotateCcw, ScanSearch, UserCheck } from 'lucide-react'
import { useFlow } from '@/features/demo/hooks'
import { isBusy, useDemo } from '@/features/demo/store'
import type { Speed } from '@/types/workflow'

const secondary = 'inline-flex h-11 items-center gap-2 rounded-xl border border-white/12 bg-surface px-3 text-sm font-medium transition-colors duration-150 hover:bg-raised disabled:opacity-40 disabled:hover:bg-surface'

export function DemoControls() {
  const { flow, variant } = useFlow()
  const status = useDemo((s) => s.run.status)
  const run = useDemo((s) => s.run)
  const speed = useDemo((s) => s.speed)
  const follow = useDemo((s) => s.follow)
  const { start, replay, reset, setVariant, setSpeed, setFollow } = useDemo.getState()
  const busy = isBusy(run)
  const finished = status === 'completed' || status === 'review'

  return (
    <div role="group" aria-label="Demo controls" className="flex shrink-0 flex-wrap items-center gap-2">
      <button
        type="button"
        data-testid="run"
        onClick={start}
        disabled={busy}
        className="inline-flex h-12 min-w-52 items-center justify-center gap-2.5 rounded-xl bg-accent px-5 text-base font-semibold text-base shadow-[0_8px_30px_-6px_var(--accent)] transition-[transform,filter] duration-150 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:translate-y-0 disabled:shadow-none max-sm:w-full"
        style={{ color: '#07080b' }}
      >
        {status === 'waiting' ? <UserCheck className="size-5" /> : busy ? <LoaderCircle className="size-5 animate-spin" /> : <Play className="size-5 fill-current" />}
        {status === 'waiting' ? 'Waiting for approval' : busy ? 'Running Automation...' : finished ? 'Run Again' : 'Run Demo'}
      </button>
      <button type="button" data-testid="reset" onClick={reset} disabled={status === 'idle'} className={secondary}>
        <RotateCcw className="size-4" /> Reset Demo
      </button>
      <button type="button" data-testid="replay" onClick={replay} disabled={status === 'idle'} className={secondary}>
        <Repeat className="size-4" /> Replay
      </button>
      <fieldset className="flex h-11 items-center rounded-xl border border-white/12 bg-surface p-1" disabled={busy}>
        <legend className="sr-only">Execution speed</legend>
        {(['normal', 'fast'] as Speed[]).map((value) => (
          <button key={value} type="button" aria-pressed={speed === value} onClick={() => setSpeed(value)} className={clsx('h-full rounded-lg px-3 text-sm font-medium capitalize disabled:opacity-60', speed === value ? 'bg-text text-base' : 'text-muted')} style={speed === value ? { color: '#07080b' } : undefined}>
            {value}
          </button>
        ))}
      </fieldset>
      <label className="sr-only" htmlFor="scenario">Scenario</label>
      <select id="scenario" value={variant.id} onChange={(e) => setVariant(e.target.value)} className="h-11 max-w-60 rounded-xl border border-white/12 bg-surface px-3 text-sm font-medium">
        {flow.variants.map((v) => (
          <option key={v.id} value={v.id}>{v.label}</option>
        ))}
      </select>
      {flow.nodes.length > 8 && (
        <button type="button" aria-pressed={follow} onClick={() => setFollow(!follow)} className={clsx(secondary, 'max-lg:hidden', follow && 'border-accent! text-accent')} title="Camera follows the running step">
          <ScanSearch className="size-4" /> Follow
        </button>
      )}
    </div>
  )
}
