import type { Output, Rows, Step } from '@/types/workflow'

export function step(result: string, logs: string | string[], input: Rows, output: Output, extra: Partial<Step> = {}): Step {
  return { result, logs: Array.isArray(logs) ? logs : [logs], input, output, status: 'success', ...extra }
}

export const fields = (rows: Rows): Output => ({ type: 'fields', rows })
export const message = (channel: string, to: string, body: string, subject?: string): Output => ({ type: 'message', channel, to, body, subject })
export const checks = (items: Array<[string, string, boolean]>): Output => ({ type: 'checks', items })
export const score = (value: number, band: string, reasons: string[]): Output => ({ type: 'score', score: value, band, reasons })
