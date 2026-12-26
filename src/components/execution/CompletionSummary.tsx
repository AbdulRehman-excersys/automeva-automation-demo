'use client'

import { Check, TriangleAlert } from 'lucide-react'
import { motion } from 'motion/react'
import type { Variant } from '@/types/workflow'

export function CompletionSummary({ variant }: { variant: Variant }) {
  const review = variant.outcome === 'review'
  return (
    <div data-testid="summary">
      <div className="flex items-center gap-3">
        <span className="relative grid size-12 shrink-0 place-items-center">
          <motion.span aria-hidden initial={{ scale: 0.6, opacity: 0.8 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 0.8 }} className={`absolute inset-0 rounded-full ${review ? 'bg-warn' : 'bg-ok'}`} />
          <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ duration: 0.22 }} className={`grid size-12 place-items-center rounded-full ${review ? 'bg-warn' : 'bg-ok'}`} style={{ color: '#07080b' }}>
            {review ? <TriangleAlert /> : <Check strokeWidth={3} />}
          </motion.span>
        </span>
        <div>
          <h3 className="text-lg leading-tight font-semibold">{review ? 'Needs Human Review' : 'Automation Completed Successfully'}</h3>
          <p className="text-sm text-muted">{variant.summary}</p>
        </div>
      </div>
      <motion.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08 } } }} className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {variant.highlights.map((text) => (
          <motion.li key={text} variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }} className="flex items-center gap-2 rounded-lg bg-raised px-3 py-2 text-sm">
            <Check className={`size-4 shrink-0 ${review ? 'text-warn' : 'text-ok'}`} strokeWidth={3} />
            {text}
          </motion.li>
        ))}
      </motion.ul>
      <p className="mt-3 text-xs text-muted">Select any step to see what went in and what came out.</p>
    </div>
  )
}
