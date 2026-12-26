import { BaseEdge, EdgeLabelRenderer, getBezierPath, type Edge, type EdgeProps } from '@xyflow/react'
import { useFlow } from '@/features/demo/hooks'
import { timingFor } from '@/features/demo/runner'
import { useDemo } from '@/features/demo/store'

export type SignalEdgeType = Edge<{ from: string; to: string; label?: string }, 'signal'>

export function SignalEdge({ id, data, ...props }: EdgeProps<SignalEdgeType>) {
  const [path, labelX, labelY] = getBezierPath(props)
  const { from, to, label } = data!
  const { flow } = useFlow()
  const speed = useDemo((s) => s.speed)
  const runId = useDemo((s) => s.runId)
  const flowing = useDemo((s) => s.run.travelling.includes(id))
  const source = useDemo((s) => s.run.nodes[from]?.status ?? 'idle')
  const target = useDemo((s) => s.run.nodes[to]?.status ?? 'idle')
  const bypassed = source === 'bypassed' || target === 'bypassed'
  const done = !bypassed && !flowing && ['success', 'warning', 'skipped'].includes(source) && target !== 'idle'
  const colour = target === 'warning' || target === 'skipped' || source === 'warning' ? '#fbbf24' : target === 'success' ? '#34d399' : 'var(--accent)'
  const travel = { '--travel': `${timingFor(flow, speed).travel}ms` } as React.CSSProperties

  return (
    <>
      <BaseEdge path={path} style={{ stroke: `rgb(255 255 255 / ${bypassed ? 0.06 : 0.16})`, strokeWidth: 1.5, strokeDasharray: '4 6' }} />
      {done && <path d={path} fill="none" stroke={colour} strokeWidth={2} />}
      {flowing && (
        <g key={runId} style={travel}>
          <path d={path} pathLength={1} fill="none" stroke="var(--accent)" strokeWidth={7} opacity={0.25} className="edge-draw" />
          <path d={path} pathLength={1} fill="none" stroke="var(--accent)" strokeWidth={2} className="edge-draw" />
          <circle r={11} fill="var(--accent)" opacity={0.25} className="signal" style={{ offsetPath: `path('${path}')` }} />
          <circle r={4} fill="#fff" className="signal" style={{ offsetPath: `path('${path}')` }} />
        </g>
      )}
      {label && (
        <EdgeLabelRenderer>
          <span className="absolute rounded-full border border-white/12 bg-base px-2 py-0.5 text-[11px] text-muted" style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`, opacity: bypassed ? 0.35 : 1 }}>
            {label}
          </span>
        </EdgeLabelRenderer>
      )}
    </>
  )
}
