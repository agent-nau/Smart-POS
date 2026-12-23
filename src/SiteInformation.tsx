import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react'
import { siteInformation } from './site-information'

export const informationPages = {
  privacy: { title: 'Privacy policy', icon: ShieldCheck, description: 'How information is used in Smart POS.' },
  terms: { title: 'Terms of service', icon: FileText, description: 'The terms for using Smart POS.' },
} as const

export type InformationPage = keyof typeof informationPages

export function getInformationPage(): InformationPage | 'notFound' | null {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/privacy') return 'privacy'
  if (path === '/terms') return 'terms'
  if (path !== '/' && path !== '/index.html') return 'notFound'

  const page = new URLSearchParams(window.location.search).get('page')
  if (page === null) return null
  return page === 'privacy' || page === 'terms' ? page : 'notFound'
}

export function informationUrl(page: InformationPage) {
  return `/${page}`
}

function ContactDetails() {
  return siteInformation.privacyEmail
    ? <a href={`mailto:${siteInformation.privacyEmail}`}>{siteInformation.privacyEmail}</a>
    : <span>Contact details have not been published yet.</span>
}

export default function SiteInformation({ page }: { page: InformationPage }) {
  const { title, icon: Icon, description } = informationPages[page]
  const incomplete = !siteInformation.operatorName || !siteInformation.privacyEmail ||
    !siteInformation.effectiveDate || !siteInformation.retentionDetails

  return <main className="site-info">
    <a className="site-info-back" href="/"><ArrowLeft size={16}/> Back to Smart POS</a>
    <div className="site-info-heading">
      <span className="site-feature-icon"><Icon size={24}/></span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    {incomplete && <aside className="site-info-notice">
      Draft for review. The operator must complete the contact, effective date and retention details before publication.
    </aside>}
    {siteInformation.effectiveDate &&
      <p className="site-info-date">Effective date: {siteInformation.effectiveDate}</p>}
    <div className="site-info-content">
      {page === 'privacy' && <>
        <section><h2>Who this policy covers</h2>
          <p>{siteInformation.operatorName || 'The Smart POS operator'} provides this notice for the Smart POS website and app. A store using Smart POS may be responsible for the customer and transaction information it enters. Contact that store about its own records.</p></section>
        <section><h2>Information handled</h2>
          <p>Store operators may enter product details, sales, payment methods and customer credit records. Account information may include an email address and store name when an account feature is used. Website hosting providers may receive technical information such as IP addresses and request logs.</p>
          <p>Avoid entering payment card numbers or other sensitive information into free-text fields.</p></section>
        <section><h2>Why information is used</h2>
          <p>Information is used to provide the POS features you choose, maintain store records and respond to requests. Where applicable, processing may be necessary to provide the service, meet legal obligations or pursue legitimate operational interests. Consent is used where required.</p></section>
        <section><h2>Storage and sharing</h2>
          <p>Some POS records may be stored on the device. Online features may involve service providers that process account or hosting information on the operator’s behalf. A store should review its device settings and any enabled online services to understand where its records are kept.</p>
          <p>{siteInformation.retentionDetails || 'Retention periods must be confirmed by the operator before this policy is published.'}</p></section>
        <section><h2>Your choices and rights</h2>
          <p>Depending on applicable law, you may request access, correction, deletion or portability of personal information, or object to certain processing. Requests may be subject to verification and legal retention requirements. In the Philippines, you may also contact the <a href="https://privacy.gov.ph/" target="_blank" rel="noreferrer">National Privacy Commission</a>.</p>
          <p>For privacy requests, contact <ContactDetails/></p></section>
      </>}
      {page === 'terms' && <>
        <section><h2>Using Smart POS</h2>
          <p>Smart POS is a tool for managing store operations. By using it, you agree to use it lawfully and to ensure you have permission to enter and manage store and customer information.</p></section>
        <section><h2>Your store records</h2>
          <p>You are responsible for the accuracy of your entries, managing access to your devices and keeping appropriate backups. Review sales and reports before relying on them for accounting or tax purposes.</p></section>
        <section><h2>Software and availability</h2>
          <p>Smart POS may change as features and releases evolve. Availability can depend on your device and the online services you choose to use. Use only releases from sources you trust.</p></section>
        <section><h2>Acceptable use</h2>
          <p>Do not use Smart POS to violate the law, misuse another person’s information or interfere with other users’ access to the service.</p></section>
        <section><h2>Limitations</h2>
          <p>To the extent permitted by law, the software is provided as available. Nothing in these terms limits rights or remedies that cannot legally be excluded.</p></section>
        <section><h2>Questions and updates</h2>
          <p>These terms may be updated as the product changes. For questions about these terms, contact <ContactDetails/></p></section>
      </>}
    </div>
  </main>
}
