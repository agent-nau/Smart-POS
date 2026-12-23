import type { HTMLAttributes } from 'react'

// Composable card, badge and empty-state patterns adapted from the ReUI catalog.
export function Card({ className = '', ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={('card ' + className).trim()} {...props}/>
}
export function CardHeader({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={('card-header ' + className).trim()} {...props}/>
}
export function CardTitle({ className = '', ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={className} {...props}/>
}
export function CardContent({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={('card-content ' + className).trim()} {...props}/>
}
export function Badge({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={('badge ' + className).trim()} {...props}/>
}
export function Empty({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={('empty-state ' + className).trim()} {...props}/>
}
