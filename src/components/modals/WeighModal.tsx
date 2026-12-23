import { useState } from 'react'
import type { Item } from '../../types'
import { decimal, num, peso, r2 } from '../../lib/money'
import { Icon } from '../Icons'
import { Modal } from '../Modal'

type Props = {
  item: Item
  stock: number
  onAdd: (qty: number) => void
  onClose: () => void
}

export function WeighModal({ item, stock, onAdd, onClose }: Props) {
  const [mode, setMode] = useState<'kg' | 'amt'>('kg')
  const [value, setValue] = useState('')
  const raw = num(value)
  const wanted = mode === 'kg' ? raw : r2(raw / item.price)
  const qty = Math.min(wanted, stock)
  const capped = wanted > stock && wanted > 0

  return (
    <Modal title={item.name} eyebrow="Timbang" onClose={onClose}>
      <p className="dialog-copy">May {r2(stock)} kg na natira. Puwedeng i-type ang kilo o ang halagang babayaran.</p>
      <div className="seg" role="group" aria-label="Paraan ng pagtimbang">
        <button type="button" className={mode === 'kg' ? 'on' : ''} aria-pressed={mode === 'kg'} onClick={() => { setMode('kg'); setValue('') }}>Sa kilo</button>
        <button type="button" className={mode === 'amt' ? 'on' : ''} aria-pressed={mode === 'amt'} onClick={() => { setMode('amt'); setValue('') }}>Sa halaga (₱)</button>
      </div>
      <div className="field search-field">
        <Icon name="scale" size={18} />
        <input
          autoFocus
          data-autofocus
          inputMode="decimal"
          value={value}
          onChange={(event) => setValue(decimal(event.target.value))}
          placeholder={mode === 'kg' ? 'Ilang kilo?' : 'Ilang piso?'}
          aria-label={mode === 'kg' ? 'Timbang sa kilo' : 'Halaga sa piso'}
          onKeyDown={(event) => { if (event.key === 'Enter' && qty > 0) onAdd(qty) }}
        />
      </div>
      <div className="readout">
        <span>{mode === 'kg' ? 'Halaga' : 'Timbang'}</span>
        <b>{mode === 'kg' ? peso(qty * item.price) : `${r2(qty)} kg`}</b>
      </div>
      {capped && <p className="warn"><Icon name="alert" size={16} /> Sobra sa stock — {r2(stock)} kg lang ang idadagdag.</p>}
      <div className="actions">
        <button type="button" className="ghost" onClick={onClose}>Bumalik</button>
        <button type="button" className="primary" disabled={qty <= 0} onClick={() => onAdd(qty)}>Idagdag</button>
      </div>
    </Modal>
  )
}
