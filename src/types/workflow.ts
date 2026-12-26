import type { LucideIcon } from 'lucide-react'

export type Speed = 'normal' | 'fast'
export type NodeStatus = 'idle' | 'running' | 'retrying' | 'waiting' | 'success' | 'warning' | 'skipped' | 'bypassed'
export type RunStatus = 'idle' | 'running' | 'waiting' | 'completed' | 'review'
export type LogTone = 'success' | 'warning' | 'info'
export type Rows = Array<[label: string, value: string]>

export type Output =
  | { type: 'fields'; rows: Rows }
  | { type: 'message'; channel: string; to: string; subject?: string; body: string }
  | { type: 'checks'; items: Array<[label: string, value: string, ok: boolean]> }
  | { type: 'score'; score: number; band: string; reasons: string[] }

export interface NodeDef {
  id: string
  kind: 'Trigger' | 'Process' | 'Decision' | 'Action' | 'Approval' | 'Schedule'
  title: string
  icon: LucideIcon
  /** Position on the canvas in grid units. */
  col: number
  row: number
  description: string
  config: Rows
}

/** What one node does in one scenario. */
export interface Step {
  result: string
  status: 'success' | 'warning' | 'skipped'
  logs: string[]
  input: Rows
  output: Output
  /** First attempt fails with this message, then the step succeeds. */
  retry?: string
  /** The run pauses until a person approves. */
  approval?: { role: string; question: string; approved: string }
}

export interface Variant {
  id: string
  label: string
  steps: Record<string, Step>
  outcome: 'completed' | 'review'
  summary: string
  highlights: string[]
}

export interface Flow {
  id: string
  level: 1 | 2 | 3 | 4
  levelLabel: string
  industry: string
  business: string
  title: string
  intro: string
  accent: string
  /** Multiplies step timings, so long flows stay presentable. */
  pace: number
  nodes: NodeDef[]
  edges: Array<{ from: string; to: string; label?: string }>
  variants: Variant[]
  problem: string
  solution: string
  manual: string[]
  automated: string[]
}

export interface LogEntry {
  id: number
  time: number
  message: string
  tone: LogTone
  nodeId: string
}

export interface NodeState {
  status: NodeStatus
  finishedAt?: number
}

export interface RunState {
  status: RunStatus
  nodes: Record<string, NodeState>
  /** Edge ids ("from>to") carrying a signal right now. */
  travelling: string[]
  log: LogEntry[]
}
