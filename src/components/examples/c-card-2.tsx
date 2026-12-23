// Adapted from ReUI c-card-2, the bordered card header pattern.
import type { ReactNode } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/primitives/card'

export function SectionCard({ title, description, action, children, className = '' }: {
  title: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string
}) {
  return <Card className={className}>
    <CardHeader className="section-card-header border-b">
      <div className="min-w-0">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        {description && <CardDescription className="mt-1">{description}</CardDescription>}
      </div>
      {action}
    </CardHeader>
    <CardContent className="min-w-0">{children}</CardContent>
  </Card>
}

export function StatCard({ label, value, icon, detail }: {
  label: string; value: string; icon: ReactNode; detail?: string
}) {
  return <Card className="stat-card">
    <CardHeader className="flex flex-row items-center justify-between gap-2">
      <CardDescription className="font-medium">{label}</CardDescription>
      <span className="stat-icon" aria-hidden="true">{icon}</span>
    </CardHeader>
    <CardContent>
      <div className="stat-value">{value}</div>
      {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
    </CardContent>
  </Card>
}
