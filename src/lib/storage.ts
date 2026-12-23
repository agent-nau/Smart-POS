import type {
  Customer, DB, Held, Item, Line, PayLabel, PayMethod, Rec, Sale, StoreInfo, Tender,
} from '../types'
import { DEFAULT_STORE, MENU } from '../data/menu'
import { dayKey } from './date'
import { r2 } from './money'

export const DB_KEY = 'tindahan-pos-v2'
const LEGACY_KEY = 'tindahan-pos-v1'
const METHODS: PayMethod[] = ['Cash', 'GCash', 'Maya', 'Utang']

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const text = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback)
const amount = (v: unknown, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])

export const freshDB = (): DB => ({
  version: 2,
  seq: 1,
  day: dayKey(),
  items: MENU.map((m) => ({ ...m })),
  customers: [],
  sales: [],
  held: [],
  recs: [],
  store: { ...DEFAULT_STORE },
})

function normItem(raw: unknown, index: number, seen: Set<number>): Item {
  const v = isObj(raw) ? raw : {}
  let id = Math.trunc(amount(v.id, 0))
  if (id <= 0 || seen.has(id)) id = 1000 + index
  seen.add(id)
  const fallback = MENU.find((m) => m.id === id) ?? MENU[index % MENU.length]
  const code = text(v.code) || String(id)
  return {
    id,
    code,
    name: text(v.name) || fallback.name,
    alt: text(v.alt) || undefined,
    price: Math.max(0, r2(amount(v.price, fallback.price))),
    cat: text(v.cat) || fallback.cat,
    unit: v.unit === 'kg' ? 'kg' : 'pc',
    stock: Math.max(0, r2(amount(v.stock, fallback.stock))),
  }
}

function normLine(raw: unknown, index: number): Line {
  const v = isObj(raw) ? raw : {}
  const item = normItem(v, index, new Set([Math.trunc(amount(v.id, 0))]))
  return { ...item, qty: Math.max(0, r2(amount(v.qty, 1))) }
}

function normTender(raw: unknown, fallbackMethod: PayMethod, fallbackAmount: number): Tender {
  const v = isObj(raw) ? raw : {}
  const method = METHODS.includes(v.method as PayMethod) ? (v.method as PayMethod) : fallbackMethod
  const cid = Math.trunc(amount(v.cid, 0))
  return {
    method,
    amount: Math.max(0, r2(amount(v.amount, fallbackAmount))),
    ...(method === 'Utang' && cid > 0 ? { cid } : {}),
  }
}

function normSale(raw: unknown, index: number): Sale {
  const v = isObj(raw) ? raw : {}
  const total = Math.max(0, r2(amount(v.total)))
  const payRaw = text(v.pay, 'Cash') as PayLabel
  const pay: PayLabel = payRaw === 'Split' ? 'Split' : METHODS.includes(payRaw as PayMethod) ? payRaw : 'Cash'
  const tenders = list(v.tenders)
  return {
    no: Math.max(1, Math.trunc(amount(v.no, index + 1))),
    day: text(v.day) || dayKey(),
    lines: list(v.lines).map(normLine),
    subtotal: Math.max(0, r2(amount(v.subtotal, total))),
    vat: Math.max(0, r2(amount(v.vat))),
    discount: Math.max(0, r2(amount(v.discount))),
    total,
    pay,
    tenders: tenders.length
      ? tenders.map((t) => normTender(t, pay === 'Split' ? 'Cash' : pay, total))
      : [{ method: pay === 'Split' ? 'Cash' : pay, amount: total }],
    change: Math.max(0, r2(amount(v.change))),
    time: text(v.time) || '--:--',
    note: text(v.note) || 'Dine-in',
    cid: Math.trunc(amount(v.cid, 0)) || undefined,
    void: v.void === true,
    voidTime: text(v.voidTime) || undefined,
    voidReason: text(v.voidReason) || undefined,
  }
}

function normCustomer(raw: unknown, index: number): Customer {
  const v = isObj(raw) ? raw : {}
  return {
    id: Math.trunc(amount(v.id, index + 1)) || index + 1,
    name: text(v.name) || 'Walang pangalan',
    phone: text(v.phone),
    limit: Math.max(0, r2(amount(v.limit, 500))),
    balance: r2(amount(v.balance)),
  }
}

function normHeld(raw: unknown, index: number): Held {
  const v = isObj(raw) ? raw : {}
  return {
    id: Math.trunc(amount(v.id, Date.now() + index)) || Date.now() + index,
    lines: list(v.lines).map(normLine),
    time: text(v.time) || '--:--',
    note: text(v.note) || 'Dine-in',
  }
}

function normRec(raw: unknown, index: number): Rec {
  const v = isObj(raw) ? raw : {}
  return {
    id: Math.trunc(amount(v.id, index + 1)) || index + 1,
    cid: Math.trunc(amount(v.cid)),
    amt: Math.max(0, r2(amount(v.amt))),
    time: text(v.time) || '--:--',
    day: text(v.day) || dayKey(),
  }
}

function normStore(raw: unknown): StoreInfo {
  const v = isObj(raw) ? raw : {}
  return {
    name: text(v.name) || DEFAULT_STORE.name,
    address: text(v.address, DEFAULT_STORE.address),
    phone: text(v.phone, DEFAULT_STORE.phone),
    footer: text(v.footer, DEFAULT_STORE.footer),
  }
}

/** Accepts v1 (stock map) and v2 (items array) shapes; never throws. */
export function toDB(raw: unknown): DB | null {
  if (!isObj(raw)) return null
  const legacyStock = isObj(raw.stock) ? raw.stock : null
  const sourceItems = Array.isArray(raw.items)
    ? raw.items
    : MENU.map((m) => ({ ...m, stock: legacyStock ? amount(legacyStock[m.id], m.stock) : m.stock }))

  const seen = new Set<number>()
  const items = list(sourceItems).map((it, i) => normItem(it, i, seen))
  const sales = list(raw.sales).map(normSale)
  const recs = list(raw.recs).map(normRec)
  const maxNo = sales.reduce((max, s) => Math.max(max, s.no), 0)

  return {
    version: 2,
    seq: Math.max(1, Math.trunc(amount(raw.seq, 0)), maxNo + 1),
    day: text(raw.day) || dayKey(),
    items,
    customers: list(raw.customers).map(normCustomer),
    sales,
    held: list(raw.held).map(normHeld),
    recs,
    store: normStore(raw.store),
  }
}

export function loadDB(): DB {
  if (typeof window === 'undefined') return freshDB()
  try {
    const raw = window.localStorage.getItem(DB_KEY) ?? window.localStorage.getItem(LEGACY_KEY)
    if (!raw) return freshDB()
    return toDB(JSON.parse(raw) as unknown) ?? freshDB()
  } catch {
    return freshDB()
  }
}

export function saveDB(db: DB): boolean {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db))
    return true
  } catch {
    return false
  }
}

export function exportDB(db: DB): string {
  return JSON.stringify({ ...db, exportedAt: new Date().toISOString() }, null, 2)
}

/** Strict enough to reject a random JSON file before it replaces live data. */
export function parseBackup(textValue: string): DB {
  const parsed: unknown = JSON.parse(textValue)
  const db = toDB(parsed)
  if (!db || !isObj(parsed)) {
    throw new Error('Hindi mabasa ang backup file.')
  }
  if (!Array.isArray(parsed.items) && !isObj(parsed.stock)) {
    throw new Error('Hindi mabasa ang backup file.')
  }
  return db
}
