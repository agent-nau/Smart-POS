export type Unit = 'pc' | 'kg'
export type PayMethod = 'Cash' | 'GCash' | 'Maya' | 'Utang'
export type PayLabel = PayMethod | 'Split'

export type Item = {
  id: number
  code: string
  name: string
  alt?: string
  price: number
  cat: string
  unit: Unit
  stock: number
}

export type Line = Item & { qty: number }

export type Tender = {
  method: PayMethod
  amount: number
  cid?: number
}

export type Customer = {
  id: number
  name: string
  phone: string
  limit: number
  balance: number
}

export type Sale = {
  no: number
  day: string
  lines: Line[]
  subtotal: number
  vat: number
  discount: number
  total: number
  pay: PayLabel
  tenders: Tender[]
  /** Cash handed over beyond the sale total. */
  change?: number
  time: string
  note: string
  cid?: number
  void?: boolean
  voidTime?: string
  voidReason?: string
}

export type Held = {
  id: number
  lines: Line[]
  time: string
  note: string
}

export type Rec = {
  id: number
  cid: number
  amt: number
  time: string
  day: string
}

export type StoreInfo = {
  name: string
  address: string
  phone: string
  footer: string
}

export type DB = {
  version: number
  seq: number
  day: string
  items: Item[]
  customers: Customer[]
  sales: Sale[]
  held: Held[]
  recs: Rec[]
  store: StoreInfo
}

export type View =
  | null
  | 'weigh'
  | 'pay'
  | 'receipt'
  | 'held'
  | 'credit'
  | 'sales'
  | 'close'
  | 'dashboard'
  | 'inventory'
  | 'shortcuts'

export type ToastTone = 'ok' | 'warn' | 'err'

export type Toast = {
  id: number
  text: string
  tone: ToastTone
}

export type ConfirmRequest = {
  title: string
  body: string
  confirmLabel: string
  tone?: 'default' | 'danger'
  onConfirm: () => void
}
