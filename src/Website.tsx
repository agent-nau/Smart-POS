import {
  ArrowDown, ArrowRight, ArrowUp, BarChart3, Boxes, Check, Download,
  Monitor, ShoppingBasket, Smartphone, UsersRound,
} from 'lucide-react'
import ProductPreview from './ProductPreview'
import SiteInformation, { getInformationPage, informationPages, informationUrl } from './SiteInformation'
import WebsiteNotFound from './WebsiteNotFound'
import { websiteDownloads } from './website-downloads'
import './website.css'

const features = [
  { icon: ShoppingBasket, title: 'Fast checkout', text: 'Keep orders, payments and receipts together at the counter.' },
  { icon: Boxes, title: 'Inventory tracking', text: 'Manage products and stock from one organized workspace.' },
  { icon: BarChart3, title: 'Clear reports', text: 'Review sales and payment breakdowns at a glance.' },
  { icon: UsersRound, title: 'Customer credit', text: 'Track customer balances and record repayments.' },
] as const

function scrollToSection(section: 'features' | 'downloads' | 'top') {
  if (window.location.hash) {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
  }
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  if (section === 'top') {
    window.scrollTo({ top: 0, behavior })
    return
  }
  document.getElementById(section)?.scrollIntoView({ behavior, block: 'start' })
}

export default function Website() {
  const informationPage = getInformationPage()
  const platforms = [
    { name: 'Windows', format: 'EXE · x64 · v2.0.0', icon: Monitor, url: websiteDownloads.windows },
    { name: 'Android', format: 'APK · ARM64 · v2.0.0', icon: Smartphone, url: websiteDownloads.android },
  ]
  return <div className="smart-site">
    <header className="site-header">
      <div className="site-container site-nav">
        <button type="button" className="site-brand" onClick={() => informationPage ? window.location.assign('/') : scrollToSection('top')}><img src="/smart-pos-icon.svg" alt="" width="38" height="38"/> <span>Smart POS</span></button>
        <nav aria-label="Main navigation">
          {informationPage ? <a href="/">Home</a> : <>
            <button type="button" onClick={() => scrollToSection('features')}>Features</button>
            <button type="button" onClick={() => scrollToSection('downloads')}>Downloads</button>
          </>}
        </nav>
        <a className="site-nav-action" href="/?app=1">Open POS <ArrowRight size={16}/></a>
      </div>
    </header>
    {informationPage === 'notFound' ? <WebsiteNotFound/> :
      informationPage ? <SiteInformation page={informationPage}/> : <main>
      <section className="site-container site-hero">
        <div className="site-hero-copy">
          <div className="site-eyebrow"><span/> Point of sale for your store</div>
          <h1>Everything at the counter, <em>in one place.</em></h1>
          <p>Smart POS brings checkout, inventory, customer credit and sales reports into one simple workspace.</p>
          <div className="site-hero-actions">
            <button type="button" className="site-primary" onClick={() => scrollToSection('downloads')}><Download size={19}/> Get Smart POS</button>
            <a className="site-secondary" href="/?app=1">Open web POS <ArrowRight size={17}/></a>
          </div>
          <div className="site-hero-notes">
            <div className="site-hero-note"><Check size={16}/> Built for everyday store operations</div>
            <div className="site-hero-note"><Check size={16}/> Offline and supports Windows and Android</div>
          </div>
        </div>
        <ProductPreview/>
      </section>
      <section id="features" className="site-section site-features">
        <div className="site-container">
          <div className="site-section-heading"><div><div className="site-eyebrow">Features</div><h2>Tools for the whole store</h2></div>
            <p>Keep the essentials close, from the first sale to the end-of-day report.</p></div>
          <div className="site-feature-grid">{features.map(({ icon: Icon, title, text }) =>
            <article className="site-feature-card" key={title}><span className="site-feature-icon"><Icon size={23}/></span>
              <h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>
      <section id="downloads" className="site-container site-section">
        <div className="site-section-heading"><div><div className="site-eyebrow">Downloads</div><h2>Choose your device</h2></div>
          <p>Download Smart POS for Windows x64 or an Android device with an ARM64 processor.</p></div>
        <div className="site-download-grid">{platforms.map(({ name, format, icon: Icon, url }) =>
          <article className="site-download-card" key={name}>
            <span className="site-feature-icon"><Icon size={24}/></span>
            <div><h3>{name}</h3><p>{format}</p></div>
            {url ? <a className="site-download-link" href={url} download><ArrowDown size={17}/> Download</a>
              : <span className="site-coming">Coming soon</span>}
          </article>)}</div>
      </section>
    </main>}
    <footer className="site-footer"><div className="site-container">
      <span className="site-footer-copyright">© {new Date().getFullYear()} Smart POS</span>
      <nav aria-label="Information" className="site-footer-links">
        {(['privacy', 'terms'] as const).map(page => <a key={page}
          href={informationUrl(page)} aria-current={informationPage === page ? 'page' : undefined}>
          {informationPages[page].title}
        </a>)}
      </nav>
      <button type="button" className="site-footer-top" onClick={() => scrollToSection('top')}>
        Back to top <ArrowUp size={15} aria-hidden="true"/>
      </button>
    </div></footer>
  </div>
}
