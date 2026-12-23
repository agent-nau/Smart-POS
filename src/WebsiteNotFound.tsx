import { ArrowLeft, MapPinOff } from 'lucide-react'

export default function WebsiteNotFound() {
  return <main className="site-info site-not-found">
    <span className="site-feature-icon" aria-hidden="true"><MapPinOff size={24}/></span>
    <div className="site-not-found-code">404</div>
    <h1>Page not found</h1>
    <p>The page you’re looking for doesn’t exist or may have moved.</p>
    <a className="site-primary" href="/"><ArrowLeft size={17}/> Back to home</a>
  </main>
}
