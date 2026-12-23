import { useState } from 'react'
import type { Customer, Item, Rec, Sale, StoreInfo } from '../../types'
import { peso, r2 } from '../../lib/money'
import { decimal, num } from '../../lib/money'
import { hourlySales, METHODS, salesByMethod, salesTotal, topItems } from '../../lib/report'
import { Icon } from '../Icons'
import { Modal } from '../Modal'

type DashboardProps = {
  sales: Sale[]
  items: Item[]
  customers: Customer[]
  recs: Rec[]
  lowLimit: number
  onOpenInventory: () => void
  onClose: () => void
}

export function DashboardModal({ sales, items, customers, recs, lowLimit, onOpenInventory, onClose }: DashboardProps) {
  const live = sales.filter((s) => !s.void)
  const total = salesTotal(live)
  const orders = live.length
  const itemsSold = r2(live.reduce((sum, s) => sum + s.lines.reduce((n, l) => n + l.qty, 0), 0))
  const methods = salesByMethod(live)
  const tops = topItems(live, 5)
  const hours = hourlySales(live)
  const maxHour = Math.max(1, ...hours.map((h) => h.total))
  const low = items.filter((i) => i.stock <= lowLimit)
  const outstanding = r2(customers.reduce((sum, c) => sum + c.balance, 0))
  const collected = r2(recs.reduce((sum, r) => sum + r.amt, 0))

  return (
    <Modal title="Dashboard" eyebrow="Buod ng araw" onClose={onClose} wide>
      <div className="kpis">
        <div className="kpi primary"><span>Kabuuang benta</span><b>{peso(total)}</b></div>
        <div className="kpi"><span>Order</span><b>{orders}</b></div>
        <div className="kpi"><span>Item na benta</span><b>{r2(itemsSold)}</b></div>
        <div className="kpi"><span>Avg. bawat order</span><b>{peso(orders ? total / orders : 0)}</b></div>
      </div>

      <div className="report-grid">
        <section className="report-card">
          <h3><Icon name="coins" size={16} /> Paraan ng bayad</h3>
          {METHODS.map((m) => (
            <div key={m} className="mix-row">
              <span>{m}</span>
              <div className="mix-track"><span className={`mix-fill ${m.toLowerCase()}`} style={{ transform: `scaleX(${total ? methods[m] / total : 0})` }} /></div>
              <b>{peso(methods[m])}</b>
            </div>
          ))}
        </section>

        <section className="report-card">
          <h3><Icon name="tag" size={16} /> Pinakamabentang item</h3>
          {!tops.length ? <p className="hint">Wala pang benta ngayong araw.</p> : tops.map((top) => (
            <div key={top.name} className="mini-row"><span>{top.name} · {r2(top.qty)} pcs</span><b>{peso(top.amount)}</b></div>
          ))}
        </section>
      </div>

      <section className="report-card">
        <h3><Icon name="chart" size={16} /> Benta bawat oras</h3>
        {!hours.length ? <p className="hint">Wala pang data sa oras-oras na benta.</p> : (
          <div className="hour-chart">
            {hours.map((h) => {
              const label = h.hour % 12 || 12
              return (
                <div key={h.hour} className="hour-col" title={`${label}:00 · ${peso(h.total)}`}>
                  <span className="hour-bar" style={{ transform: `scaleY(${Math.max(0.06, h.total / maxHour)})` }} />
                  <small>{label}{h.hour >= 12 ? 'p' : 'a'}</small>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <div className="report-foot">
        <div><span>Bayad sa utang</span><b>{peso(collected)}</b></div>
        <div><span>Natitirang utang</span><b>{peso(outstanding)}</b></div>
        <div className={low.length ? 'danger-text' : ''}><span>Paubos na stock</span><b>{low.length} item</b></div>
      </div>
      {low.length > 0 && <button type="button" className="ghost" onClick={onOpenInventory}><Icon name="box" size={16} /> I-manage ang stock</button>}
    </Modal>
  )
}

type CloseProps = {
  sales: Sale[]
  recs: Rec[]
  store: StoreInfo
  counted: string
  onCounted: (value: string) => void
  onNewDay: () => void
  onBackup: () => void
  restoring: boolean
  onRestore: (file: File) => void
  onSaveStore: (store: StoreInfo) => void
  onClose: () => void
}

export function CloseModal({ sales, recs, store, counted, onCounted, onNewDay, onBackup, restoring, onRestore, onSaveStore, onClose }: CloseProps) {
  const [draft, setDraft] = useState(store)
  const [saved, setSaved] = useState(false)
  const methods = salesByMethod(sales)
  const collected = r2(recs.reduce((sum, r) => sum + r.amt, 0))
  const total = salesTotal(sales)
  const expected = r2(methods.Cash + collected)
  const variance = counted === '' ? null : r2(num(counted) - expected)

  const saveStore = () => {
    onSaveStore({
      name: draft.name.trim() || store.name,
      address: draft.address.trim(),
      phone: draft.phone.trim(),
      footer: draft.footer.trim() || store.footer,
    })
    setSaved(true)
  }

  return (
    <Modal title="Isara ang araw" eyebrow="End of day" onClose={onClose} wide>
      <div className="close-rows">
        <div><span>Cash</span><b>{peso(methods.Cash)}</b></div>
        <div><span>Bayad sa utang (cash)</span><b>{peso(collected)}</b></div>
        <div><span>GCash</span><b>{peso(methods.GCash)}</b></div>
        <div><span>Maya</span><b>{peso(methods.Maya)}</b></div>
        <div><span>Naka-utang</span><b>{peso(methods.Utang)}</b></div>
        <div className="grand"><span>Kabuuang benta</span><b>{peso(total)}</b></div>
      </div>

      <div className="count-box">
        <div className="count-expected"><span>Dapat nasa kahon</span><b>{peso(expected)}</b></div>
        <div className="field amount-field">
          <span aria-hidden="true">₱</span>
          <input
            autoFocus
            data-autofocus
            inputMode="decimal"
            value={counted}
            onChange={(e) => onCounted(decimal(e.target.value))}
            placeholder="Bilang ng cash sa kahon"
            aria-label="Actual cash count"
          />
        </div>
        {variance !== null && (
          <p className={`variance ${variance === 0 ? 'ok' : variance > 0 ? 'over' : 'short'}`} role="status">
            {variance === 0 ? '✓ Tama ang bilang.' : variance > 0 ? `Sobra ng ${peso(variance)}` : `Kulang ng ${peso(-variance)}`}
          </p>
        )}
      </div>

      <div className="actions">
        <button type="button" className="ghost" onClick={() => window.print()}><Icon name="printer" size={16} /> I-print</button>
        <button type="button" className="primary" onClick={onNewDay}><Icon name="sun" size={16} /> Bagong araw</button>
      </div>

      <div className="mini-section">
        <h3><Icon name="download" size={15} /> Backup at restore</h3>
        <div className="inline">
          <button type="button" className="ghost" onClick={onBackup}><Icon name="download" size={15} /> I-download ang backup</button>
          <label className={`ghost filebtn${restoring ? ' is-busy' : ''}`} aria-busy={restoring}>
            <Icon name="upload" size={15} /> {restoring ? 'Nire-restore…' : 'I-restore'}
            <input type="file" accept="application/json,.json" hidden disabled={restoring} onChange={(e) => { const file = e.target.files?.[0]; if (file) onRestore(file); e.target.value = '' }} />
          </label>
        </div>
        <p className="hint">I-save ang backup sa safe place. Ang restore ay papalitan ang kasalukuyang data.</p>
      </div>

      <div className="mini-section form-section">
        <h3><Icon name="settings" size={15} /> Detalye ng tindahan</h3>
        <div className="form-grid two">
          <div className="form-field">
            <label htmlFor="store-name">Pangalan</label>
            <input id="store-name" className="search" value={draft.name} onChange={(e) => { setDraft({ ...draft, name: e.target.value }); setSaved(false) }} />
          </div>
          <div className="form-field">
            <label htmlFor="store-phone">Telepono</label>
            <input id="store-phone" className="search" value={draft.phone} onChange={(e) => { setDraft({ ...draft, phone: e.target.value }); setSaved(false) }} />
          </div>
          <div className="form-field wide-field">
            <label htmlFor="store-address">Address</label>
            <input id="store-address" className="search" value={draft.address} onChange={(e) => { setDraft({ ...draft, address: e.target.value }); setSaved(false) }} />
          </div>
          <div className="form-field wide-field">
            <label htmlFor="store-footer">Footer ng resibo</label>
            <input id="store-footer" className="search" value={draft.footer} onChange={(e) => { setDraft({ ...draft, footer: e.target.value }); setSaved(false) }} />
          </div>
        </div>
        <button type="button" className="ghost" onClick={saveStore}>{saved ? '✓ Na-save' : 'I-save ang detalye'}</button>
      </div>
    </Modal>
  )
}
