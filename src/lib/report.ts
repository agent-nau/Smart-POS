import type { PayMethod, Sale } from '../types'
import { r2, sumLines } from './money'

export const METHODS: PayMethod[] = ['Cash', 'GCash', 'Maya', 'Utang']

export function salesByMethod(sales: Sale[]): Record<PayMethod, number> {
  const result: Record<PayMethod, number> = { Cash: 0, GCash: 0, Maya: 0, Utang: 0 }
  sales.filter((s) => !s.void).forEach((sale) => {
    sale.tenders.forEach((tender) => { result[tender.method] = r2(result[tender.method] + tender.amount) })
  })
  return result
}

export function topItems(sales: Sale[], limit = 5) {
  const map = new Map<string, { name: string; qty: number; amount: number }>()
  sales.filter((s) => !s.void).forEach((sale) => {
    sale.lines.forEach((line) => {
      const entry = map.get(line.name) ?? { name: line.name, qty: 0, amount: 0 }
      entry.qty = r2(entry.qty + line.qty)
      entry.amount = r2(entry.amount + line.price * line.qty)
      map.set(line.name, entry)
    })
  })
  return [...map.values()].sort((a, b) => b.amount - a.amount).slice(0, limit)
}

export function hourlySales(sales: Sale[]) {
  const buckets = new Map<number, number>()
  sales.filter((s) => !s.void).forEach((sale) => {
    const match = /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(sale.time)
    if (!match) return
    let hour = Number(match[1]) % 12
    if (match[3]?.toUpperCase() === 'PM') hour += 12
    buckets.set(hour, r2((buckets.get(hour) ?? 0) + sale.total))
  })
  return [...buckets.entries()].sort((a, b) => a[0] - b[0]).map(([hour, total]) => ({ hour, total }))
}

export const salesTotal = (sales: Sale[]): number =>
  r2(sales.filter((s) => !s.void).reduce((sum, s) => sum + s.total, 0))

export const heldTotal = (lines: { price: number; qty: number }[]): number => sumLines(lines)
