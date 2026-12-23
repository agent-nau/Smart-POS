// Adapted from ReUI c-empty-1.
import type { ReactNode } from 'react'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia, EmptyContent } from '@/components/primitives/empty'

export function EmptyPanel({ title, description, icon, action }: {
  title: ReactNode; description?: ReactNode; icon?: ReactNode; action?: ReactNode
}) {
  return <Empty className="empty-panel">
    <EmptyHeader>
      {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
      <EmptyTitle>{title}</EmptyTitle>
      {description && <EmptyDescription>{description}</EmptyDescription>}
    </EmptyHeader>
    {action && <EmptyContent>{action}</EmptyContent>}
  </Empty>
}
