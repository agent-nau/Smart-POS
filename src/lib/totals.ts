import type { Line } from '../types'
import { r2, sumLines } from './money'

export type Totals = {
  sub: number
  /** VAT removed from a VAT-inclusive subtotal (senior/PWD only). */
  vatRemoved: number
  /** VAT included in the subtotal (regular sale only). */
  vat: number
  /** 20% senior/PWD discount applied after VAT removal. */
  seniorDisc: number
  /** Combined reduction from subtotal to total. */
  discount: number
  total: number
  items: number
  lines: number
}

export function calcTotals(lines: Line[], senior: boolean): Totals {
  const sub = sumLines(lines)
  const items = r2(lines.reduce((count, l) => count + l.qty, 0))
  const linesCount = lines.length

  if (!senior) {
    const net = r2(sub / 1.12)
    return {
      sub,
      vatRemoved: 0,
      vat: r2(sub - net),
      seniorDisc: 0,
      discount: 0,
      total: sub,
      items,
      lines: linesCount,
    }
  }

  // PH senior/PWD: VAT-exempt first, then 20% off the VAT-free amount.
  const vatRemoved = r2(sub - r2(sub / 1.12))
  const net = r2(sub - vatRemoved)
  const seniorDisc = r2(net * 0.2)
  const total = r2(net - seniorDisc)
  return {
    sub,
    vatRemoved,
    vat: 0,
    seniorDisc,
    discount: r2(vatRemoved + seniorDisc),
    total,
    items,
    lines: linesCount,
  }
}
