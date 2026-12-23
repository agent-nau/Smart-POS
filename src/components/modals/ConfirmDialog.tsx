import type { ConfirmRequest } from '../../types'
import { Modal } from '../Modal'

type Props = { request: ConfirmRequest; onClose: () => void }

export function ConfirmDialog({ request, onClose }: Props) {
  const danger = request.tone === 'danger'
  return (
    <Modal title={request.title} eyebrow="Kumpirmasyon" onClose={onClose}>
      <p className="dialog-copy">{request.body}</p>
      <div className="actions">
        <button type="button" className="ghost" onClick={onClose}>Bumalik</button>
        <button
          type="button"
          className={danger ? 'danger' : 'primary'}
          onClick={() => { request.onConfirm(); onClose() }}
        >
          {request.confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
