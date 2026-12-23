/** Local calendar day (not UTC, which shifts past midnight in the PH). */
export const dayKey = (date = new Date()): string => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const timeNow = (): string =>
  new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', hour12: true })

export const dateNow = (): string =>
  new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

export const prettyDay = (key: string): string => {
  const [y, m, d] = key.split('-').map(Number)
  if (!y || !m || !d) return key
  return new Date(y, m - 1, d).toLocaleDateString('en-PH', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  })
}

export const stamp = (): string => `${dateNow()} · ${timeNow()}`
