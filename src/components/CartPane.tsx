import type { Totals } from '../lib/totals'
import type { Line } from '../types'
import { peso, qtyText } from '../lib/money'
import { Icon } from './Icons'

type Props = {
  lines: Line[]
  totals: Totals
  dineIn: boolean
  onDineIn: (value: boolean) => void
  senior: boolean
  onSenior: (value: boolean) => void
  onChange: (id: number, delta: number) => void
  onRemove: (id: number) => void
  onClear: () => void
  onHold: () => void
  onPay: () => void
  stockLeft: (line: Line) => number
}

export function CartPane({
  lines, totals, dineIn, onDineIn, senior, onSenior, onChange, onRemove, onClear, onHold, onPay, stockLeft,
}: Props) {
  return (
    <aside className="order" id="cart" aria-label="Kasalukuyang order">
      <div className="seg" role="group" aria-label="Uri ng order">
        <button type="button" className={dineIn ? 'on' : ''} aria-pressed={dineIn} onClick={() => onDineIn(true)}>Dine-in</button>
        <button type="button" className={!dineIn ? 'on' : ''} aria-pressed={!dineIn} onClick={() => onDineIn(false)}>Take-out</button>
      </div>

      <div className="lines">
        {lines.length === 0 ? (
          <div className="empty-state">
            <Icon name="cart" size={28} />
            <b>Wala pang order</b>
            <span>Pumili ng menu sa kaliwa, o i-type ang code ng item.</span>
          </div>
        ) : lines.map((line) => {
          const canAdd = stockLeft(line) > 0
          return (
            <div key={line.id} className="line">
              <div className="ltxt">
                <b>{line.name}</b>
                <small>{peso(line.price)}{line.unit === 'kg' ? ' / kg' : ''}</small>
              </div>
              <div className="qty">
                <button type="button" onClick={() => onChange(line.id, -1)} aria-label={`Bawasan ang ${line.name}`}><Icon name="minus" size={14} /></button>
                <span aria-label={`${qtyText(line)}`}>{qtyText(line)}</span>
                <button type="button" disabled={!canAdd} onClick={() => onChange(line.id, 1)} aria-label={`Dagdagan ang ${line.name}`}><Icon name="plus" size={14} /></button>
              </div>
              <span className="lsum">{peso(line.price * line.qty)}</span>
              <button type="button" className="line-remove" onClick={() => onRemove(line.id)} aria-label={`Tanggalin ang ${line.name}`}><Icon name="x" size={14} /></button>
            </div>
          )
        })}
      </div>

      <label className="check">
        <input type="checkbox" checked={senior} onChange={(event) => onSenior(event.target.checked)} />
        <span>Senior / PWD <small>20% discount, VAT-exempt</small></span>
      </label>

      <dl className="sums">
        <div><dt>Subtotal</dt><dd>{peso(totals.sub)}</dd></div>
        {senior ? (
          <>
            <div><dt>VAT exempt</dt><dd>−{peso(totals.vatRemoved)}</dd></div>
            <div><dt>Senior discount (20%)</dt><dd>−{peso(totals.seniorDisc)}</dd></div>
          </>
        ) : (
          <div><dt>Kasama na ang VAT (12%)</dt><dd>{peso(totals.vat)}</dd></div>
        )}
        <div className="grand"><dt>Total <small>· {totals.items} item</small></dt><dd>{peso(totals.total)}</dd></div>
      </dl>

      <div className="actions three">
        <button type="button" className="ghost" disabled={!lines.length} onClick={onClear}>I-clear</button>
        <button type="button" className="ghost" disabled={!lines.length} onClick={onHold}>I-hold</button>
        <button type="button" className="primary" disabled={!lines.length} onClick={onPay}>
          <Icon name="wallet" size={17} /> Bayaran
        </button>
      </div>
    </aside>
  )
}
