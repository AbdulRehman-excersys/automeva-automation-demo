'use client'

import { CheckCircle2, CircleDot, TriangleAlert } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useDemo } from '@/features/demo/store'
import { clock } from '@/lib/format'

const ICONS = {
  info: <CircleDot className="size-4 text-accent" />,
  success: <CheckCircle2 className="size-4 text-ok" />,
  warning: <TriangleAlert className="size-4 text-warn" />,
}

export function ActivityLog() {
  const log = useDemo((s) => s.run.log)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Scroll only the log, never the page.
    box.current?.scrollTo({ top: box.current.scrollHeight })
  }, [log.length])

  return (
    <section aria-label="Activity log" className="panel flex min-h-0 flex-col p-4">
      <h2 className="text-sm font-semibold">Activity timeline</h2>
      <div ref={box} className="mt-2 min-h-0 flex-1 overflow-y-auto" tabIndex={0} role="log" aria-live="polite">
        {log.length === 0 ? (
          <p className="text-sm text-muted">Press <strong className="text-text">Run Demo</strong> and each action appears here as it happens.</p>
        ) : (
          <ol>
            {log.map((entry) => (
              <motion.li key={entry.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.17 }} className="flex items-start gap-2.5 border-b border-white/6 py-1.5 last:border-0">
                <span className="mt-0.5">{ICONS[entry.tone]}</span>
                <time className="mt-0.5 font-mono text-[11px] text-muted">{clock(entry.time)}</time>
                <span className="text-sm">{entry.message}</span>
              </motion.li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
