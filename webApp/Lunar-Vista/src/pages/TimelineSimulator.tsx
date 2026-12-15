import { useState, useEffect } from 'react'
import { Play, Pause } from 'lucide-react'
import { useSel } from '../context/SitesContext'
import SiteControls from '../components/Sitecontrols'
import SkyPlot from '../components/Skyplot'
import { stateAt } from '../lib/visibility'


/** Scrub or play through time and watch the Sun and Earth move against the terrain horizon. */
export default function TimelineSimulator() {
  const { ds, a, h, i0, i1 } = useSel()
  const [i, setI] = useState(i0), [playing, setPlaying] = useState(false)
  const cur = Math.min(Math.max(i, i0), i1 - 1)
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setI(p => (p + 1 >= i1 ? i0 : Math.max(p, i0) + 1)), 60)
    return () => clearInterval(id)
  }, [playing, i0, i1])
  const s = stateAt(ds, a, h, cur)
  const row = (l: string, v: string, c?: string) => (
    <div className="mission-stat-row"><span className="mission-stat-label">{l}</span><span className="mission-stat-value" style={{ color: c }}>{v}</span></div>)
  return (
    <div className="animate-fade-in" style={{ overflow: 'auto', maxHeight: 'calc(100vh - var(--header-height) - 48px)' }}>
      <SiteControls />
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header"><div className="card-title">{a.name.toUpperCase()}: {s.time.toISOString().slice(0, 16).replace('T', ' ')} UTC</div>
          <button className="btn btn-ghost btn-sm" onClick={() => setPlaying(!playing)}>{playing ? <Pause size={12} /> : <Play size={12} />} {playing ? 'Pause' : 'Play'}</button></div>
        <SkyPlot ds={ds} site={a} h={h} i0={i0} i1={i1} marker={cur} />
        <input type="range" min={i0} max={i1 - 1} value={cur} onChange={e => setI(+e.target.value)} style={{ width: '100%', marginTop: 10 }} />

      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 16 }}>
        <div className="card"><div className="card-title" style={{ marginBottom: 8 }}>SUN</div>
          {row('Azimuth / elevation', `${s.sun.az.toFixed(1)}\u00b0 / ${s.sun.el.toFixed(2)}\u00b0`)}
          {row('Terrain horizon there', `${s.sun.horizon.toFixed(2)}\u00b0`)}
          {row('Status', s.sun.lit ? 'LIT' : 'DARK', s.sun.lit ? 'var(--color-gold)' : 'var(--color-danger)')}</div>
        <div className="card"><div className="card-title" style={{ marginBottom: 8 }}>EARTH</div>
          {row('Azimuth / elevation', `${s.earth.az.toFixed(1)}\u00b0 / ${s.earth.el.toFixed(2)}\u00b0`)}
          {row('Terrain horizon there', `${s.earth.horizon.toFixed(2)}\u00b0`)}
          {row('Direct link', s.earth.visible ? 'AVAILABLE' : 'BLOCKED', s.earth.visible ? 'var(--color-success)' : 'var(--color-danger)')}</div>
      </div>
    </div>
  )
}