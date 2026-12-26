'use client'

import { CheckCircle2, TriangleAlert } from 'lucide-react'
import { motion } from 'motion/react'
import type { Output } from '@/types/workflow'

const list = { show: { transition: { staggerChildren: 0.06 } } }
const item = { hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: { duration: 0.17 } } }

/** What a step produced. Used by the live panel and the details drawer. */
export function StepPreview({ output }: { output: Output }) {
  if (output.type === 'fields')
    return (
      <motion.dl variants={list} initial="hidden" animate="show" className="grid gap-x-5 sm:grid-cols-2">
        {output.rows.map(([label, value]) => (
          <motion.div variants={item} key={label} className="border-b border-white/8 py-1.5">
            <dt className="text-[11px] text-muted">{label}</dt>
            <dd className="text-sm font-medium break-words">{value}</dd>
          </motion.div>
        ))}
      </motion.dl>
    )

  if (output.type === 'checks')
    return (
      <motion.ul variants={list} initial="hidden" animate="show" className="space-y-1.5">
        {output.items.map(([label, value, ok]) => (
          <motion.li variants={item} key={label} className="flex items-center gap-2 rounded-lg bg-raised px-3 py-1.5 text-sm">
            {ok ? <CheckCircle2 className="size-4 shrink-0 text-ok" /> : <TriangleAlert className="size-4 shrink-0 text-warn" />}
            <span className="w-28 shrink-0 text-muted">{label}</span>
            <span className="truncate font-medium">{value}</span>
          </motion.li>
        ))}
      </motion.ul>
    )

  if (output.type === 'score')
    return (
      <div className="rounded-xl bg-raised p-4">
        <p className="flex items-baseline gap-2">
          <span className="text-4xl font-semibold text-accent">{output.score}</span>
          <span className="text-sm text-muted">out of 100 · {output.band}</span>
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <motion.div className="h-full origin-left bg-accent" initial={{ scaleX: 0 }} animate={{ scaleX: output.score / 100 }} transition={{ duration: 0.6 }} />
        </div>
        <motion.ul variants={list} initial="hidden" animate="show" className="mt-3 space-y-1 text-sm">
          {output.reasons.map((reason) => (
            <motion.li variants={item} key={reason} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent" />
              {reason}
            </motion.li>
          ))}
        </motion.ul>
      </div>
    )

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="overflow-hidden rounded-xl border border-white/10 bg-raised">
      <div className="flex items-center justify-between gap-3 border-b border-white/8 px-3 py-2 text-xs">
        <span className="truncate">
          <span className="font-semibold text-accent">{output.channel}</span> <span className="text-muted">to {output.to}</span>
        </span>
        <span className="shrink-0 text-muted">Simulated</span>
      </div>
      {output.subject && <p className="px-3 pt-2 text-sm font-semibold">{output.subject}</p>}
      <p className="px-3 py-2 text-[13px] leading-snug whitespace-pre-line">{output.body}</p>
    </motion.div>
  )
}
