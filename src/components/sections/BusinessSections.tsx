'use client'

import { ArrowDown, Building2, CalendarDays, Database, FileSpreadsheet, Globe, Mail, MessageCircle, MessagesSquare, Users } from 'lucide-react'
import { useFlow } from '@/features/demo/hooks'

const INTEGRATIONS = [
  ['Website forms', Globe],
  ['CRM', Database],
  ['Email', Mail],
  ['Slack', MessagesSquare],
  ['Microsoft Teams', Users],
  ['Google Sheets', FileSpreadsheet],
  ['Calendar', CalendarDays],
  ['WhatsApp Business', MessageCircle],
  ['Internal business software', Building2],
] as const

function Steps({ title, note, steps, accent }: { title: string; note: string; steps: string[]; accent?: boolean }) {
  return (
    <div className={`panel p-5 ${accent ? 'border-accent/50!' : ''}`}>
      <h3 className={`text-lg font-semibold ${accent ? 'text-accent' : ''}`}>{title}</h3>
      <p className="mb-3 text-sm text-muted">{note}</p>
      <ol>
        {steps.map((step, i) => (
          <li key={step}>
            {i > 0 && <ArrowDown aria-hidden className={`mx-2.5 size-3.5 ${accent ? 'text-accent' : 'text-white/25'}`} />}
            <span className="flex items-center gap-3 text-sm">
              <span className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${accent ? 'bg-accent/15 text-accent' : 'bg-white/8 text-muted'}`}>{i + 1}</span>
              {step}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function BusinessSections() {
  const { flow } = useFlow()
  return (
    <div className="mx-auto max-w-5xl space-y-16 px-4 py-14">
      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">The business problem</h2>
          <p className="mt-2 text-lg leading-relaxed text-muted">{flow.problem}</p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-accent">The automation solution</h2>
          <p className="mt-2 text-lg leading-relaxed text-muted">{flow.solution}</p>
        </section>
      </div>
      <section>
        <h2 className="mb-4 text-2xl font-semibold tracking-tight">Manual vs automated: {flow.title.toLowerCase()}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Steps title="Manual process" note="A person does each step, when they have time." steps={flow.manual} />
          <Steps title="Automated process" note="The routine steps run by themselves." steps={flow.automated} accent />
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Built around your tools and process</h2>
        <p className="mt-2 text-muted">Automeva can adapt the automation to the tools you already use and the way your team works.</p>
        <p className="mt-3 inline-block rounded-full bg-warn/15 px-3 py-1 text-xs font-semibold text-warn">Example integration options, not active connections in this demo</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {INTEGRATIONS.map(([name, Icon]) => (
            <li key={name} className="panel flex items-center gap-3 px-4 py-3 text-sm">
              <Icon aria-hidden className="size-5 text-accent" />
              {name}
            </li>
          ))}
        </ul>
      </section>
      <footer className="border-t border-white/10 pt-6 text-sm text-muted">
        Automeva Flow AI is a product demonstration. The businesses, people and figures shown are fictional, and every action is simulated.
      </footer>
    </div>
  )
}
