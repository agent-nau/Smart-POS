import { useState } from 'react'
import type { Customer, PayMethod, Tender } from '../../types'
import { num, peso, r2 } from '../../lib/money'
import { Icon } from '../Icons'
import { Modal } from '../Modal'

export type DraftTender = { key: number; method: PayMethod; amount: string; cid: number }

const METHODS: PayMethod[] = ['Cash', 'GCash', 'Maya', 'Utang']

type Props = {
  total: number
  customers: Customer[]
  onConfirm: (tenders: Tender[], change: number) => void
  onClose: () => void
}

export function PayModal({ total, customers, onConfirm, onClose }: Props) {
  const [tenders, setTenders] = useState<DraftTender[]>([{ key: 1, method: 'Cash', amount: '', cid: 0 }])
  const [nextKey, setNextKey] = useState(2)

  const allocated = r2(tenders.reduce((sum, tender) => sum + num(tender.amount), 0))
  const remaining = r2(total - allocated)
  const cashOnly = tenders.length === 1 && tenders[0].method === 'Cash'
  const change = cashOnly && remaining < 0 ? r2(-remaining) : 0

  const creditTotals = new Map<number, number>()
  tenders.filter((t) => t.method === 'Utang').forEach((t) => {
    creditTotals.set(t.cid, r2((creditTotals.get(t.cid) ?? 0) + num(t.amount)))
  })
  const creditOk = tenders.filter((t) => t.method === 'Utang').every((t) => {
    const customer = customers.find((c) => c.id === t.cid)
    return !!customer && customer.balance + (creditTotals.get(t.cid) ?? 0) <= customer.limit
  })
  const amountsOk = tenders.every((t) => num(t.amount) > 0)
  const canConfirm = amountsOk && creditOk && (remaining < 0 ? cashOnly : remaining === 0)
  const blockReason = !canConfirm
    ? !amountsOk ? 'Maglagay ng halaga sa bawat bayad.'
      : !creditOk ? 'Lampas sa credit limit ang isang suki.'
        : remaining !== 0 ? 'I-adjust ang bayad para tumugma sa ibabayad.'
          : ''
    : ''

  const quickBase = remaining > 0 ? remaining : total
  const quick = Array.from(new Set([Math.ceil(quickBase), 100, 200, 500, 1000]))
    .filter((n) => n >= quickBase).sort((a, b) => a - b).slice(0, 4)

  const patch = (key: number, change: Partial<DraftTender>) =>
    setTenders((ts) => ts.map((t) => (t.key === key ? { ...t, ...change } : t)))

  const setMethod = (key: number, method: PayMethod) => {
    setTenders((ts) => ts.map((t) => {
      if (t.key !== key) return t
      const others = r2(ts.filter((x) => x.key !== key).reduce((sum, x) => sum + num(x.amount), 0))
      const available = r2(total - others)
      return {
        ...t,
        method,
        amount: t.method === method ? t.amount : available > 0 ? String(available) : '',
        cid: method === 'Utang' ? (customers.length === 1 ? customers[0].id : t.cid) : 0,
      }
    }))
  }

  const addTender = () => {
    const available = r2(total - allocated)
    setTenders((ts) => [...ts, {
      key: nextKey,
      method: 'Cash',
      amount: available > 0 ? String(available) : '',
      cid: 0,
    }])
    setNextKey((k) => k + 1)
  }

  const removeTender = (key: number) => {
    if (tenders.length === 1) return
    setTenders((ts) => ts.filter((t) => t.key !== key))
  }

  const applyQuick = (value: number) => {
    const index = [...tenders].reverse().findIndex((t) => t.method === 'Cash')
    if (index === -1) {
      const last = tenders[tenders.length - 1]
      patch(last.key, { method: 'Cash', amount: String(value), cid: 0 })
      return
    }
    const target = tenders[tenders.length - 1 - index]
    patch(target.key, { amount: String(value) })
  }

  const confirm = () => {
    const final: Tender[] = tenders.map((t) => ({
      method: t.method,
      amount: num(t.amount),
      ...(t.method === 'Utang' && t.cid ? { cid: t.cid } : {}),
    }))
    onConfirm(final, change)
  }

  return (
    <Modal title="Bayad" eyebrow="Tapusin ang order" onClose={onClose} wide>
      <div className="due-block">
        <span>Ibabayad</span>
        <b>{peso(total)}</b>
      </div>

      <div className="tenders">
        {tenders.map((tender, index) => {
          const customer = customers.find((c) => c.id === tender.cid)
          const projected = customer ? customer.balance + (creditTotals.get(customer.id) ?? 0) : 0
          return (
            <div key={tender.key} className="tender">
              <div className="tender-head">
                <span className="tender-no">Bayad {index + 1}</span>
                {tenders.length > 1 && (
                  <button type="button" className="icon-btn sm" onClick={() => removeTender(tender.key)} aria-label={`Tanggalin ang bayad ${index + 1}`}>
                    <Icon name="trash" size={15} />
                  </button>
                )}
              </div>
              <div className="method-seg" role="group" aria-label={`Paraan ng bayad ${index + 1}`}>
                {METHODS.map((method) => (
                  <button
                    key={method}
                    type="button"
                    className={tender.method === method ? 'on' : ''}
                    aria-pressed={tender.method === method}
                    onClick={() => setMethod(tender.key, method)}
                  >
                    {method}
                  </button>
                ))}
              </div>
              <div className="field amount-field">
                <span aria-hidden="true">₱</span>
                <input
                  autoFocus={index === 0}
                  data-autofocus
                  inputMode="decimal"
                  value={tender.amount}
                  onChange={(event) => patch(tender.key, { amount: event.target.value.replace(/[^\d.]/g, '') })}
                  placeholder="0.00"
                  aria-label={`Halagang ibabayad ${index + 1}`}
                />
                <span className="amount-unit">{tender.method === 'Utang' ? 'utang' : tender.method}</span>
              </div>
              {tender.method === 'Utang' && (
                <>
                  <label className="field-label" htmlFor={`cust-${tender.key}`}>Suking may utang</label>
                  <select
                    id={`cust-${tender.key}`}
                    className="search"
                    value={tender.cid}
                    onChange={(event) => patch(tender.key, { cid: Number(event.target.value) })}
                  >
                    <option value={0}>Pumili ng suki…</option>
                    {customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {peso(c.balance)} / {peso(c.limit)}</option>)}
                  </select>
                  {customer ? (
                    <p className={projected <= customer.limit ? 'hint ok' : 'warn'}>
                      {projected <= customer.limit
                        ? `Bagong utang: ${peso(projected)} (limit ${peso(customer.limit)})`
                        : `Lampas sa limit ni ${customer.name}. Kailangan ng bayad muna.`}
                    </p>
                  ) : !customers.length ? (
                    <p className="hint">Wala pang suki. Magdagdag muna sa “Utang”.</p>
                  ) : null}
                </>
              )}
            </div>
          )
        })}
      </div>

      <div className={`balance-strip${change ? ' change' : ''}${remaining < 0 && !cashOnly ? ' bad' : ''}`} role="status">
        {change ? <><span>Sukli</span><b>{peso(change)}</b></>
          : remaining < 0 ? <><span>Sobra sa binayad</span><b>{peso(-remaining)}</b></>
            : <><span>Natitira</span><b>{peso(remaining)}</b></>}
      </div>

      {tenders.some((t) => t.method === 'Cash') && (
        <div className="quick" role="group" aria-label="Mabilisang halaga">
          {quick.map((n) => <button key={n} type="button" className="chip" onClick={() => applyQuick(n)}>{peso(n).replace('.00', '')}</button>)}
        </div>
      )}

      <button type="button" className="add-payment" onClick={addTender}>
        <Icon name="plus" size={16} /> Magdagdag ng ibang bayad
      </button>

      {blockReason && <p id="pay-block-reason" className="error-text" role="alert">{blockReason}</p>}

      <div className="actions">
        <button type="button" className="ghost" onClick={onClose}>Bumalik</button>
        <button type="button" className="primary" disabled={!canConfirm} aria-describedby={blockReason ? 'pay-block-reason' : undefined} onClick={confirm}>Tapusin ang bayad</button>
      </div>
    </Modal>
  )
}
