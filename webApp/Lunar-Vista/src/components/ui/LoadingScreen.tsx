export default function LoadingScreen() {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'var(--color-bg-deep)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 24, zIndex: 9999
    }}>
      <div style={{ fontSize: 48 }}>🌙</div>
      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: 20, fontWeight: 700,
        letterSpacing: '0.2em',
        color: 'var(--color-primary)',
        textShadow: '0 0 20px var(--color-primary-glow)'
      }}>
        LUNAR VISTA
      </div>
      <div className="loading-spinner" style={{ width: 32, height: 32 }} />
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-text-muted)', letterSpacing: '0.15em' }}>
        INITIALIZING MISSION SYSTEMS...
      </div>
    </div>
  )
}
