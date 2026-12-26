'use client'

import { ReactFlow, ReactFlowProvider, useReactFlow } from '@xyflow/react'
import { Maximize, Minus, Plus } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { edgeId } from '@/features/demo/graph'
import { useFlow } from '@/features/demo/hooks'
import { useDemo } from '@/features/demo/store'
import { SignalEdge, type SignalEdgeType } from './edges/SignalEdge'
import { FlowNode, type FlowNodeType } from './nodes/FlowNode'

const WIDTH = 204
const HEIGHT = 92
const nodeTypes = { step: FlowNode }
const edgeTypes = { signal: SignalEdge }
const FIT = { padding: '26px', maxZoom: 1.1 } as const

function Canvas() {
  const { flow } = useFlow()
  const ref = useRef<HTMLDivElement>(null)
  const { fitView, zoomIn, zoomOut } = useReactFlow()
  const reduced = useReducedMotion()
  const follow = useDemo((s) => s.follow)
  const [size, setSize] = useState(0)
  // The nodes the camera should look at: running or receiving a signal.
  const focus = useDemo((s) => {
    const ids = Object.entries(s.run.nodes).filter(([, n]) => ['running', 'retrying', 'waiting'].includes(n.status)).map(([id]) => id)
    for (const edge of s.run.travelling) ids.push(...edge.split('>'))
    return [...new Set(ids)].sort().join(',')
  })
  const busy = useDemo((s) => s.run.status === 'running' || s.run.status === 'waiting')
  const following = follow && busy && flow.nodes.length > 8

  const nodes = useMemo<FlowNodeType[]>(
    () =>
      flow.nodes.map((node) => ({
        id: node.id,
        type: 'step',
        position: { x: node.col * 244, y: node.row * 132 },
        width: WIDTH,
        height: HEIGHT,
        // React Flow disables pointer events on non-selectable nodes; ours hold real buttons.
        style: { pointerEvents: 'all' },
        data: { node, hasIn: flow.edges.some((e) => e.to === node.id), hasOut: flow.edges.some((e) => e.from === node.id) },
      })),
    [flow],
  )
  const edges = useMemo<SignalEdgeType[]>(
    () => flow.edges.map((e) => ({ id: edgeId(e.from, e.to), source: e.from, target: e.to, type: 'signal', data: e, focusable: false })),
    [flow],
  )

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => setSize(element.clientWidth))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (following && !focus) return
    const ids = following ? focus.split(',').map((id) => ({ id })) : undefined
    // While following, keep a few neighbours in view so the path stays readable.
    void fitView({ ...FIT, nodes: ids, minZoom: following ? 0.5 : 0.3, maxZoom: following ? 0.95 : FIT.maxZoom, padding: following ? '70px' : FIT.padding, duration: reduced ? 0 : 450 })
  }, [fitView, following, focus, size, nodes, reduced])

  const controls = [
    { label: 'Zoom in', Icon: Plus, run: () => zoomIn({ duration: 160 }) },
    { label: 'Zoom out', Icon: Minus, run: () => zoomOut({ duration: 160 }) },
    { label: 'Fit workflow to screen', Icon: Maximize, run: () => fitView({ ...FIT, duration: 200 }) },
  ]

  return (
    <div ref={ref} className="relative h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={FIT}
        minZoom={0.3}
        maxZoom={1.6}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        elementsSelectable={false}
        zoomOnScroll={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
        aria-label={`${flow.title} workflow, ${flow.nodes.length} steps`}
      />
      <div className="absolute right-3 bottom-3 z-10 flex gap-1">
        {controls.map(({ label, Icon, run }) => (
          <button key={label} type="button" aria-label={label} title={label} onClick={run} className="grid size-8 place-items-center rounded-lg border border-white/10 bg-raised text-muted hover:text-text">
            <Icon className="size-4" />
          </button>
        ))}
      </div>
    </div>
  )
}

export function WorkflowCanvas() {
  const id = useDemo((s) => s.flowId)
  return (
    <ReactFlowProvider key={id}>
      <Canvas />
    </ReactFlowProvider>
  )
}
