import { Modal } from '../Modal'

type Props = { onClose: () => void }

const SHORTCUTS = [
  { keys: ['/'], action: 'Hanapin ang item' },
  { keys: ['Ctrl', 'K'], action: 'Hanapin ang item' },
  { keys: ['P'], action: 'Bayaran ang order' },
  { keys: ['H'], action: 'I-hold ang order' },
  { keys: ['?'], action: 'Ipakita ang tulong na ito' },
  { keys: ['Esc'], action: 'Isara ang window o i-clear ang hanap' },
]

export function ShortcutsModal({ onClose }: Props) {
  return (
    <Modal title="Mga keyboard shortcut" eyebrow="Bilisang paggamit" onClose={onClose}>
      <p className="dialog-copy">Hindi gumagana habang nasa input box. Gamitin ang mga ito para mas mabilis mag-counter.</p>
      <div className="shortcut-list">
        {SHORTCUTS.map((s) => (
          <div key={s.action} className="shortcut-row">
            <span>{s.action}</span>
            <span className="keys">{s.keys.map((k) => <kbd key={k}>{k}</kbd>)}</span>
          </div>
        ))}
      </div>
    </Modal>
  )
}
