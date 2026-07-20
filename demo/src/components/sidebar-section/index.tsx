import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type SidebarSectionProps = {
  title: string
  children: ReactNode
  className?: string
}

export function SidebarSection({ title, children, className }: SidebarSectionProps) {
  return (
    <section className={cn('px-3', className)}>
      <h3 className="mb-1 whitespace-nowrap text-xs font-medium text-muted-foreground">
        {title}
      </h3>
      <div className="flex flex-col gap-0.5">{children}</div>
    </section>
  )
}
