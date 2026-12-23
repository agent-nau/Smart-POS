import { useState } from 'react'
import type { Item, Unit } from '../../types'
import { decimal, num, peso, r2 } from '../../lib/money'
import { Icon } from '../Icons'
import { Modal } from '../Modal'

type InventoryProps = {
  items: Item[]
  lowLimit: number
  onEdit: (item: Item) => void
  onNew: () => void
  onAdjust: (id: number, delta: number) => void
  onDelete: (item: Item) => void
  onClose: () => void
}

export function InventoryModal({ items, lowLimit, onEdit, onNew, onAdjust, onDelete, onClose }: InventoryProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Lahat')
  const categories = ['Lahat', ...Array.from(new Set(items.map((i) => i.cat)))]
  const shown = items.filter((item) => {
    const match = `${item.name} ${item.alt ?? ''} ${item.code}`.toLowerCase().includes(query.trim().toLowerCase())
    return (category === 'Lahat' || item.cat === category) && match
  })

  return (
    <Modal title="Inventory" eyebrow="Presyo at stock" onClose={onClose} wide>
      <div className="sales-toolbar">
        <div className="field search-field">
          <Icon name="search" size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Hanap ang item o code…" aria-label="Hanapin ang item sa inventory" />
        </div>
        <button type="button" className="primary sm" onClick={onNew}><Icon name="plus" size={16} /> Bagong item</button>
      </div>
      <div className="cats" role="group" aria-label="Filter ng kategorya">
        {categories.map((cat) => (
          <button key={cat} type="button" className={`chip${cat === category ? ' on' : ''}`} aria-pressed={cat === category} onClick={() => setCategory(cat)}>{cat}</button>
        ))}
      </div>

      {!shown.length ? (
        <div className="empty-state"><Icon name="box" size={28} /><b>Walang item</b><span>Thinan ang hanap o magdagdag ng bagong item.</span></div>
      ) : (
        <div className="inv-table" role="table" aria-label="Listahan ng items">
          <div className="inv-head" role="row">
            <span role="columnheader">Item</span><span role="columnheader">Code</span><span role="columnheader">Presyo</span>
            <span role="columnheader">Stock</span><span role="columnheader" className="sr-only">Mga aksyon</span>
          </div>
          {shown.map((item) => (
            <div className="inv-row" role="row" key={item.id}>
              <div className="inv-name" role="cell"><b>{item.name}</b><small>{item.cat} · {item.unit === 'kg' ? 'kilo' : 'piraso'}</small></div>
              <span className="inv-code" role="cell">{item.code}</span>
              <b className="inv-price" role="cell">{peso(item.price)}</b>
              <div className="inv-stock" role="cell">
                <div className="stepper">
                  <button type="button" onClick={() => onAdjust(item.id, -1)} aria-label={`Bawasan ang stock ng ${item.name}`}><Icon name="minus" size={13} /></button>
                  <span className={item.stock <= lowLimit ? 'danger-text' : ''}>{r2(item.stock)}</span>
                  <button type="button" onClick={() => onAdjust(item.id, 1)} aria-label={`Dagdagan ang stock ng ${item.name}`}><Icon name="plus" size={13} /></button>
                </div>
              </div>
              <div className="inv-actions" role="cell">
                <button type="button" className="icon-btn" onClick={() => onEdit(item)} aria-label={`I-edit ang ${item.name}`} title="I-edit"><Icon name="edit" size={16} /></button>
                <button type="button" className="icon-btn" onClick={() => onDelete(item)} aria-label={`Tanggalin ang ${item.name}`} title="Tanggalin"><Icon name="trash" size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="hint">Ang pagbabago ng presyo ay hindi nagbabago ng presyo sa mga lumang resibo.</p>
    </Modal>
  )
}

type ProductProps = {
  item: Item | null
  categories: string[]
  onSave: (item: Item) => void
  onClose: () => void
}

export function ProductModal({ item, categories, onSave, onClose }: ProductProps) {
  const [name, setName] = useState(item?.name ?? '')
  const [code, setCode] = useState(item?.code ?? '')
  const [alt, setAlt] = useState(item?.alt ?? '')
  const [cat, setCat] = useState(item?.cat ?? categories[0] ?? 'Iba pa')
  const [unit, setUnit] = useState<Unit>(item?.unit ?? 'pc')
  const [price, setPrice] = useState(item ? String(item.price) : '')
  const [stock, setStock] = useState(item ? String(item.stock) : '')
  const [touched, setTouched] = useState(false)

  const nameError = touched && !name.trim()
  const priceError = touched && num(price) <= 0

  const save = () => {
    setTouched(true)
    if (!name.trim() || num(price) <= 0) return
    onSave({
      id: item?.id ?? 0,
      code: code.trim() || String(Date.now()).slice(-6),
      name: name.trim(),
      alt: alt.trim() || undefined,
      cat,
      unit,
      price: num(price),
      stock: Math.max(0, r2(num(stock))),
    })
  }

  return (
    <Modal title={item ? 'I-edit ang item' : 'Bagong item'} eyebrow="Inventory" onClose={onClose}>
      <div className="form-grid two">
        <div className="form-field">
          <label htmlFor="p-name">Pangalan</label>
          <input id="p-name" autoFocus data-autofocus className="search" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={nameError} aria-describedby={nameError ? 'p-name-error' : undefined} placeholder="Hal. Tapsilog" />
          {nameError && <small id="p-name-error" className="error-text">Kailangan ang pangalan.</small>}
        </div>
        <div className="form-field">
          <label htmlFor="p-code">Code <small>(para sa mabilisang hanap)</small></label>
          <input id="p-code" className="search" value={code} onChange={(e) => setCode(e.target.value)} placeholder="101" />
        </div>
        <div className="form-field">
          <label htmlFor="p-alt">English / alias</label>
          <input id="p-alt" className="search" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="beef tapa" />
        </div>
        <div className="form-field">
          <label htmlFor="p-cat">Kategorya</label>
          <select id="p-cat" className="search" value={cat} onChange={(e) => setCat(e.target.value)}>
            {Array.from(new Set([...categories, cat])).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="p-price">Presyo</label>
          <div className="field amount-field compact"><span aria-hidden="true">₱</span><input id="p-price" inputMode="decimal" value={price} onChange={(e) => setPrice(decimal(e.target.value))} aria-invalid={priceError} aria-describedby={priceError ? 'p-price-error' : undefined} /></div>
          {priceError && <small id="p-price-error" className="error-text">Presyo ay dapat higit sa zero.</small>}
        </div>
        <div className="form-field">
          <label htmlFor="p-stock">Stock</label>
          <input id="p-stock" className="search" inputMode="decimal" value={stock} onChange={(e) => setStock(decimal(e.target.value))} />
        </div>
      </div>
      <div className="seg" role="group" aria-label="Yunit">
        <button type="button" className={unit === 'pc' ? 'on' : ''} aria-pressed={unit === 'pc'} onClick={() => setUnit('pc')}>Piraso</button>
        <button type="button" className={unit === 'kg' ? 'on' : ''} aria-pressed={unit === 'kg'} onClick={() => setUnit('kg')}>Kilo</button>
      </div>
      <div className="actions">
        <button type="button" className="ghost" onClick={onClose}>Bumalik</button>
        <button type="button" className="primary" onClick={save}>I-save</button>
      </div>
    </Modal>
  )
}
