import { useState } from 'react'
import type { Customer, Held, Rec, Sale } from '../../types'
import { decimal, num, peso, r2 } from '../../lib/money'
import { prettyDay } from '../../lib/date'
import { sumLines } from '../../lib/money'
import { Icon } from '../Icons'
import { Modal } from '../Modal'

type HeldProps = {
  held: Held[]
  cartBusy: boolean
  onRecall: (held: Held) => void
  onDelete: (held: Held) => void
  onClose: () => void
}

export function HeldModal({ held, cartBusy, onRecall, onDelete, onClose }: HeldProps) {
  return (
    <Modal title="Naka-hold na order" eyebrow="Itutuloy" onClose={onClose}>
      {!held.length ? (
        <div className="empty-state">
          <Icon name="hold" size={28} />
          <b>Walang naka-hold</b>
          <span>I-hold ang order para ipagpatuloy mamaya.</span>
        </div>
      ) : (
        <div className="records">
          {held.map((h) => (
            <div key={h.id} className="record">
              <div className="record-main">
                <b>#{h.id.toString().slice(-4)} · {h.time}</b>
                <span>{h.note} · {h.lines.reduce((n, l) => n + l.qty, 0)} item · {peso(sumLines(h.lines))}</span>
                <small>{h.lines.map((l) => l.name).join(', ')}</small>
              </div>
              <div className="record-actions">
                <button type="button" className="primary sm" disabled={cartBusy} onClick={() => onRecall(h)}>Ibalik</button>
                <button type="button" className="icon-btn" onClick={() => onDelete(h)} aria-label={`Burahin ang hold #${h.id}`} title="Burahin">
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {cartBusy && held.length > 0 && <p className="hint">I-clear o bayaran muna ang kasalukuyang order bago ibalik.</p>}
    </Modal>
  )
}

type CreditProps = {
  customers: Customer[]
  recs: Rec[]
  onReceive: (cid: number, amount: number) => void
  onAdd: (name: string, phone: string, limit: number) => void
  onDelete: (customer: Customer) => void
  onClose: () => void
}

export function CreditModal({ customers, recs, onReceive, onAdd, onDelete, onClose }: CreditProps) {
  const [amounts, setAmounts] = useState<Record<number, string>>({})
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [limit, setLimit] = useState('500')
  const [touched, setTouched] = useState(false)

  const totalOutstanding = r2(customers.reduce((sum, c) => sum + c.balance, 0))
  const nameError = touched && !name.trim()
  const limitError = touched && num(limit) <= 0

  const submit = () => {
    setTouched(true)
    if (!name.trim() || num(limit) <= 0) return
    onAdd(name.trim(), phone.trim(), num(limit))
    setName(''); setPhone(''); setLimit('500'); setTouched(false)
  }

  return (
    <Modal title="Utang ng mga suki" eyebrow="Khata" onClose={onClose} wide>
      <div className="due-block compact">
        <span>Kabuuang utang</span>
        <b>{peso(totalOutstanding)}</b>
      </div>

      {!customers.length ? (
        <div className="empty-state"><Icon name="users" size={28} /><b>Wala pang suki</b><span>Magdagdag ng suki sa ibaba para makapag-utang.</span></div>
      ) : (
        <div className="records">
          {customers.map((c) => {
            const pct = c.limit > 0 ? Math.min(100, Math.round((c.balance / c.limit) * 100)) : 100
            const payAll = r2(c.balance)
            return (
              <div key={c.id} className="record col">
                <div className="record-top">
                  <div>
                    <b>{c.name}</b>
                    {c.phone && <small>{c.phone}</small>}
                  </div>
                  <div className="record-total">
                    <b className={pct >= 80 ? 'danger-text' : ''}>{peso(c.balance)}</b>
                    <small>limit {peso(c.limit)}</small>
                  </div>
                </div>
                <div
                  className="progress"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuetext={`${peso(c.balance)} ng ${peso(c.limit)}`}
                  aria-label={`Utang ni ${c.name}`}
                >
                  <span className={pct >= 80 ? 'danger' : ''} style={{ transform: `scaleX(${pct / 100})` }} />
                </div>
                <div className="record-pay">
                  <div className="field amount-field compact">
                    <span aria-hidden="true">₱</span>
                    <input
                      inputMode="decimal"
                      value={amounts[c.id] ?? ''}
                      onChange={(event) => setAmounts((a) => ({ ...a, [c.id]: decimal(event.target.value) }))}
                      placeholder="Bayad na natanggap"
                      aria-label={`Bayad ni ${c.name}`}
                      onKeyDown={(event) => { if (event.key === 'Enter') { onReceive(c.id, num(amounts[c.id] ?? '')); setAmounts((a) => ({ ...a, [c.id]: '' })) } }}
                    />
                  </div>
                  <button type="button" className="ghost sm" disabled={payAll <= 0} onClick={() => setAmounts((a) => ({ ...a, [c.id]: String(payAll) }))}>Lahat</button>
                  <button type="button" className="primary sm" disabled={num(amounts[c.id] ?? '') <= 0} onClick={() => { onReceive(c.id, num(amounts[c.id] ?? '')); setAmounts((a) => ({ ...a, [c.id]: '' })) }}>Tanggapin</button>
                  <button type="button" className="icon-btn" onClick={() => onDelete(c)} aria-label={`Tanggalin si ${c.name}`} title="Tanggalin ang suki">
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {recs.length > 0 && (
        <div className="mini-section">
          <h3><Icon name="clock" size={15} /> Kamakailang bayad</h3>
          {recs.slice(-5).reverse().map((r) => {
            const customer = customers.find((c) => c.id === r.cid)
            return <div key={r.id} className="mini-row"><span>{customer?.name ?? 'Suki'} · {r.time}</span><b>{peso(r.amt)}</b></div>
          })}
        </div>
      )}

      <div className="mini-section form-section">
        <h3><Icon name="plus" size={15} /> Bagong suki</h3>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="new-cust-name">Pangalan</label>
            <input id="new-cust-name" className="search" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={nameError} aria-describedby={nameError ? 'new-cust-name-error' : undefined} placeholder="Pangalan ng suki" />
            {nameError && <small id="new-cust-name-error" className="error-text">Kailangan ang pangalan.</small>}
          </div>
          <div className="form-field">
            <label htmlFor="new-cust-phone">Cellphone <small>(optional)</small></label>
            <input id="new-cust-phone" className="search" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09XX XXX XXXX" />
          </div>
          <div className="form-field">
            <label htmlFor="new-cust-limit">Credit limit</label>
            <div className="field amount-field compact">
              <span aria-hidden="true">₱</span>
              <input id="new-cust-limit" inputMode="decimal" value={limit} onChange={(e) => setLimit(decimal(e.target.value))} aria-invalid={limitError} aria-describedby={limitError ? 'new-cust-limit-error' : undefined} />
            </div>
            {limitError && <small id="new-cust-limit-error" className="error-text">Maglagay ng limit na higit sa zero.</small>}
          </div>
        </div>
        <button type="button" className="primary" onClick={submit}>Idagdag ang suki</button>
      </div>
    </Modal>
  )
}

type SalesProps = {
  sales: Sale[]
  currentDay: string
  onRefund: (sale: Sale) => void
  onReprint: (sale: Sale) => void
  onClose: () => void
}

export function SalesModal({ sales, currentDay, onRefund, onReprint, onClose }: SalesProps) {
  const [scope, setScope] = useState<'today' | 'all'>('today')
  const [query, setQuery] = useState('')
  const scoped = scope === 'today' ? sales.filter((s) => s.day === currentDay) : sales
  const filtered = scoped
    .filter((s) => {
      const haystack = `#${s.no} ${s.time} ${s.pay} ${s.lines.map((l) => l.name).join(' ')}`.toLowerCase()
      return haystack.includes(query.trim().toLowerCase())
    })
    .reverse()
  const activeSales = filtered.filter((s) => !s.void)

  const groups = filtered.reduce<Record<string, Sale[]>>((acc, sale) => {
    ;(acc[sale.day] ??= []).push(sale)
    return acc
  }, {})

  const voidCount = scoped.filter((s) => s.void).length

  return (
    <Modal title="Mga benta" eyebrow="History" onClose={onClose} wide>
      <div className="sales-toolbar">
        <div className="seg narrow" role="group" aria-label="Saklaw ng benta">
          <button type="button" className={scope === 'today' ? 'on' : ''} aria-pressed={scope === 'today'} onClick={() => setScope('today')}>Ngayon</button>
          <button type="button" className={scope === 'all' ? 'on' : ''} aria-pressed={scope === 'all'} onClick={() => setScope('all')}>Lahat ng araw</button>
        </div>
        <div className="field search-field">
          <Icon name="search" size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Hanap ang order o item…" aria-label="Hanapin ang benta" />
        </div>
      </div>

      <p className="hint">{(scope === 'today' ? `${activeSales.length} benta ngayon` : `${activeSales.length} benta kabuuan`)} · {peso(activeSales.reduce((a, s) => a + s.total, 0))}{voidCount ? ` · ${voidCount} na-return` : ''}</p>

      {!filtered.length ? (
        <div className="empty-state"><Icon name="receipt" size={28} /><b>Wala pang benta</b><span>Magsisimula ang history pagkatapos ng unang bayad.</span></div>
      ) : Object.entries(groups).map(([day, rows]) => (
        <div key={day} className="day-group">
          <h3>{prettyDay(day)}</h3>
          <div className="records">
            {rows.map((sale) => (
              <div key={sale.no} className="record">
                <div className="record-main">
                  <b>#{String(sale.no).padStart(4, '0')} · {sale.time} · {sale.pay}</b>
                  {sale.void && <span className="stock-pill low">Na-return</span>}
                  <span>{sale.lines.reduce((n, l) => n + l.qty, 0)} item · {sale.note}</span>
                  <small>{sale.lines.map((l) => l.name).join(', ')}</small>
                </div>
                <div className="record-actions">
                  <b className="record-amount">{sale.void ? '—' : peso(sale.total)}</b>
                  <button type="button" className="icon-btn" onClick={() => onReprint(sale)} aria-label={`I-print ang resibo #${sale.no}`} title="I-print ang resibo"><Icon name="printer" size={16} /></button>
                  <button type="button" className="ghost sm" disabled={sale.void} onClick={() => onRefund(sale)}>I-return</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {voidCount > 0 && <p className="hint">{voidCount} order ang na-return at hindi kasama sa kabuuan.</p>}
      <p className="hint print-hint">Pindutin ang printer icon para makita at ma-print muli ang resibo.</p>
    </Modal>
  )
}
