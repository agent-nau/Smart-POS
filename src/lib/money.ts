/** Round to centavos without binary float drift. */
export const r2 = (n: number): number =>
  Math.round((Number.isFinite(n) ? n : 0) * 100 + Number.EPSILON) / 100

/** Positive finite number from user input; anything else is zero. */
export const num = (value: string): number => {
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

/** Keep only digits and the first decimal point. */
export const decimal = (value: string): string => {
  const cleaned = value.replace(/[^\d.]/g, '')
  const first = cleaned.indexOf('.')
  if (first === -1) return cleaned
  return cleaned.slice(0, first + 1) + cleaned.slice(first + 1).replace(/\./g, '')
}

export const peso = (n: number): string =>
  '₱' + r2(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const pesoPlain = (n: number): string => r2(n).toFixed(2)

export const qtyText = (l: { qty: number; unit: string }): string =>
  l.unit === 'kg' ? `${r2(l.qty)} kg` : String(l.qty)

export const sumLines = (lines: { price: number; qty: number }[]): number =>
  r2(lines.reduce((total, line) => total + r2(line.price * line.qty), 0))
