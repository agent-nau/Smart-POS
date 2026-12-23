import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  GoogleAuthProvider, createUserWithEmailAndPassword, deleteUser, getRedirectResult, onAuthStateChanged,
  signInWithEmailAndPassword, signInWithPopup, signInWithRedirect,
  signOut, type User as FirebaseUser,
} from 'firebase/auth'
import { Store, ArrowRight, ShoppingBasket, Boxes, UsersRound, Moon, Sun, Monitor, LogOut, Database, Download, Upload, ReceiptText } from 'lucide-react'
import Pos, { loadDB, peso } from './Pos'
import { PaymentBreakdown } from './components/PaymentBreakdown'
import { DB_KEY, parseBackup, saveDB } from './lib/storage'
import { auth, authError, isFirebaseConfigured } from './lib/firebase'
import { isEmailConfigured, sendOtpEmail } from './lib/email'
import { DangerZone } from './components/DangerZone'
import { LoadingIndicator, LoadingScreen } from './components/LoadingIndicator'
import { dayKey } from './lib/date'
import { T, getLang, setLang, type Lang } from './i18n'
import { WorkspaceShell, type Page, type Theme } from './components/examples/c-sidebar-1'
import { SectionCard, StatCard } from './components/examples/c-card-2'
import { EmptyPanel } from './components/examples/c-empty-1'
import { Button } from './components/primitives/button'
import { Input } from './components/primitives/input'
import { Badge } from './components/primitives/badge'
import { Management } from './pages/Management'
import './styles.css'
import './motion.css'

type User = { uid: string; email: string; name: string; store: string; emailVerified: boolean }
const STORE_PROFILES = 'marites-store-profiles'
const THEME = 'tindahan-theme'
const OTP_TTL_MS = 10 * 60 * 1000
type PendingVerify = { uid: string; email: string; name: string; store: string; code: string; expiresAt: number; password?: string }
function read<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}
function write(key: string, value: unknown) { localStorage.setItem(key, JSON.stringify(value)) }
function readProfiles(): Record<string, string> { return read<Record<string, string>>(STORE_PROFILES, {}) }
function saveStoreProfile(uid: string, store: string) {
  try { write(STORE_PROFILES, { ...readProfiles(), [uid]: store }) } catch { /* storage unavailable */ }
}
function removeStoreProfile(uid: string) {
  try {
    const profiles = readProfiles()
    delete profiles[uid]
    if (Object.keys(profiles).length) write(STORE_PROFILES, profiles)
    else localStorage.removeItem(STORE_PROFILES)
  } catch { /* storage unavailable */ }
}
function toAppUser(fb: FirebaseUser, emailVerified?: boolean): User {
  const email = fb.email ?? ''
  const verified = emailVerified ?? readVerified(fb.uid)
  return {
    uid: fb.uid,
    email,
    name: fb.displayName?.trim() || email.split('@')[0] || T('Account'),
    store: readProfiles()[fb.uid]?.trim() || loadDB().store.name || T('My Store'),
    emailVerified: verified,
  }
}
function readVerified(uid: string): boolean { return read<Record<string, boolean>>('smartpos-verified', {})[uid] === true }
function markVerified(uid: string) {
  try { const m = read<Record<string, boolean>>('smartpos-verified', {}); m[uid] = true; write('smartpos-verified', m) } catch { /* */ }
}
function genOtp(): string { return String(Math.floor(100000 + Math.random() * 900000)) }
function AuthLabel({ create, signIn, signUp }: { create: boolean; signIn: string; signUp: string }) {
  return <span className="auth-label">
    <span data-active={!create} aria-hidden={create}>{signIn}</span>
    <span data-active={create} aria-hidden={!create}>{signUp}</span>
  </span>
}

function Auth({ onAuth, signIn }: { onAuth: (u: User) => void; signIn: boolean }) {
  const [create, setCreate] = useState(() => !signIn)
  const [email, setEmail] = useState('')
  const [store, setStore] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [pending, setPending] = useState<PendingVerify | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [switched, setSwitched] = useState(false)
  const firstInputRef = useRef<HTMLInputElement>(null)
  const focusPending = useRef(false)
  const finishGoogleRef = useRef<(cred: { user: FirebaseUser }) => Promise<void>>(async () => {})
  useEffect(() => {
    if (!focusPending.current) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => {
      firstInputRef.current?.focus({ preventScroll: true })
      focusPending.current = false
    }, reduced ? 150 : 400)
    return () => window.clearTimeout(timer)
  }, [create])
  // Complete Google sign-in when returning from a redirect fallback.
  useEffect(() => {
    if (!auth) return
    let alive = true
    void getRedirectResult(auth)
      .then(async (cred) => {
        if (!alive || !cred) return
        setBusy(true); setError(''); setNotice('')
        await finishGoogleRef.current(cred)
      })
      .catch((err) => {
        if (!alive) return
        setError(T(authError(err)))
      })
      .finally(() => { if (alive) setBusy(false) })
    return () => { alive = false }
  }, [])
  const switchView = () => {
    focusPending.current = true
    setSwitched(true)
    setCreate(!create)
    setError(''); setNotice(''); setPending(null); setOtp('')
  }
  const beginOtp = async (p: Omit<PendingVerify, 'code' | 'expiresAt'>) => {
    if (!isEmailConfigured) {
      setError(T('Email service is not configured. Add your VITE_EMAILJS_* values to .env and restart the app.'))
      return
    }
    const code = genOtp()
    await sendOtpEmail(p.email, code, p.store)
    setPending({ ...p, code, expiresAt: Date.now() + OTP_TTL_MS })
    setNotice(T('A 6-digit verification code was sent to {email}.').replace('{email}', p.email))
    setOtp('')
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!auth) { setError(T('Firebase is not configured. Add your VITE_FIREBASE_* values to .env and restart the app.')); return }
    const address = email.trim()
    if (!address || password.length < 6) { setError(T('Enter your email and a password (at least 6 characters).')); return }
    setBusy(true); setError(''); setNotice('')
    try {
      if (create) {
        const cred = await createUserWithEmailAndPassword(auth, address, password)
        const storeName = store.trim() || T('My Store')
        saveStoreProfile(cred.user.uid, storeName)
        await beginOtp({ uid: cred.user.uid, email: address, name: cred.user.displayName?.trim() || address.split('@')[0] || T('Account'), store: storeName, password })
      } else {
        const cred = await signInWithEmailAndPassword(auth, address, password)
        const user = toAppUser(cred.user)
        if (user.emailVerified) { onAuth(user); return }
        await beginOtp({ uid: user.uid, email: user.email, name: user.name, store: user.store })
      }
    } catch (err) { setError(T(authError(err))) }
    finally { setBusy(false) }
  }
  const finishGoogle = async (cred: { user: FirebaseUser }) => {
    if (!readProfiles()[cred.user.uid]) saveStoreProfile(cred.user.uid, loadDB().store.name || T('My Store'))
    const user = toAppUser(cred.user)
    if (user.emailVerified) { onAuth(user); return }
    await beginOtp({ uid: user.uid, email: user.email, name: user.name, store: user.store })
  }
  finishGoogleRef.current = finishGoogle
  const signInGoogle = async () => {
    if (!auth) { setError(T('Firebase is not configured. Add your VITE_FIREBASE_* values to .env and restart the app.')); return }
    setBusy(true); setError(''); setNotice('')
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })
    const isFileOrigin = typeof window !== 'undefined' && window.location.protocol === 'file:'
    try {
      const cred = await signInWithPopup(auth, provider)
      await finishGoogle(cred)
    } catch (err) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : ''
      // Popup flow can fail in embedded/webview contexts. Fall back to redirect when
      // we're on a real http(s) origin (redirect doesn't work from file:// desktop builds).
      const redirectable = !isFileOrigin && (
        code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request'
        || code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/auth-domain-config-required'
        || code === 'auth/web-storage-unsupported')
      if (redirectable) {
        try {
          await signInWithRedirect(auth, provider)
          return // page will redirect / app will reload
        } catch (redirectErr) {
          setError(T(authError(redirectErr)))
          return
        }
      }
      // User closed the popup on purpose — don't show a scary error.
      if (code === 'auth/popup-closed-by-user') { return }
      // File:// desktop builds can't use redirect; give a clear actionable message.
      if (isFileOrigin && (code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/auth-domain-config-required' || code === 'auth/unauthorized-domain')) {
        setError(T('Google sign-in is not available in the desktop app on this device. Please sign in with your email and password, or use the web version.'))
        return
      }
      setError(T(authError(err)))
    } finally { setBusy(false) }
  }
  const confirmOtp = (e: FormEvent) => {
    e.preventDefault()
    if (!pending) return
    const value = otp.trim()
    if (!/^d{6}$/.test(value)) { setError(T('Enter the 6-digit code.')); return }
    if (Date.now() > pending.expiresAt) { setError(T('That code expired. Request a new one.')); return }
    if (value !== pending.code) { setError(T('Incorrect code. Try again.')); return }
    markVerified(pending.uid)
    onAuth({ uid: pending.uid, email: pending.email, name: pending.name, store: pending.store, emailVerified: true })
  }
  const resendOtp = async () => {
    if (!pending) return
    setBusy(true); setError('')
    try {
      const code = genOtp()
      await sendOtpEmail(pending.email, code, pending.store)
      setPending({ ...pending, code, expiresAt: Date.now() + OTP_TTL_MS })
      setNotice(T('A new code was sent to {email}.').replace('{email}', pending.email))
      setOtp('')
    } catch { setError(T('Could not send the verification code. Please try again.')) }
    finally { setBusy(false) }
  }
  return <div className="auth-layout">
    <section className="auth-brand-panel">
      <div className="auth-brand"><Store className="auth-store-icon" size={30} strokeWidth={1.8} aria-hidden="true"/><strong>Smart POS</strong></div>
      <div className="auth-copy">
        <h1>Your counter,<br/>organized.</h1>
        <p>Sales, inventory and customer credit in one workspace.</p>
        <div className="auth-features"><span><ShoppingBasket/> Sales</span><span><Boxes/> Inventory</span><span><UsersRound/> Credit</span></div>
      </div>
      <div className="auth-note"><ReceiptText size={18}/> Works offline on this device</div>
    </section>
    <section className="auth-form-panel">
      <form className="auth-form" data-auth-mode={create ? 'signup' : 'signin'} data-switched={switched} onSubmit={submit}>
        <header className="auth-heading">
          <h2>{getLang() === 'en'
            ? <span className="auth-title">Sign <span className="auth-suffix-mask">
                <span data-active={!create} aria-hidden={create}>in</span>
                <span data-active={create} aria-hidden={!create}>up</span>
              </span></span>
            : <AuthLabel create={create} signIn={T('Sign in')} signUp={T('Sign up')}/>}</h2>
          <p><AuthLabel create={create} signIn="Sign in to open your workspace." signUp="Set up your store workspace."/></p>
        </header>
        {pending ? (
          <div className="dialog-stack">
            <p className="muted">{T('Enter the 6-digit code sent to')} <strong>{pending.email}</strong></p>
            <label className="auth-field">{T('Verification code')}
              <Input className="auth-otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000"/>
            </label>
            {error && <p role="alert" className="error-text">{error}</p>}
            {notice && <p role="status" className="feedback">{notice}</p>}
            <Button className="auth-submit" size="lg" disabled={busy} aria-busy={busy} type="button" onClick={confirmOtp}>{busy ? <><LoadingIndicator/> {T('Please wait?')}</> : T('Verify code')}</Button>
            <div className="option-group">
              <Button type="button" variant="outline" disabled={busy} onClick={() => void resendOtp()}>{T('Resend code')}</Button>
              <Button type="button" variant="ghost" disabled={busy} onClick={() => { setPending(null); setOtp(''); setError(''); setNotice(''); }}>{T('Back')}</Button>
            </div>
          </div>
        ) : (<>
        <label className="auth-field auth-field-first">{T('Email address')}<Input ref={firstInputRef} type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)}/></label>
        <div className="auth-store-field" inert={!create} aria-hidden={!create}>
          <div><label className="auth-field auth-field-store"><span className="auth-store-label-text">{T('Store name')}</span><Input disabled={!create} value={store} onChange={e => setStore(e.target.value)}/></label></div>
        </div>
        <label className="auth-field auth-field-password">{T('Password')}<Input type="password" autoComplete={create ? 'new-password' : 'current-password'} minLength={6} required value={password} onChange={e => setPassword(e.target.value)}/></label>
        {error && <p role="alert" className="error-text">{error}</p>}
        {notice && <p role="status" className="feedback">{notice}</p>}
        <Button className="auth-submit" size="lg" disabled={busy || !isFirebaseConfigured} aria-busy={busy} type="submit">
          {busy ? <><LoadingIndicator/> {T('Please wait?')}</> : <><AuthLabel create={create} signIn={T('Sign in')} signUp={T('Get started')}/> <ArrowRight key={create ? 'signup' : 'signin'} className="auth-submit-arrow"/></>}
        </Button>
        <Button className="auth-google" type="button" variant="outline" disabled={busy || !isFirebaseConfigured} onClick={() => void signInGoogle()}>
          <svg className="auth-google-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span className="auth-google-label">{T('Continue with Google')}</span>
        </Button>
        <Button className="auth-switch" type="button" variant="ghost" disabled={busy} onClick={switchView}>
          {getLang() === 'en' ? <span className="auth-toggle-label">
            <span data-active={!create} aria-hidden={create}>No account yet? <span className="auth-action">Create one</span></span>
            <span data-active={create} aria-hidden={!create}>Have an account? <span className="auth-action">Log in</span></span>
          </span> : <AuthLabel create={create} signIn={T('No account yet? Create one')} signUp={T('Have an account? Log in')}/>} 
        </Button>
        </>)}
        <p className="auth-disclaimer">{!isFirebaseConfigured
          ? T('Firebase is not configured. Add your VITE_FIREBASE_* values to .env and restart the app.')
          : T('Your sign-in is managed by Firebase. Sales and store records stay on this device.')}</p>
      </form>
    </section>
  </div>
}
function Dashboard({ store, go }: { store: string; go: (p: Page) => void }) {
  const db = loadDB()
  const sales = db.sales.filter(s => !s.void && s.day === dayKey())
  const total = sales.reduce((a, s) => a + s.total, 0)
  const credit = db.customers.reduce((a, c) => a + c.balance, 0)
  const low = db.items.filter(m => (db.stock[m.id] ?? 0) <= 5).length
  const recent = sales.slice(-12)
  const max = Math.max(1, ...recent.map(s => s.total))
  return <div className="page-stack">
    <div className="page-heading"><div><p className="overline">{store}</p><h1>{T('Dashboard')}</h1>
      <p className="muted">{new Date().toLocaleDateString(getLang() === 'fil' ? 'fil-PH' : 'en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}</p></div>
      <Button size="lg" onClick={() => go('register')}><ShoppingBasket/> {T('Sales (POS)')} <ArrowRight/></Button>
    </div>
    <div className="metrics-grid">
      <StatCard label={T("Today's sales")} value={peso(total)} icon={<ReceiptText/>} detail="Completed sales"/>
      <StatCard label={T('Orders')} value={String(sales.length)} icon={<ShoppingBasket/>} detail="Completed orders"/>
      <StatCard label={T('Total credit')} value={peso(credit)} icon={<UsersRound/>} detail="Outstanding balance"/>
      <StatCard label={T('Low stock items')} value={String(low)} icon={<Boxes/>} detail="5 units or fewer"/>
    </div>
    <div className="dashboard-grid">
      <SectionCard title="Recent order totals" description="The latest 12 completed orders">
        {recent.length ? <div className="sales-chart" role="img" aria-label={recent.map(s => 'Order ' + s.no + ': ' + peso(s.total)).join(', ')}>
          {recent.map(s => <div className="chart-column" key={s.no}><span style={{ height: Math.max(3, s.total / max * 100) + '%' }}/><small>#{s.no}</small></div>)}
        </div> : <EmptyPanel icon={<ReceiptText/>} title={T('No sales yet.')} description="Completed orders will appear here." action={<Button variant="outline" onClick={() => go('register')}>{T('Sales (POS)')} <ArrowRight/></Button>}/>}
      </SectionCard>
      <SectionCard title={T('Payment breakdown')} description="Current trading day">
        <PaymentBreakdown sales={sales}/>
      </SectionCard>
    </div>
    <SectionCard title={T('Recent sales')} action={<Button variant="outline" size="sm" onClick={() => go('reports')}>{T('Reports')} <ArrowRight/></Button>}>
      {!sales.length ? <p className="muted">No completed orders yet.</p> : <div className="data-table"><table><thead><tr><th>Order</th><th>Payment</th><th>Time</th><th>Total</th></tr></thead><tbody>
        {sales.slice(-6).reverse().map(s => <tr key={s.no}><td>#{String(s.no).padStart(4, '0')}</td><td><Badge variant="secondary">{s.pay === 'Utang' ? T('Credit') : s.pay}</Badge></td><td>{s.time}</td><td className="money">{peso(s.total)}</td></tr>)}
      </tbody></table></div>}
    </SectionCard>
  </div>
}
function Settings({ user, theme, setTheme, lang, changeLang, logout, onStoreRename, onDeleted }: {
  user: User; theme: Theme; setTheme: (t: Theme) => void; lang: Lang; changeLang: (l: Lang) => void; logout: () => void; onStoreRename: (name: string) => void; onDeleted: () => void
}) {
  const [message, setMessage] = useState('')
  const [restoring, setRestoring] = useState(false)
  const [storeInfo, setStoreInfo] = useState(() => loadDB().store)
  const saveStore = (e: FormEvent) => {
    e.preventDefault()
    if (!storeInfo.name.trim()) return
    const db = loadDB()
    const name = storeInfo.name.trim()
    if (saveDB({ ...db, store: { ...storeInfo, name } })) { onStoreRename(name); setMessage('Store details saved.') }
    else setMessage('Could not save store details.')
  }
  const deleteStore = async () => {
    try {
      if (auth?.currentUser) await deleteUser(auth.currentUser)
      removeStoreProfile(user.uid)
      localStorage.removeItem(DB_KEY)
      localStorage.removeItem('tindahan-pos-v1')
      sessionStorage.removeItem('tindahan-register-draft')
      sessionStorage.removeItem('smartpos-otp')
      localStorage.removeItem('smartpos-verified')
      onDeleted()
      return true
    } catch {
      return false
    }
  }
  const backup = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(loadDB(), null, 2)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = 'smart-pos-backup.json'; a.click(); URL.revokeObjectURL(url)
  }
  const restore = async (file?: File) => {
    if (!file || restoring) return
    setRestoring(true); setMessage('')
    try {
      const db = parseBackup(await file.text())
      if (!window.confirm('Replace current store data with this backup?')) return
      if (!saveDB(db)) throw new Error('Save failed'); setStoreInfo(db.store); setMessage('Backup restored.')
    } catch { setMessage('Could not restore this backup file.') }
    finally { setRestoring(false) }
  }
  return <div className="page-stack narrow-page"><div className="page-heading"><div><p className="overline">Workspace</p><h1>{T('Settings')}</h1><p className="muted">Account, appearance and store data.</p></div></div>
    {message && <p role="status" className="feedback">{message}</p>}
    <SectionCard title={T('Account')} description={user.store}>
      <div className="settings-row">
        <div>
          <strong>{user.name}</strong>
          <p className="muted">{user.email}</p>
          {!user.emailVerified && <p className="error-text" style={{ marginTop: 6 }}>{T('Email not verified.')}</p>}
        </div>
        <div className="option-group">
          <Button variant="outline" onClick={logout}><LogOut/> {T('Log out')}</Button>
        </div>
      </div>
    </SectionCard>
    <SectionCard title="Appearance" description="Choose a theme for this device.">
      <div className="option-group">{(['light', 'dark', 'system'] as const).map(t => {
        const Icon = t === 'light' ? Sun : t === 'dark' ? Moon : Monitor
        return <Button key={t} variant={theme === t ? 'secondary' : 'outline'} aria-pressed={theme === t} onClick={() => setTheme(t)}><Icon/> {t[0].toUpperCase() + t.slice(1)}</Button>
      })}</div>
    </SectionCard>
    <SectionCard title="Store details" description="These details appear on receipts.">
      <form className="dialog-stack" onSubmit={saveStore}>
        <label>Store name<Input required value={storeInfo.name} onChange={e => setStoreInfo(s => ({ ...s, name: e.target.value }))}/></label>
        <label>Address<Input value={storeInfo.address} onChange={e => setStoreInfo(s => ({ ...s, address: e.target.value }))}/></label>
        <label>Phone<Input type="tel" value={storeInfo.phone} onChange={e => setStoreInfo(s => ({ ...s, phone: e.target.value }))}/></label>
        <label>Receipt message<Input value={storeInfo.footer} onChange={e => setStoreInfo(s => ({ ...s, footer: e.target.value }))}/></label>
        <Button type="submit">Save details</Button>
      </form>
    </SectionCard>
    <SectionCard title={T('Language')} description={T('Choose the language of the app.')}>
      <div className="option-group">{(['en', 'fil'] as const).map(l => <Button key={l} variant={lang === l ? 'secondary' : 'outline'} aria-pressed={lang === l} onClick={() => changeLang(l)}>{l === 'en' ? 'English' : 'Filipino'}</Button>)}</div>
    </SectionCard>
    <SectionCard title="Store data" description="Download or restore a local backup.">
      <div className="option-group"><Button variant="outline" onClick={backup}><Download/> {T('Download backup')}</Button>
      <label className="file-control">{restoring ? <LoadingIndicator variant="dots"/> : <Upload size={16}/>} {restoring ? 'Restoring…' : 'Restore backup'}
        <input type="file" accept=".json,application/json" disabled={restoring} onChange={e => { void restore(e.target.files?.[0]); e.target.value = '' }}/></label></div>
      {restoring && <div className="loading-progress" role="status"><span className="sr-only">Restoring backup</span><i/></div>}
      <div className="settings-note"><Database size={16}/> Data is stored on this device.</div>
    </SectionCard>
    <DangerZone onDelete={deleteStore}/>
  </div>
}
export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(!auth)
  const [signIn, setSignIn] = useState(false)
  const [page, setPage] = useState<Page>('dashboard')
  const [lang, setLanguage] = useState<Lang>(getLang)
  const [theme, setTheme] = useState<Theme>(() => read(THEME, 'system'))
  const [dark, setDark] = useState(false)
  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (fb) => {
      if (!fb) { setUser(null); setReady(true); return }
      // Only allow app access after local OTP verification.
      if (readVerified(fb.uid)) { setUser(toAppUser(fb, true)); setReady(true); return }
      // Pending OTP flow: keep user on auth screen.
      setUser(null); setReady(true)
    })
  }, [])
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const value = theme === 'dark' || (theme === 'system' && media.matches)
      document.documentElement.dataset.theme = value ? 'dark' : 'light'
      document.documentElement.style.colorScheme = value ? 'dark' : 'light'
      setDark(value)
    }
    apply(); media.addEventListener('change', apply)
    try { write(THEME, theme) } catch { /* storage unavailable */ }
    return () => media.removeEventListener('change', apply)
  }, [theme])
  const login = (u: User) => { setUser(u); setPage('dashboard') }
  const logout = () => {
    if (auth) void signOut(auth).catch(() => {})
    setSignIn(true); setUser(null); setPage('dashboard')
  }
  if (!ready) return <LoadingScreen label={T('Loading…')}/>
  if (!user) return <Auth onAuth={login} signIn={signIn}/>
  return <WorkspaceShell page={page} go={setPage} user={user.name} store={user.store} dark={dark} toggleTheme={() => setTheme(dark ? 'light' : 'dark')}>
    {page === 'dashboard' && <Dashboard store={user.store} go={setPage}/>}
    {page === 'register' && <Pos onCredit={() => setPage('credit')}/>}
    {(page === 'inventory' || page === 'credit' || page === 'reports') && <Management page={page}/>}
    {page === 'settings' && <Settings user={user} theme={theme} setTheme={setTheme} lang={lang} changeLang={l => { setLang(l); setLanguage(l) }} logout={logout} onDeleted={logout} onStoreRename={name => setUser(u => u ? { ...u, store: name } : u)}/>}
  </WorkspaceShell>
}
