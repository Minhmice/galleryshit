import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../lib/cn'

type SidebarAgentsCardProps = {
  className?: string
  title?: string
  description?: string
  ctaLabel?: string
  onGetStarted?: () => void
  defaultOpen?: boolean
}

export function SidebarAgentsCard({
  className,
  title = 'Using agents',
  description = "Enable agentic workflows with 21st's powerful MCP server.",
  ctaLabel = 'Get started',
  onGetStarted,
  defaultOpen = true,
}: SidebarAgentsCardProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className={cn('border-t border-border/70 bg-background p-3', className)}>
      <div className="rounded-lg border border-border/70 bg-card p-3 text-[0.8125rem] text-card-foreground shadow-[0_1px_4px_-2px_rgba(0,0,0,0.12)] transition-shadow duration-200 hover:shadow-[0_4px_12px_-4px_rgba(0,0,0,0.35)]">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-2 text-left font-medium text-foreground"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <span>{title}</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted-foreground transition-transform duration-200 ease-out',
              open && 'rotate-180',
            )}
          />
        </button>
        <div
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
            open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
          )}
        >
          <div className="overflow-hidden">
            <div className="mt-3 space-y-3">
              <p className="text-muted-foreground leading-snug">{description}</p>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  onGetStarted?.()
                }}
                className="inline-flex h-8 w-full items-center justify-center rounded-md border border-border bg-foreground/5 text-sm font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-foreground/10 active:scale-[0.98]"
              >
                {ctaLabel}
                <span className="ml-1 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
