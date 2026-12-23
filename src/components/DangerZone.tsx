import { useState, type FormEvent } from 'react'
import { TriangleAlert, Trash2 } from 'lucide-react'
import { loadDB } from '@/lib/storage'
import { SectionCard } from '@/components/examples/c-card-2'
import { Button } from '@/components/primitives/button'
import { Input } from '@/components/primitives/input'

export function DangerZone({ onDelete }: { onDelete: () => boolean | Promise<boolean> }) {
  const [confirmation, setConfirmation] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const storeName = loadDB().store.name
  const matches = confirmation === storeName && storeName.trim().length > 0
  const deleteStore = async (e: FormEvent) => {
    e.preventDefault()
    if (!matches || loadDB().store.name !== confirmation || busy) return
    setBusy(true); setMessage('')
    try {
      const ok = await onDelete()
      if (!ok) setMessage('Could not delete the store. If you were signed in long ago, sign in again and retry.')
    } finally {
      setBusy(false)
    }
  }

  return <SectionCard className="border border-destructive/50" title={<span className="inline-flex items-center gap-2 text-destructive"><TriangleAlert size={19}/> Danger zone</span>}
    description="Permanently delete this store and account, then return to sign-in.">
    <form className="dialog-stack" onSubmit={deleteStore}>
      <p className="text-sm text-muted-foreground">This removes the store’s local sales, inventory and credit records from this device and permanently deletes your account. This cannot be undone. Download a backup first if you need the records.</p>
      <label>Type <strong>{storeName}</strong> to confirm
        <Input value={confirmation} onChange={e => setConfirmation(e.target.value)} autoComplete="off" spellCheck={false} required/>
      </label>
      <Button type="submit" variant="destructive" disabled={!matches || busy}><Trash2/> {busy ? 'Deleting…' : 'Delete store'}</Button>
      {message && <p role="alert" className="feedback">{message}</p>}
    </form>
  </SectionCard>
}
