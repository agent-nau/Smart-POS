import { useState, type FormEvent } from 'react'
import { PaymentBreakdown } from '@/components/PaymentBreakdown'
import { Search, Plus, Package, UsersRound, ChartNoAxesCombined } from 'lucide-react'
import { loadDB, peso, r2, type DB } from '@/Pos'
import { saveDB } from '@/lib/register-store'
import { dayKey } from '@/lib/date'
import { T } from '@/i18n'
import { Button } from '@/components/primitives/button'
import { Input } from '@/components/primitives/input'
import { Badge } from '@/components/primitives/badge'
import { SectionCard, StatCard } from '@/components/examples/c-card-2'
import { EmptyPanel } from '@/components/examples/c-empty-1'

function useStore() {
  const [db, setDb] = useState<DB>(loadDB)
  const [message, setMessage] = useState('')
  const save = (next: DB, success: string) => {
    try { if (!saveDB(next)) throw new Error('Save failed'); setDb(next); setMessage(success); return true }
    catch { setMessage('Could not save changes to this device.'); return false }
  }
  return { db, save, message, setMessage }
}
function Inventory() {
  const { db, save, message, setMessage } = useStore()
  const [query, setQuery] = useState('')
  const [amounts, setAmounts] = useState<Record<number, string>>({})
  const [editing, setEditing] = useState<number | 'new' | null>(null)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState('')
  const [unit, setUnit] = useState<'pc' | 'kg'>('pc')
  const openEditor = (id: number | 'new') => {
    const item = db.items.find(i => i.id === id)
    setName(item?.name ?? ''); setCategory(item?.cat ?? '')
    setPrice(item ? String(item.price) : ''); setUnit(item?.unit ?? 'pc'); setEditing(id)
  }
  const saveItem = (e: FormEvent) => {
    e.preventDefault()
    const n = Number(price)
    if (!name.trim() || !category.trim() || !Number.isFinite(n) || n <= 0) { setMessage('Enter a name, category and valid price.'); return }
    const id = editing === 'new' ? Math.max(0, ...db.items.map(i => i.id)) + 1 : editing
    if (id === null) return
    const old = db.items.find(i => i.id === id)
    const item = { ...old, id, code: old?.code ?? String(id), name: name.trim(), cat: category.trim(), price: r2(n), unit, stock: db.stock[id] ?? 0 }
    const items = old ? db.items.map(i => i.id === id ? item : i) : [...db.items, item]
    if (save({ ...db, items, stock: { ...db.stock, [id]: db.stock[id] ?? 0 } }, 'Item saved.')) setEditing(null)
  }
  const shown = db.items.filter(m => (m.name + ' ' + (m.alt ?? '') + ' ' + m.cat).toLowerCase().includes(query.trim().toLowerCase()))
  const restock = (id: number) => {
    const n = Number(amounts[id])
    if (!Number.isFinite(n) || n <= 0) { setMessage('Enter a quantity greater than zero.'); return }
    if (save({ ...db, stock: { ...db.stock, [id]: r2((db.stock[id] ?? 0) + n) } }, 'Stock updated.')) setAmounts(a => ({ ...a, [id]: '' }))
  }
  return <div className="page-stack">
    <div className="page-heading"><div><p className="overline">Management</p><h1>{T('Inventory')}</h1><p className="muted">Review stock and record deliveries.</p></div>
      <Button onClick={() => openEditor('new')}><Plus/> Add item</Button></div>
    {editing !== null && <SectionCard title={editing === 'new' ? 'New item' : 'Edit item'}>
      <form className="credit-fields" onSubmit={saveItem}>
        <label>Name<Input required value={name} onChange={e => setName(e.target.value)}/></label>
        <label>Category<Input required value={category} onChange={e => setCategory(e.target.value)}/></label>
        <label>Price (₱)<Input required type="number" min=".01" step=".01" value={price} onChange={e => setPrice(e.target.value)}/></label>
        <label>Unit<select className="select-field" value={unit} onChange={e => setUnit(e.target.value as 'pc' | 'kg')}><option value="pc">Piece</option><option value="kg">Kilogram</option></select></label>
        <Button type="submit">Save item</Button><Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
      </form>
    </SectionCard>}
    <SectionCard title="Stock items" description={shown.length + ' items'}>
      <div className="search-wrap"><Search size={18}/><Input type="search" aria-label="Search inventory" placeholder="Search inventory…" value={query} onChange={e => setQuery(e.target.value)}/></div>
      {message && <p className="feedback" role="status">{message}</p>}
      {!shown.length ? <EmptyPanel icon={<Package/>} title="No matching items" action={<Button variant="outline" onClick={() => setQuery('')}>Clear search</Button>}/> :
        <div className="data-table"><table><thead><tr><th>Item</th><th>Category</th><th>Available</th><th>Restock</th></tr></thead><tbody>
          {shown.map(m => <tr key={m.id}><td><strong>{m.name}</strong></td><td>{m.cat}</td><td><Badge variant={(db.stock[m.id] ?? 0) <= 5 ? 'destructive' : 'secondary'}>{r2(db.stock[m.id] ?? 0)} {m.unit}</Badge></td>
            <td><div className="table-actions"><Input type="number" min=".01" step="any" aria-label={'Restock ' + m.name} placeholder="Qty" value={amounts[m.id] ?? ''} onChange={e => setAmounts(a => ({ ...a, [m.id]: e.target.value }))}/>
              <Button variant="outline" size="sm" onClick={() => restock(m.id)}><Plus/> Add</Button>
              <Button variant="ghost" size="sm" onClick={() => openEditor(m.id)}>Edit</Button></div></td></tr>)}
        </tbody></table></div>}
    </SectionCard>
  </div>
}
function Credit() {
  const { db, save, message, setMessage } = useStore()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [limit, setLimit] = useState('500')
  const [payments, setPayments] = useState<Record<number, string>>({})
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !Number.isFinite(Number(limit)) || Number(limit) < 0) { setMessage('Enter a name and valid credit limit.'); return }
    if (save({ ...db, customers: [...db.customers, { id: Date.now(), name: name.trim(), phone, limit: Number(limit), balance: 0 }] }, 'Customer added.')) { setName(''); setPhone(''); setLimit('500') }
  }
  const receive = (id: number) => {
    const customer = db.customers.find(c => c.id === id)
    const amount = r2(Number(payments[id]) || 0)
    if (!customer || !Number.isFinite(amount) || amount <= 0 || amount > customer.balance) { setMessage('Enter a payment within the outstanding balance.'); return }
    const next = { ...db, customers: db.customers.map(c => c.id === id ? { ...c, balance: r2(c.balance - amount) } : c), recs: [...db.recs, { id: Date.now(), day: dayKey(), cid: id, amt: amount, time: new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' }) }] }
    if (save(next, 'Payment recorded.')) setPayments(p => ({ ...p, [id]: '' }))
  }
  return <div className="page-stack">
    <div className="page-heading"><div><p className="overline">Management</p><h1>{T('Customer credit')}</h1><p className="muted">Track balances and record repayments.</p></div></div>
    <SectionCard title={T('New customer')} description="Set a credit limit for a customer.">
      <form className="credit-fields" onSubmit={add}>
        <label>{T('Name')}<Input required value={name} onChange={e => setName(e.target.value)}/></label>
        <label>{T('Phone')}<Input type="tel" value={phone} onChange={e => setPhone(e.target.value)}/></label>
        <label>Limit (₱)<Input required type="number" min="0" step=".01" value={limit} onChange={e => setLimit(e.target.value)}/></label>
        <Button type="submit"><Plus/> {T('Add customer')}</Button>
      </form>
    </SectionCard>
    <SectionCard title="Customer balances">
      {message && <p role="status" className="feedback">{message}</p>}
      {!db.customers.length ? <EmptyPanel icon={<UsersRound/>} title={T('No customers yet.')} description="Add a customer to start tracking credit."/> :
        <div className="customer-list">{db.customers.map(c => <div className="customer-row" key={c.id}>
          <div><strong>{c.name}</strong><p className="muted">{c.phone || 'No phone added'}</p></div>
          <div><span className="money">{peso(c.balance)}</span><p className="muted">Limit {peso(c.limit)}</p></div>
          {c.balance > 0 && <div className="table-actions"><Input type="number" min=".01" step=".01" max={c.balance} aria-label={'Payment from ' + c.name} placeholder="Amount" value={payments[c.id] ?? ''} onChange={e => setPayments(p => ({ ...p, [c.id]: e.target.value }))}/><Button variant="outline" onClick={() => receive(c.id)}>Record</Button></div>}
        </div>)}</div>}
    </SectionCard>
  </div>
}
function Reports() {
  const db = loadDB()
  const sales = db.sales.filter(s => !s.void && s.day === dayKey())
  const total = sales.reduce((a, s) => a + s.total, 0)
  const items = new Map<string, { qty: number; total: number }>()
  sales.forEach(s => s.lines.forEach(l => { const prev = items.get(l.name) ?? { qty: 0, total: 0 }; items.set(l.name, { qty: r2(prev.qty + l.qty), total: prev.total + l.qty * l.price }) }))
  const ranked = [...items.entries()].sort((a, b) => b[1].total - a[1].total).slice(0, 8)
  return <div className="page-stack">
    <div className="page-heading"><div><p className="overline">Management</p><h1>{T('Reports')}</h1><p className="muted">Sales for the current trading day.</p></div></div>
    <div className="metrics-grid">
      <StatCard label="Total sales" value={peso(total)} icon={<ChartNoAxesCombined/>}/>
      <StatCard label="Completed orders" value={String(sales.length)} icon={<Package/>}/>
      <StatCard label="Average order" value={peso(sales.length ? total / sales.length : 0)} icon={<UsersRound/>}/>
    </div>
    <div className="dashboard-grid"><SectionCard title="Payment methods">
      <PaymentBreakdown sales={sales}/>
    </SectionCard><SectionCard title="Best sellers">
      {!ranked.length ? <EmptyPanel icon={<ChartNoAxesCombined/>} title={T('No sales yet.')}/> : <div className="customer-list">{ranked.map(([name, data]) => <div className="customer-row" key={name}><strong>{name}</strong><span>{data.qty} sold</span><b className="money">{peso(data.total)}</b></div>)}</div>}
    </SectionCard></div>
  </div>
}
export function Management({ page }: { page: 'inventory' | 'credit' | 'reports' }) {
  return page === 'inventory' ? <Inventory/> : page === 'credit' ? <Credit/> : <Reports/>
}
