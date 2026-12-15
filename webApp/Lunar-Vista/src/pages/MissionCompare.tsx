import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { GitCompare } from 'lucide-react'
import { useSel } from '../context/SitesContext'
import SiteControls from '../components/Sitecontrols'
import SkyPlot from '../components/Skyplot'
import { computeMetrics } from '../lib/visibility'

const COLORS = ['#00d4ff', '#ffd700']
const f = (v: number, u: string, d = 1) => v.toFixed(d) + u

/** Compare two landing sites on power (Sun) and direct-to-Earth communication. */
export default function MissionCompare() {
  const { ds, a, b, h, i0, i1 } = useSel()
  const picks = useMemo(() => [a, ...(b && b.id !== a.id ? [b] : [])], [a, b])
  const m = useMemo(() => picks.map(s => computeMetrics(ds, s, h, i0, i1)), [ds, picks, h, i0, i1])
  const bars = [
    { name: 'Sun lit %', key: 'sunAnyPct' }, { name: 'Earth visible %', key: 'earthCenterPct' },
  ].map(r => Object.fromEntries([['name', r.name], ...picks.map((s, k) => [s.name, +(m[k] as any)[r.key].toFixed(1)])]))
  const rows: [string, (x: typeof m[0]) => string][] = [
    ['Sun visible, centre', x => f(x.sunCenterPct, '%')], ['Sun visible, any part', x => f(x.sunAnyPct, '%')],
    ['Longest Sun darkness', x => f(x.longestSunDarkH, ' h', 0)], ['Longest continuous sunlight', x => f(x.longestSunLitH / 24, ' d')],
    ['Earth visible, centre', x => f(x.earthCenterPct, '%')], ['Earth visible, any part', x => f(x.earthAnyPct, '%')],
    ['Longest Earth window', x => f(x.longestEarthWindowH, ' h', 0)], ['Longest Earth gap', x => f(x.longestEarthGapH, ' h', 0)],
  ]
  return (
    <div className="animate-fade-in" style={{ overflow: 'auto', maxHeight: 'calc(100vh - var(--header-height) - 48px)' }}>
      <SiteControls compare />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(380px,1fr))', gap: 16, marginBottom: 16 }}>
        {picks.map((s, k) => (
          <div className="card" key={s.id}>
            <div className="card-header"><div className="card-title" style={{ color: COLORS[k] }}>{s.name.toUpperCase()} (SITE {s.id})</div></div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 6 }}>
              lat {s.lat.toFixed(3)}, lon {s.lon.toFixed(2)}, ground {s.elevM} m, terrain seen to about {s.rangeM} m
            </div>
            <SkyPlot ds={ds} site={s} h={h} i0={i0} i1={i1} />
          </div>
        ))}
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header"><div className="card-title"><GitCompare size={14} className="card-title-icon" />POWER AND COMMUNICATION</div></div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={bars} layout="vertical" margin={{ left: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#8ba7c7' }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#8ba7c7' }} width={110} />
            <Tooltip /><Legend />
            {picks.map((s, k) => <Bar key={s.id} dataKey={s.name} fill={COLORS[k]} />)}
          </BarChart>
        </ResponsiveContainer>
        <table className="data-table"><thead><tr><th>Metric</th>{picks.map((s, k) => <th key={s.id} style={{ color: COLORS[k] }}>{s.name}</th>)}</tr></thead>
          <tbody>{rows.map(([label, fn]) => <tr key={label}><td>{label}</td>{m.map((x, k) => <td key={k} style={{ fontFamily: 'var(--font-mono)' }}>{fn(x)}</td>)}</tr>)}</tbody></table>
        <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 8 }}>
          Terrain horizons come from 5 m LOLA tiles, so they only reach as far as each tile; results can be optimistic. Each site is the highest interior point of its tile, not a vetted landing site.
        </p>
      </div>
    </div>
  )
}