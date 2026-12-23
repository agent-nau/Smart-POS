import { useId, useRef, useState } from 'react'
import {
  BarChart3, Boxes, ChevronDown, LayoutDashboard, ReceiptText, ShoppingBasket,
} from 'lucide-react'

const screens = [
  { id: 'Dashboard', icon: LayoutDashboard },
  { id: 'Sales', icon: ShoppingBasket },
  { id: 'Inventory', icon: Boxes },
  { id: 'Reports', icon: BarChart3 },
] as const

type Screen = typeof screens[number]['id']
type Period = 'Today' | 'This week'

const sample = {
  Today: {
    total: '₱4,850.00', orders: '32',
    bars: [28, 42, 35, 60, 47, 73, 58, 84, 70, 95, 76, 88],
    labels: ['8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM'],
  },
  'This week': {
    total: '₱28,420.00', orders: '186',
    bars: [45, 65, 52, 78, 69, 94, 58],
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
} satisfies Record<Period, { total: string; orders: string; bars: number[]; labels: string[] }>

const recentSales = [
  { receipt: '#1042', payment: 'Cash', amount: '₱245.00' },
  { receipt: '#1041', payment: 'GCash', amount: '₱180.00' },
  { receipt: '#1040', payment: 'Maya', amount: '₱320.00' },
]

const products = [
  { name: 'Bottled water', stock: 42 },
  { name: 'Coffee sachets', stock: 28 },
  { name: 'Snack packs', stock: 16 },
]

export default function ProductPreview() {
  const [screen, setScreen] = useState<Screen>('Dashboard')
  const [period, setPeriod] = useState<Period>('Today')
  const [recentOpen, setRecentOpen] = useState(false)
  const [periodOpen, setPeriodOpen] = useState(false)
  const periodButton = useRef<HTMLButtonElement>(null)
  const periodMenuId = useId()
  const data = sample[period]

  function changeScreen(next: Screen) {
    setScreen(next)
    setRecentOpen(false)
    setPeriodOpen(false)
  }

  const salesList = <div className="site-preview-list">
    {recentSales.map(sale => <div key={sale.receipt}>
      <span>{sale.receipt} · {sale.payment}</span><strong>{sale.amount}</strong>
    </div>)}
  </div>

  return <div className="site-preview" aria-label="Interactive Smart POS preview">
    <div className="site-preview-bar">
      <span aria-hidden="true"><i/><i/><i/></span><small>Smart POS / {screen}</small>
    </div>
    <div className="site-preview-body">
      <nav className="site-preview-sidebar" aria-label="Preview screens">
        {screens.map(({ id, icon: Icon }) => <button key={id} type="button"
          title={id} aria-label={id} aria-pressed={screen === id}
          onClick={() => changeScreen(id)}><Icon size={19}/></button>)}
      </nav>
      <div className="site-preview-main">
        <div className="site-preview-heading">
          <div><small>{screen === 'Dashboard' ? 'Store overview' : 'Store workspace'}</small><h2>{screen}</h2></div>
          {(screen === 'Dashboard' || screen === 'Reports') && <div className="site-preview-period"
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setPeriodOpen(false)
            }}
            onKeyDown={event => {
              if (event.key === 'Escape' && periodOpen) {
                event.preventDefault()
                setPeriodOpen(false)
                periodButton.current?.focus()
              }
            }}>
            <button ref={periodButton} type="button" className="site-preview-badge"
              aria-label={`Preview date range: ${period}`} aria-expanded={periodOpen}
              aria-controls={periodMenuId} onClick={() => setPeriodOpen(!periodOpen)}>
              {period}<ChevronDown size={13} className={periodOpen ? 'is-open' : ''}/>
            </button>
            {periodOpen && <div id={periodMenuId} className="site-preview-period-menu" role="group" aria-label="Date range">
              {(['Today', 'This week'] as const).map(option => <button key={option} type="button"
                aria-pressed={period === option} onClick={() => {
                  setPeriod(option)
                  setPeriodOpen(false)
                  periodButton.current?.focus()
                }}>{option}</button>)}
            </div>}
          </div>}
        </div>
        <div className="site-preview-content" key={`${screen}-${period}`} tabIndex={0} role="region" aria-label={`${screen} preview content`}>
          <div className="site-preview-screen">
        {(screen === 'Dashboard' || screen === 'Reports') && <>
          <div className="site-preview-stats">
            <div><small>{period === 'Today' ? "Today's sales" : "This week's sales"}</small><strong>{data.total}</strong></div>
            <div><small>Orders</small><strong>{data.orders}</strong></div>
          </div>
          <div className="site-preview-chart">
            <div><strong>Sales activity</strong><small>Sample data</small></div>
            <div className="site-bars" role="img" aria-label={`Illustrative sales activity for ${period.toLowerCase()}`}>
              {data.bars.map((height, i) => <span key={i} title={data.labels[i]} style={{ height: height + '%' }}/>)}
            </div>
          </div>
          {screen === 'Dashboard' && <>
            <button type="button" className="site-preview-recent" aria-expanded={recentOpen}
              onClick={() => setRecentOpen(!recentOpen)}>
              <ReceiptText size={17}/><span>Recent sales</span><ChevronDown size={16} className={recentOpen ? 'is-open' : ''}/>
            </button>
            <div className={`site-preview-recent-panel${recentOpen ? ' is-open' : ''}`}
              aria-hidden={!recentOpen} inert={!recentOpen}>
              <div>{salesList}</div>
            </div>
          </>}
          {screen === 'Reports' && <div className="site-preview-list"><div><span>Cash payments</span><strong>54%</strong></div>
            <div><span>Digital payments</span><strong>46%</strong></div></div>}
        </>}
        {screen === 'Sales' && <><div className="site-preview-list-heading">Recent transactions</div>{salesList}</>}
        {screen === 'Inventory' && <>
          <div className="site-preview-list-heading">Products in stock</div>
          <div className="site-preview-list">{products.map(product => <div key={product.name}>
            <span>{product.name}</span><strong>{product.stock} units</strong>
          </div>)}</div>
        </>}
          </div>
        </div>
      </div>
    </div>
    <div className="site-preview-caption">Interactive preview · Sample data</div>
  </div>
}
