import { useEffect } from 'react'
import type { Toast } from '../types'
import { Icon } from './Icons'

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), 3400)
    return () => window.clearTimeout(timer)
  }, [toast.id, onDismiss])

  return (
    <div className={`toast ${toast.tone}`} role={toast.tone === 'err' ? 'alert' : 'status'}>
      <Icon name={toast.tone === 'err' ? 'alert' : toast.tone === 'warn' ? 'clock' : 'check'} size={16} />
      <span>{toast.text}</span>
      <button type="button" className="toast-x" onClick={() => onDismiss(toast.id)} aria-label="Tanggalin ang mensahe">
        <Icon name="x" size={14} />
      </button>
    </div>
  )
}

export function Toasts({ items, onDismiss }: { items: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="toasts" role="status" aria-live="polite" aria-atomic="false">
      {items.map((toast) => <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />)}
    </div>
  )
}
