import type { RefObject } from 'react'
import type { View } from '../types'
import { peso } from '../lib/money'
import { Icon } from './Icons'
import type { IconName } from './Icons'

type NavItem = { view: View; label: string; icon: IconName; badge?: number }

type Props = {
  storeName: string
  dateLabel: string
  orders: number
  total: number
  held: number
  lowCount: number
  onOpen: (view: View) => void
  shortcutsRef: RefObject<HTMLButtonElement | null>
}

export function Header({ storeName, dateLabel, orders, total, held, lowCount, onOpen, shortcutsRef }: Props) {
  const nav: NavItem[] = [
    { view: 'dashboard', label: 'Dashboard', icon: 'chart' },
    { view: 'inventory', label: 'Inventory', icon: 'box', badge: lowCount },
    { view: 'credit', label: 'Utang', icon: 'users' },
    { view: 'held', label: 'Naka-hold', icon: 'hold', badge: held },
    { view: 'sales', label: 'Mga benta', icon: 'receipt' },
    { view: 'close', label: 'Isara ang araw', icon: 'clock' },
  ]

  return (
    <header className="top">
      <div className="brand">
        <span className="logo" aria-hidden="true">T</span>
        <div className="brand-copy">
          <h1>{storeName}</h1>
          <small>{dateLabel} · <span className="offline-dot" aria-hidden="true" /> offline-ready</small>
        </div>
      </div>

      <nav className="nav" aria-label="Mga tools">
        {nav.map((item) => {
          const badgeLabel = !item.badge ? ''
            : item.view === 'inventory' ? `, ${item.badge} mababang stock`
            : `, ${item.badge} naka-hold`
          return (
            <button key={item.view} type="button" onClick={() => onOpen(item.view)} aria-label={`${item.label}${badgeLabel}`} title={item.label}>
              <Icon name={item.icon} size={17} />
              <span className="nav-label">{item.label}</span>
              {!!item.badge && <span className="nav-badge" aria-hidden="true">{item.badge}</span>}
            </button>
          )
        })}
        <button ref={shortcutsRef} type="button" className="nav-help" onClick={() => onOpen('shortcuts')} aria-label="Mga keyboard shortcut" title="Mga shortcut (?)">
          <Icon name="keyboard" size={17} />
        </button>
      </nav>

      <div className="today" aria-label={`${orders} order, kabuuang ${peso(total)}`}>
        <span>{orders} order ngayon</span>
        <b>{peso(total)}</b>
      </div>
    </header>
  )
}
