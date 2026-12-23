import type { Sale, StoreInfo } from '../../types'
import { peso, qtyText, r2 } from '../../lib/money'
import { prettyDay } from '../../lib/date'
import { Icon } from '../Icons'
import { Modal } from '../Modal'

type Props = { sale: Sale; store: StoreInfo; onClose: () => void; onPrint?: () => void }

export function ReceiptModal({ sale, store, onClose, onPrint }: Props) {
  const cashPaid = sale.tenders.filter((t) => t.method === 'Cash').reduce((sum, t) => sum + t.amount, 0)
  const change = sale.change ?? r2(Math.max(0, cashPaid - sale.total))

  return (
    <Modal title="Salamat po!" eyebrow="Resibo" onClose={onClose} className="receipt" hideClose>
      <div className="receipt-body">
        <div className="receipt-brand">
          <span className="receipt-logo" aria-hidden="true">T</span>
          <b>{store.name}</b>
          <small>{store.address}</small>
          {store.phone && <small>Tel: {store.phone}</small>}
        </div>
        <div className="receipt-meta">
          <span>Order #{String(sale.no).padStart(4, '0')}</span>
          <span>{prettyDay(sale.day)} · {sale.time}</span>
          <span>{sale.note}</span>
        </div>
        <ul className="receipt-lines">
          {sale.lines.map((line, index) => (
            <li key={`${line.id}-${index}`}>
              <span>{qtyText(line)} × {line.name}</span>
              <span>{peso(line.price * line.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="receipt-sums">
          <div><dt>Subtotal</dt><dd>{peso(sale.subtotal)}</dd></div>
          {sale.discount > 0 ? (
            <div><dt>Senior / PWD (VAT exempt + 20%)</dt><dd>−{peso(sale.discount)}</dd></div>
          ) : (
            <div><dt>VAT (12%, kasama na)</dt><dd>{peso(sale.vat)}</dd></div>
          )}
          <div className="grand"><dt>Total</dt><dd>{peso(sale.total)}</dd></div>
          {sale.tenders.map((tender, index) => (
            <div key={index} className="tender-line"><dt>{tender.method}</dt><dd>{peso(tender.amount)}</dd></div>
          ))}
          {change > 0 && <div className="change-line"><dt>Sukli</dt><dd>{peso(change)}</dd></div>}
        </dl>
        <p className="receipt-footer">{store.footer}</p>
      </div>
      <div className="actions receipt-actions">
        <button type="button" className="ghost" onClick={onClose}>Bagong order</button>
        <button type="button" className="primary" onClick={onPrint ?? (() => window.print())}>
          <Icon name="printer" size={16} /> I-print
        </button>
      </div>
    </Modal>
  )
}
