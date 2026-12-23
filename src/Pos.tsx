import { useEffect, useMemo, useRef, useState } from 'react'
import { T } from './i18n'
import { Search, Plus, Minus, ShoppingBasket, ReceiptText, Clock, Bookmark, CreditCard, ArrowRight, Trash2, Printer, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/primitives/button'
import { Input } from '@/components/primitives/input'
import { Badge } from '@/components/primitives/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/primitives/dialog'
import { EmptyPanel } from '@/components/examples/c-empty-1'
import { MENU } from './data/menu'
import { dayKey } from './lib/date'
import { loadDB, saveDB, type DB, type Sale, type Held } from './lib/register-store'
import type { Item, Line, PayMethod as Pay } from './types'
export { MENU, loadDB }
export type { DB }


export const peso = (n: number) => '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const now = () => new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })
export const r2 = (n: number) => Math.round(n * 100) / 100
const pl = (p: string) => (p === 'Utang' ? T("Credit") : p)
const qtyText = (l: { qty: number; unit: string }) => (l.unit === 'kg' ? r2(l.qty) + ' kg' : String(l.qty))

const LOW = 5

type View = null | 'khata' | 'sales' | 'held' | 'close' | 'weigh' | 'pay' | 'receipt'

export default function Pos({ onCredit }: { onCredit: () => void }) {
  const [db, setDb] = useState<DB>(loadDB)
  const [cat, setCat] = useState('Lahat')
  const [q, setQ] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const [draft] = useState<{ cart: Line[]; dineIn: boolean; disc: boolean }>(() => {
    try { return JSON.parse(sessionStorage.getItem('tindahan-register-draft') || 'null') || { cart: [], dineIn: true, disc: false } }
    catch { return { cart: [], dineIn: true, disc: false } }
  })
  const [cart, setCart] = useState<Line[]>(draft.cart)
  const [dineIn, setDineIn] = useState(draft.dineIn)
  const [disc, setDisc] = useState(draft.disc)
  useEffect(() => {
    try { sessionStorage.setItem('tindahan-register-draft', JSON.stringify({ cart, dineIn, disc })) } catch { /* storage unavailable */ }
  }, [cart, dineIn, disc])
  const [view, setView] = useState<View>(null)
  const [pay, setPay] = useState<Pay | 'Split'>('Cash')
  const [splitCash, setSplitCash] = useState('')
  const [splitMethod, setSplitMethod] = useState<'GCash' | 'Maya'>('GCash')
  const [tendered, setTendered] = useState('')
  const [cid, setCid] = useState(0)
  const [receipt, setReceipt] = useState<Sale | null>(null)
  const [weigh, setWeigh] = useState<Item | null>(null)
  const [wMode, setWMode] = useState<'kg' | 'amt'>('kg')
  const [wVal, setWVal] = useState('')
  const [counted, setCounted] = useState('')

  useEffect(() => {
    saveDB(db)
  }, [db])

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName) && !view) { e.preventDefault(); searchRef.current?.focus() }
      if (e.key === 'F9' && cart.length && !view) { e.preventDefault(); setView('pay') }
      if (e.key === 'Escape') setView(null)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [cart.length, view])

  const CATS = ['Lahat', ...Array.from(new Set(db.items.map(m => m.cat)))]
  const live = db.sales.filter(s => !s.void && s.day === dayKey())
  const inCart = (id: number) => cart.find(l => l.id === id)?.qty ?? 0
  const left = (it: Item) => r2((db.stock[it.id] ?? 0) - inCart(it.id))

  const shown = db.items.filter(
    m => (cat === 'Lahat' || m.cat === cat) && (m.name + ' ' + (m.alt ?? '') + ' ' + m.cat + ' ' + m.code).toLowerCase().includes(q.trim().replace(/^\//, '').toLowerCase()),
  )

  const t = useMemo(() => {
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0)
    const vatEx = disc ? sub / 1.12 : sub
    const total = disc ? vatEx * 0.8 : sub
    const vat = disc ? 0 : sub - sub / 1.12
    return { sub, total: r2(total), vat, count: cart.length }
  }, [cart, disc])

  const add = (it: Item, qty = 1) => {
    if (qty <= 0) return
    setCart(c =>
      c.find(l => l.id === it.id)
        ? c.map(l => (l.id === it.id ? { ...l, qty: r2(l.qty + qty) } : l))
        : [...c, { ...it, qty: r2(qty) }],
    )
  }
  const pick = (it: Item) => {
    if (left(it) <= 0) return
    if (it.unit === 'kg') { setWeigh(it); setWVal(''); setWMode('kg'); setView('weigh') } else add(it)
  }
  const change = (id: number, d: number) =>
    setCart(c => c.map(l => (l.id === id ? { ...l, qty: Math.min(db.stock[id] ?? 0, r2(l.qty + d * (l.unit === 'kg' ? 0.25 : 1))) } : l)).filter(l => l.qty > 0))

  const wQty = weigh ? (wMode === 'kg' ? parseFloat(wVal) || 0 : (parseFloat(wVal) || 0) / weigh.price) : 0
  const confirmWeigh = () => {
    if (weigh && wQty > 0) add(weigh, Math.min(wQty, left(weigh)))
    setView(null)
  }

  const cash = parseFloat(tendered) || 0
  const cust = db.customers.find(c => c.id === cid)
  const creditOk = !!cust && cust.balance + t.total <= cust.limit
  const stockOk = cart.every(l => l.qty > 0 && l.qty <= (db.stock[l.id] ?? 0))
  const cashPart = r2(Number(splitCash) || 0)
  const canPay = cart.length > 0 && stockOk && (pay === 'Cash' ? cash >= t.total : pay === 'Utang' ? creditOk : pay === 'Split' ? cashPart > 0 && cashPart < t.total : true)
  const quick = Array.from(new Set([Math.ceil(t.total), 100, 200, 500, 1000])).filter(n => n >= t.total).sort((a, b) => a - b).slice(0, 4)

  const confirm = () => {
    if (!canPay) return
    const sale: Sale = {
      no: db.seq, day: dayKey(), lines: cart, subtotal: r2(t.sub), vat: r2(t.vat), discount: r2(t.sub - t.total), total: t.total, pay, time: now(),
      tenders: pay === 'Split'
        ? [{ method: 'Cash', amount: cashPart }, { method: splitMethod, amount: r2(t.total - cashPart) }]
        : [{ method: pay, amount: t.total, ...(pay === 'Utang' ? { cid } : {}) }],
      note: (dineIn ? 'Dine-in' : 'Take-out') + (disc ? ' · Senior/PWD' : ''),
      cid: pay === 'Utang' ? cid : undefined,
    }
    setDb(d => {
      const stock = { ...d.stock }
      cart.forEach(l => { stock[l.id] = Math.max(0, r2((stock[l.id] ?? 0) - l.qty)) })
      const customers = pay === 'Utang' ? d.customers.map(c => (c.id === cid ? { ...c, balance: r2(c.balance + t.total) } : c)) : d.customers
      return { ...d, stock, customers, seq: d.seq + 1, sales: [...d.sales, sale] }
    })
    setReceipt(sale); setView('receipt')
    setCart([]); setTendered(''); setSplitCash(''); setDisc(false); setPay('Cash'); setCid(0)
  }

  const refund = (s: Sale) => {
    if (!window.confirm(`${T("Return order")} #${s.no}? ${T("Stock and payment will be reversed.")}`)) return
    setDb(d => {
      const stock = { ...d.stock }
      s.lines.forEach(l => { stock[l.id] = r2((stock[l.id] ?? 0) + l.qty) })
      const credits = s.tenders.filter(t => t.method === 'Utang');
      const customers = d.customers.map(c => ({ ...c, balance: r2(Math.max(0, c.balance - credits.filter(t => t.cid === c.id).reduce((a, t) => a + t.amount, 0))) }))
      return { ...d, stock, customers, sales: d.sales.map(x => (x.no === s.no ? { ...x, void: true } : x)) }
    })
  }

  const hold = () => {
    setDb(d => ({ ...d, held: [...d.held, { id: Date.now(), lines: cart, time: now(), note: (dineIn ? 'Dine-in' : 'Take-out') + (disc ? ' · Senior/PWD' : ''), disc, dineIn }] }))
    setCart([]); setDisc(false); setDineIn(true)
  }
  const recall = (h: Held) => {
    if (cart.length) return
    setCart(h.lines); setDisc(h.disc ?? h.note.includes('Senior/PWD')); setDineIn(h.dineIn ?? !h.note.includes('Take-out'))
    setDb(d => ({ ...d, held: d.held.filter(x => x.id !== h.id) }))
    setView(null)
  }

  const sum = (p: Pay) => live.reduce((a, s) => a + s.tenders.filter(t => t.method === p).reduce((n, t) => n + t.amount, 0), 0)
  const recTotal = db.recs.filter(r => r.day === dayKey()).reduce((a, r) => a + r.amt, 0)
  const expectedCash = sum('Cash') + recTotal
  const variance = (parseFloat(counted) || 0) - expectedCash
  const today = live.reduce((a, s) => a + s.total, 0)
  const lowItems = db.items.filter(m => (db.stock[m.id] ?? 0) <= LOW)

  const titles: Record<Exclude<View, null>, string> = {
    weigh: weigh?.name ?? T('By kilo'), pay: T('Payment'), held: T('Held orders'),
    sales: T("Today's sales"), close: T('Close day'), receipt: T('Thank you!'), khata: T('Customer credit'),
  }
  return <div className="page-stack register-page">
    <div className="page-heading">
      <div><p className="overline">Register</p><h1>{T('Sales (POS)')}</h1><p className="muted">Select items and complete an order.</p></div>
      <div className="option-group">
        <Button variant="outline" onClick={() => setView('held')}><Bookmark/> {T('On hold')}{db.held.length ? ' (' + db.held.length + ')' : ''}</Button>
        <Button variant="outline" onClick={() => setView('sales')}><ReceiptText/> {T('Sales')}</Button>
        <Button variant="outline" onClick={() => setView('close')}><Clock/> {T('Close day')}</Button>
      </div>
    </div>
    <div className="register-grid">
      <section className="catalog-panel">
        <div className="catalog-toolbar"><div className="search-wrap"><Search size={18}/><Input ref={searchRef} type="search" aria-label="Search menu" placeholder={T('Search items (e.g. rice, bigas)…')} value={q} onChange={e => { setQ(e.target.value); setCat('Lahat') }}/></div><kbd>/</kbd></div>
        <div className="category-strip" role="group" aria-label="Menu categories">
          {CATS.map(c => <Button key={c} size="sm" variant={cat === c ? 'secondary' : 'outline'} aria-pressed={cat === c} onClick={() => { setCat(c); setQ('') }}>{c}</Button>)}
        </div>
        {lowItems.length > 0 && <div className="notice"><AlertTriangle size={16}/> {T('Low stock')} · {lowItems.length} items</div>}
        {!shown.length ? <EmptyPanel icon={<Search/>} title="No matching items" description="Try another search or clear the filters." action={<Button variant="outline" onClick={() => { setQ(''); setCat('Lahat') }}>Clear filters</Button>}/> :
          <div className="product-grid">{shown.map(m => {
            const available = left(m)
            return <button className="product-card" key={m.id} disabled={available <= 0} onClick={() => pick(m)} aria-label={m.name + ', ' + peso(m.price) + ', ' + available + ' available'}>
              <span className="product-category">{m.cat}</span>
              <strong>{m.name}</strong>
              <span className="product-bottom"><span className="money">{peso(m.price)}{m.unit === 'kg' && <small> / kg</small>}</span><span className="add-icon"><Plus size={16}/></span></span>
              <span className={'stock-label' + (available <= LOW ? ' stock-low' : '')}>{available <= 0 ? T('Sold out') : available + ' ' + (m.unit === 'kg' ? 'kg' : T('left'))}</span>
            </button>
          })}</div>}
      </section>
      <aside className="checkout-panel" id="checkout">
        <div className="checkout-header"><div><p className="overline">Checkout</p><h2>{T('Current order')}</h2></div><Badge variant="secondary">{t.count} {T('items')}</Badge></div>
        <div className="option-group order-type">
          <Button variant={dineIn ? 'secondary' : 'outline'} aria-pressed={dineIn} onClick={() => setDineIn(true)}>Dine-in</Button>
          <Button variant={!dineIn ? 'secondary' : 'outline'} aria-pressed={!dineIn} onClick={() => setDineIn(false)}>Take-out</Button>
        </div>
        <div className="cart-lines" aria-live="polite">
          {!cart.length ? <EmptyPanel icon={<ShoppingBasket/>} title={T('No items yet. Pick from the menu.')}/> : cart.map(l => <div className="cart-line" key={l.id}>
            <div className="cart-line-heading"><strong>{l.name}</strong><b className="money">{peso(l.price * l.qty)}</b></div>
            <div className="cart-line-bottom"><small className="muted">{peso(l.price)}{l.unit === 'kg' ? ' / kg' : ''}</small>
              <div className="quantity-control"><Button variant="ghost" size="icon-sm" aria-label={T('Decrease') + ' ' + l.name} onClick={() => change(l.id, -1)}><Minus/></Button>
                <span>{qtyText(l)}</span><Button variant="ghost" size="icon-sm" aria-label={T('Increase') + ' ' + l.name} disabled={left(l) <= 0} onClick={() => change(l.id, 1)}><Plus/></Button></div>
            </div>
          </div>)}
        </div>
        <label className="discount-check"><input type="checkbox" checked={disc} onChange={e => setDisc(e.target.checked)}/> Senior / PWD <span>20% discount</span></label>
        <div className="totals">
          <div><span>Subtotal</span><b>{peso(t.sub)}</b></div>
          <div><span>{disc ? T('Discount and VAT exempt') : T('VAT included (12%)')}</span><b>{disc ? '−' + peso(t.sub - t.total) : peso(t.vat)}</b></div>
          <div className="total-due"><span>Total</span><strong className="money">{peso(t.total)}</strong></div>
        </div>
        {!stockOk && <p className="error-text" role="alert">An item exceeds available stock. Adjust the order before paying.</p>}
        <div className="checkout-actions">
          <Button variant="outline" disabled={!cart.length} onClick={() => { if (window.confirm('Clear this order?')) { setCart([]); setDisc(false) } }}><Trash2/> Clear</Button>
          <Button variant="outline" disabled={!cart.length} onClick={hold}><Bookmark/> {T('Hold')}</Button>
          <Button size="lg" className="pay-button" disabled={!cart.length || !stockOk} onClick={() => setView('pay')}>{T('Pay')} {peso(t.total)} <ArrowRight/></Button>
        </div>
      </aside>
    </div>
    <Button className="mobile-order-button" onClick={() => document.getElementById('checkout')?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}><ShoppingBasket/> {T('Current order')} · {peso(t.total)}</Button>
    <Dialog open={!!view} onOpenChange={open => { if (!open) setView(null) }}>
      <DialogContent className="register-dialog" data-print-receipt={view === 'receipt' ? 'true' : undefined}>
        <DialogHeader><DialogTitle>{view ? titles[view] : ''}</DialogTitle>
          <DialogDescription className="sr-only">Register details and actions</DialogDescription></DialogHeader>
        {view === 'weigh' && weigh && <div className="dialog-stack">
          <div className="option-group"><Button variant={wMode === 'kg' ? 'secondary' : 'outline'} onClick={() => setWMode('kg')}>{T('By kilo')}</Button>
            <Button variant={wMode === 'amt' ? 'secondary' : 'outline'} onClick={() => setWMode('amt')}>{T('By amount (₱)')}</Button></div>
          <Input type="number" min=".01" step="any" aria-label={wMode === 'kg' ? 'Weight in kg' : 'Amount in pesos'} placeholder={wMode === 'kg' ? T('How many kilos?') : T('How many pesos?')} value={wVal} onChange={e => setWVal(e.target.value)}/>
          <p className="money">{wMode === 'kg' ? peso(wQty * weigh.price) : r2(wQty) + ' kg'}</p>
          <Button disabled={wQty <= 0 || wQty > left(weigh)} onClick={confirmWeigh}><Plus/> {T('Add')}</Button>
        </div>}
        {view === 'pay' && <div className="dialog-stack">
          <div className="payment-amount money">{peso(t.total)}</div>
          <div className="option-group">{(['Cash', 'GCash', 'Maya', 'Utang', 'Split'] as const).map(p => <Button key={p} variant={pay === p ? 'secondary' : 'outline'} aria-pressed={pay === p} onClick={() => setPay(p)}>{pl(p)}</Button>)}</div>
          {pay === 'Cash' && <><label>{T('Cash received')}<Input inputMode="decimal" value={tendered} onChange={e => setTendered(e.target.value.replace(/[^\d.]/g, ''))}/></label>
            <div className="option-group">{quick.map(n => <Button key={n} size="sm" variant="outline" onClick={() => setTendered(String(n))}>{peso(n)}</Button>)}</div>
            <div className="settings-row"><span>{T('Change')}</span><b className="money">{peso(Math.max(0, cash - t.total))}</b></div></>}
          {(pay === 'GCash' || pay === 'Maya') && <p className="muted">{T("Scan the customer's {pay} QR, then confirm once payment is received.").replace('{pay}', pay)}</p>}
          {pay === 'Split' && <><label>Cash portion<Input type="number" min=".01" step=".01" value={splitCash} onChange={e => setSplitCash(e.target.value)}/></label>
            <label>Remaining payment<select className="select-field" value={splitMethod} onChange={e => setSplitMethod(e.target.value as 'GCash' | 'Maya')}><option>GCash</option><option>Maya</option></select></label>
            <p className="muted">Collect {peso(Math.max(0, t.total - cashPart))} through {splitMethod} before confirming.</p></>}
          {pay === 'Utang' && <><select className="select-field" aria-label="Customer" value={cid} onChange={e => setCid(Number(e.target.value))}>
            <option value={0}>{T('Choose customer…')}</option>{db.customers.map(c => <option key={c.id} value={c.id}>{c.name} · {peso(c.balance)}</option>)}</select>
            {cust && !creditOk && <p role="alert" className="error-text">This order exceeds the credit limit.</p>}
            <Button variant="outline" onClick={() => { setView(null); onCredit() }}><CreditCard/> Manage customers</Button></>}
          <Button size="lg" disabled={!canPay} onClick={confirm}>{T('Complete payment')} <ArrowRight/></Button>
        </div>}
        {view === 'held' && <div className="dialog-stack">
          {!db.held.length ? <EmptyPanel icon={<Bookmark/>} title={T('Nothing on hold.')}/> : db.held.map(h => <div className="settings-row" key={h.id}>
            <span>{h.time} · <b className="money">{peso(h.lines.reduce((a, l) => a + l.price * l.qty, 0))}</b></span>
            <Button variant="outline" size="sm" disabled={cart.length > 0} onClick={() => recall(h)}>{T('Recall')}</Button></div>)}
          {cart.length > 0 && !!db.held.length && <p className="muted">{T('Clear or pay the current order before recalling.')}</p>}
        </div>}
        {view === 'sales' && <div className="dialog-stack">
          {!db.sales.length ? <EmptyPanel icon={<ReceiptText/>} title={T('No sales yet.')}/> : [...db.sales].reverse().map(s => <div className="settings-row" key={s.no}>
            <span>#{s.no} · {s.time} · {pl(s.pay)} {s.void && <Badge variant="destructive">Returned</Badge>}</span>
            <span className="option-group"><b className="money">{peso(s.total)}</b>{!s.void && <Button variant="outline" size="sm" onClick={() => refund(s)}>{T('Return')}</Button>}</span></div>)}
        </div>}
        {view === 'close' && <div className="dialog-stack">
          {(['Cash', 'GCash', 'Maya', 'Utang'] as Pay[]).map(p => <div className="settings-row" key={p}><span>{pl(p)}</span><b className="money">{peso(sum(p))}</b></div>)}
          <div className="settings-row"><span>{T('Credit payments (cash)')}</span><b className="money">{peso(recTotal)}</b></div>
          <div className="settings-row"><strong>Total sales</strong><b className="money">{peso(today)}</b></div>
          <p>{T('Expected in drawer')}: <b className="money">{peso(expectedCash)}</b></p>
          <label>{T('Counted cash in drawer')}<Input inputMode="decimal" value={counted} onChange={e => setCounted(e.target.value.replace(/[^\d.]/g, ''))}/></label>
          {counted && <p role="status">{variance === 0 ? T('Count is correct.') : (variance > 0 ? T('Over by') : T('Short by')) + ' ' + peso(Math.abs(variance))}</p>}
          <Button onClick={() => { setCounted(''); setView(null) }}>Done</Button>
        </div>}
        {view === 'receipt' && receipt && <div className="dialog-stack receipt-print">
          <div><h2>{db.store.name}</h2>{db.store.address && <p>{db.store.address}</p>}{db.store.phone && <p>{db.store.phone}</p>}</div>
          <p>Order #{String(receipt.no).padStart(4, '0')} · {receipt.time}</p>
          {receipt.lines.map(l => <div className="settings-row" key={l.id}><span>{qtyText(l)} × {l.name}</span><b className="money">{peso(l.price * l.qty)}</b></div>)}
          <div className="settings-row"><strong>Total · {pl(receipt.pay)}</strong><b className="money">{peso(receipt.total)}</b></div>
          {db.store.footer && <p>{db.store.footer}</p>}
          <DialogFooter><Button variant="outline" onClick={() => window.print()}><Printer/> {T('Print')}</Button><Button onClick={() => setView(null)}>New order</Button></DialogFooter>
        </div>}
      </DialogContent>
    </Dialog>
  </div>
}
