'use client'

import { MotionConfig } from 'motion/react'
import { ActivityLog } from '@/components/activity-log/ActivityLog'
import { DemoControls } from '@/components/demo-controls/DemoControls'
import { FlowPicker } from '@/components/demo-controls/FlowPicker'
import { NodeDrawer } from '@/components/details-panel/NodeDrawer'
import { LivePanel } from '@/components/execution/LivePanel'
import { Header } from '@/components/layout/Header'
import { BusinessSections } from '@/components/sections/BusinessSections'
import { VerticalFlow } from '@/components/workflow/VerticalFlow'
import { WorkflowCanvas } from '@/components/workflow/WorkflowCanvas'
import { useFlow } from '@/features/demo/hooks'
import { useMediaQuery } from '@/hooks/useMediaQuery'

export function DemoWorkspace() {
  const desktop = useMediaQuery('(min-width: 1024px)')
  const { flow } = useFlow()

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ '--accent': flow.accent } as React.CSSProperties} className="aurora bg-no-repeat">
        <Header />
        <main>
          <div className="mx-auto max-w-[1440px] px-4 pt-6 pb-8 lg:px-6">
            <FlowPicker />
            <div className="mt-6 flex flex-col gap-4 border-t border-white/8 pt-6 xl:flex-row xl:items-center xl:justify-between xl:gap-8">
              <div className="min-w-0">
                <h1 className="text-2xl leading-tight font-semibold tracking-tight">{flow.title}</h1>
                <p className="mt-1.5 text-sm leading-relaxed text-pretty text-muted">
                  {flow.business} (fictional). {flow.intro}
                </p>
              </div>
              <DemoControls />
            </div>
            <section aria-label="Workflow" className="canvas-grid mt-6 overflow-hidden rounded-2xl border border-white/8 lg:h-[clamp(300px,36vh,500px)]">
              {desktop === true && <WorkflowCanvas />}
              {desktop === false && <VerticalFlow />}
            </section>
            <div className="mt-4 grid gap-4 lg:h-[clamp(300px,calc(64vh-270px),440px)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] max-lg:[&>section]:h-[26rem]">
              <LivePanel />
              <ActivityLog />
            </div>
          </div>
          <BusinessSections />
        </main>
      </div>
      <NodeDrawer />
    </MotionConfig>
  )
}
