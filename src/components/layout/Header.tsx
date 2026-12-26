export function Header() {
  return (
    <header className="border-b border-white/8">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
            <rect width="32" height="32" rx="9" fill="#161922" />
            <path d="M9 21 16 10l7 11" fill="none" className="stroke-accent transition-colors" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="9" cy="21" r="3" fill="#eef0f4" />
            <circle cx="16" cy="10" r="3" className="fill-accent" />
            <circle cx="23" cy="21" r="3" fill="#eef0f4" />
          </svg>
          <span className="text-lg font-semibold tracking-tight">
            Automeva <span className="text-accent transition-colors">Flow AI</span>
          </span>
          <span className="hidden text-sm text-muted md:inline">Automation that runs your busywork</span>
        </div>
        <span className="rounded-full border border-white/12 px-3 py-1 text-xs text-muted">
          Simulated demo<span className="hidden sm:inline">: nothing is sent</span>
        </span>
      </div>
    </header>
  )
}
