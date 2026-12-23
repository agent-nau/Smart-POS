import cashIcon from '../assets/icons/cash.png'
import gcashIcon from '../assets/icons/gcash.png'
import mayaIcon from '../assets/icons/maya.png'
import creditIcon from '../assets/icons/credit-card.png'
import { T } from '../i18n'
import { peso } from '../lib/money'
import type { PayMethod, Sale } from '../types'
import './payment-breakdown.css'

const methods: { method: PayMethod; icon: string; color: number }[] = [
  { method: 'Cash', icon: cashIcon, color: 0 },
  { method: 'GCash', icon: gcashIcon, color: 1 },
  { method: 'Maya', icon: mayaIcon, color: 2 },
  { method: 'Utang', icon: creditIcon, color: 3 },
]

export function PaymentBreakdown({ sales }: { sales: Pick<Sale, 'total' | 'tenders'>[] }) {
  const total = sales.reduce((sum, sale) => sum + sale.total, 0)
  return <div className="payment-list payment-breakdown">
    {methods.map(({ method, icon, color }) => {
      const amount = sales.reduce((sum, sale) =>
        sum + sale.tenders.filter(t => t.method === method).reduce((n, t) => n + t.amount, 0), 0)
      const percent = total > 0 ? Math.min(100, Math.max(0, amount / total * 100)) : 0
      return <div className="payment-row" key={method}>
        <div className="payment-breakdown-heading">
          <span><img className="payment-method-icon" src={icon} alt="" width="32" height="32"/>
            {method === 'Utang' ? T('Credit') : method}</span>
          <b>{peso(amount)}</b>
        </div>
        <div className="progress-track" aria-hidden="true">
          <i style={{ width: percent + '%', background: 'var(--chart-' + color + ')' }}/>
        </div>
      </div>
    })}
  </div>
}
