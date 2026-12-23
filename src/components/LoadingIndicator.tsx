import smartPosIcon from '/smart-pos-icon.svg?url'

export function LoadingIndicator({ variant = 'spinner' }: { variant?: 'spinner' | 'dots' }) {
  return variant === 'spinner'
    ? <span className="loading-spinner" aria-hidden="true"/>
    : <span className="loading-dots" aria-hidden="true"><i/><i/><i/></span>
}

export function LoadingScreen({ label }: { label: string }) {
  return <div className="loading-screen" role="status" aria-live="polite" aria-busy="true">
    <div className="loading-screen-content">
      <div className="loading-emblem" aria-hidden="true">
        <span className="loading-orbit"/>
        <img src={smartPosIcon} alt="" width="64" height="64"/>
      </div>
      <strong>Smart POS</strong>
      <span className="loading-screen-label">{label}</span>
      <span className="loading-screen-track" aria-hidden="true"><i/></span>
    </div>
  </div>
}
