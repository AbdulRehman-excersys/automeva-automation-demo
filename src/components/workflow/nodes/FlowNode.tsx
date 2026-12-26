import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import type { NodeDef } from '@/types/workflow'
import { NodeCard } from './NodeCard'

export type FlowNodeType = Node<{ node: NodeDef; hasIn: boolean; hasOut: boolean }, 'step'>

export function FlowNode({ data }: NodeProps<FlowNodeType>) {
  return (
    <>
      {data.hasIn && <Handle type="target" position={Position.Left} isConnectable={false} />}
      <NodeCard node={data.node} tooltip />
      {data.hasOut && <Handle type="source" position={Position.Right} isConnectable={false} />}
    </>
  )
}
