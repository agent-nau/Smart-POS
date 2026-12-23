import type { RefObject } from 'react'
import type { Item } from '../types'
import { peso, r2 } from '../lib/money'
import { Icon } from './Icons'

type Props = {
  items: Item[]
  query: string
  onQuery: (value: string) => void
  category: string
  onCategory: (value: string) => void
  categories: string[]
  onPick: (item: Item) => void
  onManage: () => void
  stockLeft: (item: Item) => number
  lowLimit: number
  searchRef: RefObject<HTMLInputElement | null>
}

export function MenuPane({
  items, query, onQuery, category, onCategory, categories, onPick, onManage, stockLeft, lowLimit, searchRef,
}: Props) {
  const shown = items.filter((item) => {
    const matchesCategory = category === 'Lahat' || item.cat === category
    const haystack = `${item.name} ${item.alt ?? ''} ${item.code} ${item.cat}`.toLowerCase()
    return matchesCategory && haystack.includes(query.trim().toLowerCase())
  })
  const low = items.filter((item) => stockLeft(item) <= lowLimit)

  return (
    <section className="menu" aria-label="Menu">
      <div className="menu-tools">
        <div className="field search-field">
          <Icon name="search" size={18} />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Hanap: pangalan, English, o code (hal. rice / 121)"
            aria-label="Hanapin ang item sa menu"
            autoComplete="off"
          />
          {query && (
            <button type="button" className="field-clear" onClick={() => { onQuery(''); searchRef.current?.focus() }} aria-label="I-clear ang hanap">
              <Icon name="x" size={14} />
            </button>
          )}
          <kbd>/</kbd>
        </div>
        <button type="button" className="icon-btn manage-btn" onClick={onManage} aria-label="I-manage ang inventory" title="I-manage ang inventory">
          <Icon name="settings" size={19} />
        </button>
      </div>

      <div className="cats" role="group" aria-label="Mga kategorya">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip${cat === category ? ' on' : ''}`}
            aria-pressed={cat === category}
            onClick={() => onCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {low.length > 0 && (
        <p className="warn" role="status">
          <Icon name="alert" size={16} />
          <span><b>Paubos na:</b> {low.slice(0, 4).map((m) => `${m.name} (${r2(stockLeft(m))})`).join(', ')}{low.length > 4 ? ` +${low.length - 4} pa` : ''}</span>
        </p>
      )}

      <div className="grid">
        {shown.map((item) => {
          const left = stockLeft(item)
          const out = left <= 0
          const lowStock = left <= lowLimit
          return (
            <button
              key={item.id}
              type="button"
              className={`item${out ? ' out' : ''}${lowStock && !out ? ' low-stock' : ''}`}
              disabled={out}
              onClick={() => onPick(item)}
              aria-label={`${item.name}, ${peso(item.price)}${item.unit === 'kg' ? ' bawat kilo' : ''}, ${out ? 'ubos na' : `${r2(left)} natira`}`}
              title={`Code ${item.code}${item.alt ? ` · ${item.alt}` : ''}`}
            >
              <span className="item-top">
                <span className="iname">{item.name}</span>
                <span className="icode">{item.code}</span>
              </span>
              {item.alt && <span className="ialt">{item.alt}</span>}
              <span className="item-bottom">
                <span className="iprice">{peso(item.price)}{item.unit === 'kg' ? <small> / kg</small> : null}</span>
                <span className={`stock-pill${lowStock ? ' low' : ''}`}>{out ? 'Ubos' : `${r2(left)} ${item.unit === 'kg' ? 'kg' : 'pcs'}`}</span>
              </span>
            </button>
          )
        })}
        {!shown.length && (
          <div className="empty-state grid-empty">
            <Icon name="search" size={26} />
            <b>Walang nahanap</b>
            <span>Subukan ang ibang pangalan, English, o code.</span>
            {query && <button type="button" className="ghost sm" onClick={() => onQuery('')}>I-clear ang hanap</button>}
          </div>
        )}
      </div>
    </section>
  )
}
