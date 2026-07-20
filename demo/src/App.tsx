import { useState } from 'react'
import { ComponentsSidebar } from './components/components-sidebar'
import { categorySections, topNavItems } from './data/categories'

const titles: Record<string, string> = {
  featured: 'Featured Community UI Components',
  newest: 'Newest Community UI Components',
  'top-authors': 'Top Authors',
  home: 'Home',
  components: 'Components',
}

function resolveTitle(activeId: string) {
  if (titles[activeId]) return titles[activeId]
  for (const section of categorySections) {
    const hit = section.items.find((i) => i.id === activeId)
    if (hit) return hit.label
  }
  const top = topNavItems.find((i) => i.id === activeId)
  return top?.label ?? activeId.replace(/-/g, ' ')
}

export default function App() {
  const [activeId, setActiveId] = useState('featured')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex h-full min-h-svh bg-background text-foreground">
      <ComponentsSidebar
        activeId={activeId}
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        onNavigate={setActiveId}
        onGetStarted={() => setActiveId('ai-chat')}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Components</span>
            <span>/</span>
            <span className="text-foreground capitalize transition-colors duration-200">
              {resolveTitle(activeId)}
            </span>
          </div>
          <button
            type="button"
            className="h-8 rounded-md bg-foreground px-3 text-sm font-medium text-background transition-transform duration-150 active:scale-[0.97]"
          >
            Sign in
          </button>
        </header>
        <div key={activeId} className="main-enter flex-1 p-6">
          <h1 className="text-2xl font-medium tracking-tight text-balance">
            {resolveTitle(activeId)}
          </h1>
          <p className="mt-2 max-w-prose text-sm text-pretty text-muted-foreground">
            Type in the sidebar search to filter categories. Press{' '}
            <kbd className="rounded border border-border px-1.5 py-0.5 text-[11px]">/</kbd> to
            focus search, Esc to clear. Close collapses the rail.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="card-enter aspect-[4/3] rounded-xl border border-border/70 bg-muted/40"
                style={{ ['--i' as string]: i }}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
