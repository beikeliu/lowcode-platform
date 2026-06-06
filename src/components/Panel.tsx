import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

type PanelProps = {
  title: string
  icon: LucideIcon
  children: ReactNode
  className?: string
}

export function Panel({ title, icon: Icon, children, className }: PanelProps) {
  return (
    <section className={['panel', className].filter(Boolean).join(' ')}>
      <div className="panel-title">
        <Icon size={16} />
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  )
}
