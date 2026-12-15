import { useMemo } from 'react'
import { Sun, Radio, Moon, Clock } from 'lucide-react'
import { useSel } from '../context/SitesContext'
import SiteControls from '../components/Sitecontrols'
import SkyPlot from '../components/Skyplot'
import { computeMetrics } from '../lib/visibility'

/** Overview of the selected site, from real computed data. */
export default function Dashboard() {
  const { ds, a, h, i0, i1 } = useSel()
  const m = useMemo(() => computeMetrics(ds, a, h, i0, i1), [ds, a, h, i0, i1])
  const cards = [
    { l: 'SUN VISIBLE(ANY PART)', v: m.sunAnyPct.toFixed(1), u: '%', c: 'var(--color-gold)', I: Sun },
    { l: 'LONGEST DARKNESS(ANY PART)', v: m.longestSunDarkH.toFixed(0), u: 'h', c: 'var(--color-accent)', I: Moon },
    { l: 'EARTH VISIBLE', v: m.earthCenterPct.toFixed(1), u: '%', c: 'var(--color-primary)', I: Radio },
    { l: 'LONGEST EARTH GAP', v: m.longestEarthGapH.toFixed(0), u: 'h', c: 'var(--color-success)', I: Clock },
  ]
  return (
    <div className="animate-fade-in" style={{ overflow: 'auto', maxHeight: 'calc(100vh - var(--header-height) - 48px)' }}>
      <SiteControls />
      <div className="dashboard-grid" style={{ marginBottom: 16 }}>
        {cards.map(({ l, v, u, c, I }) => (
          <div className="stat-card" key={l}><div className="stat-card-corner" style={{ background: c }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div><div className="stat-card-label">{l}</div><div className="stat-card-value" style={{ color: c }}>{v}<span className="stat-card-unit">{u}</span></div></div>
              <I size={18} style={{ color: c }} /></div></div>))}
      </div>
      <div className="card">
        <div className="card-header"><div className="card-title">{a.name.toUpperCase()}: SUN AND EARTH AGAINST THE TERRAIN HORIZON</div>
          <span className="badge badge-warning">{a.lat.toFixed(2)}°, {a.lon.toFixed(1)}° &middot; {h} m mast</span></div>
        <SkyPlot ds={ds} site={a} h={h} i0={i0} i1={i1} />
        <p style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Orange: Sun. Blue: Earth. Grey: terrain. Anything above the grey is visible. Terrain reaches about {a.rangeM} m from the site (tile limit), so results can be optimistic.</p>
      </div>
    </div>
  )
}