import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Radio } from 'lucide-react'
import { useSel } from '../context/SitesContext'
import SiteControls from '../components/Sitecontrols'
import { computeMetrics, computeSeries, windows } from '../lib/visibility'

const fmt = (d: Date) => d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC'

/** When is Earth above the horizon at the chosen site (direct-to-Earth contact)? */
export default function EarthComms() {
  const { ds, a, h, i0, i1 } = useSel()
  const m = useMemo(() => computeMetrics(ds, a, h, i0, i1), [ds, a, h, i0, i1])
  const wins = useMemo(() => windows(ds, m.series.earthC, i0), [ds, m, i0])
  const byHeight = useMemo(() => ds.heights.map(x => ({ height: x + ' m', 'Earth visible %': +computeSeries(ds, a, x, i0, i1).earthC.reduce((s, v) => s + v, 0) / (i1 - i0) * 100 })), [ds, a, i0, i1])
  const longest = [...wins].sort((p, q) => q.hours - p.hours).slice(0, 12)
  return (
    <div className="animate-fade-in" style={{ overflow: 'auto', maxHeight: 'calc(100vh - var(--header-height) - 48px)' }}>
      <SiteControls />
      <div className="dashboard-grid" style={{ marginBottom: 16 }}>
        {[['EARTH VISIBLE (CENTRE)', m.earthCenterPct.toFixed(1), '%'], ['EARTH VISIBLE (ANY PART)', m.earthAnyPct.toFixed(1), '%'],
          ['LONGEST WINDOW', m.longestEarthWindowH.toFixed(0), 'h'], ['LONGEST GAP', m.longestEarthGapH.toFixed(0), 'h']].map(([l, v, u]) => (
          <div className="stat-card" key={l}><div className="stat-card-label">{l}</div>
            <div className="stat-card-value" style={{ color: 'var(--color-primary)' }}>{v}<span className="stat-card-unit">{u}</span></div></div>))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(380px,1fr))', gap: 16 }}>
        <div className="card">
          <div className="card-header"><div className="card-title"><Radio size={14} className="card-title-icon" />LONGEST DIRECT-TO-EARTH WINDOWS</div>
            <span className="badge badge-success">{wins.length} windows</span></div>
          <table className="data-table"><thead><tr><th>Start</th><th>End</th><th>Hours</th></tr></thead>
            <tbody>{longest.map((w, k) => <tr key={k}><td style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{fmt(w.start)}</td>
              <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{fmt(w.end)}</td><td>{w.hours}</td></tr>)}</tbody></table>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">EFFECT OF ANTENNA HEIGHT</div></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byHeight}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="height" tick={{ fontSize: 10, fill: '#8ba7c7' }} /><YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#8ba7c7' }} />
              <Tooltip /><Bar dataKey="Earth visible %" fill="#4da3ff" /></BarChart>
          </ResponsiveContainer>
          <p style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Windows are 2-hour samples; a window means the centre of Earth is above the terrain horizon.</p>
        </div>
      </div>
    </div>
  )
}