import { useSel } from '../context/SitesContext'
import { timeAt } from '../lib/visibility'

const box = { background: 'var(--color-bg-panel)', color: 'var(--color-text-primary)',
  border: '1px solid var(--color-border)', borderRadius: 8, padding: '6px 8px', font: 'inherit' } as const
const lab = { display: 'flex', flexDirection: 'column', gap: 3, fontSize: 10,
  color: 'var(--color-text-muted)', letterSpacing: '0.08em' } as const

export default function SiteControls({ compare = false }: { compare?: boolean }) {
  const { ds, a, b, h, i0, i1, setA, setB, setH, setRange } = useSel()
  const iso = (i: number) => timeAt(ds, i).toISOString().slice(0, 10)
  const lo = iso(0), hi = iso(ds.n - 1)
  return (
    <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'end', marginBottom: 16 }}>
      <label style={lab}>SITE<select style={box} value={a.id} onChange={e => setA(e.target.value)}>
        {ds.sites.map(s => <option key={s.id} value={s.id}>{s.name} (Site {s.id})</option>)}</select></label>
      {compare && <label style={lab}>COMPARE WITH<select style={box} value={b?.id ?? 'none'} onChange={e => setB(e.target.value)}>
        <option value="none">None</option>
        {ds.sites.map(s => <option key={s.id} value={s.id}>{s.name} (Site {s.id})</option>)}</select></label>}
      <label style={lab}>OBSERVER HEIGHT<select style={box} value={h} onChange={e => setH(+e.target.value)}>
        {ds.heights.map(x => <option key={x} value={x}>{x} m</option>)}</select></label>
      <label style={lab}>FROM<input style={box} type="date" min={lo} max={hi} value={iso(i0)} onChange={e => setRange(e.target.value, iso(i1 - 1))} /></label>
      <label style={lab}>TO<input style={box} type="date" min={lo} max={hi} value={iso(i1 - 1)} onChange={e => setRange(iso(i0), e.target.value)} /></label>
    </div>
  )
}