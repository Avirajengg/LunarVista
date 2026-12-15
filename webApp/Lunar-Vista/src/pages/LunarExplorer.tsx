import { useMemo, useState, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars, Html } from '@react-three/drei'
import * as THREE from 'three'
import { MapPin } from 'lucide-react'
import { useSel } from '../context/SitesContext'
import SiteControls from '../components/Sitecontrols'
import TerrainView from '../components/TerainView'
import { computeMetrics, timeAt } from '../lib/visibility'

const R = 1.5
// A few real landings for orientation only (grey markers).
const HISTORIC = [
  { name: 'Apollo 11', lat: 0.67, lon: 23.47 },
  { name: 'Chandrayaan-3', lat: -69.37, lon: 32.35 },
  { name: "Chang'e 4", lat: -45.44, lon: 177.59 },
]

function toVec(lat: number, lon: number, r = R + 0.01) {
  const phi = ((90 - lat) * Math.PI) / 180, th = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th))
}
const litColor = (pct: number) => '#' + new THREE.Color().setHSL((0.33 * Math.max(0, pct - 50)) / 50, 0.9, 0.5).getHexString()

/** South polar map: distance from the pole drawn on a square-root scale so close sites separate. */
function PolarMap({ sites, selected, onPick }: { sites: { id: string; name: string; lat: number; lon: number; lit: number }[]; selected: string; onPick: (id: string) => void }) {
  const S = 340, c = S / 2, MAX = 6, rad = (colat: number) => Math.sqrt(colat / MAX) * (c - 20)
  const pos = (lat: number, lon: number) => {
    const r = rad(90 + lat), a = (lon * Math.PI) / 180
    return [c + r * Math.sin(a), c - r * Math.cos(a)]
  }
  return (
    <svg viewBox={`0 0 ${S} ${S}`} style={{ width: '100%', maxWidth: 360 }}>
      {[0.5, 1, 2, 4, 6].map(d => (
        <g key={d}><circle cx={c} cy={c} r={rad(d)} fill="none" stroke="rgba(255,255,255,0.12)" />
          <text x={c + 3} y={c - rad(d) - 2} fontSize="9" fill="#8ba7c7">{(90 - d).toFixed(1)}°S</text></g>))}
      {[0, 90, 180, 270].map(a => { const [x, y] = pos(-84, a); return <text key={a} x={x} y={y} fontSize="9" fill="#4a6080" textAnchor="middle">{a}°E</text> })}
      <circle cx={c} cy={c} r={2} fill="#8ba7c7" />
      {sites.map(s => { const [x, y] = pos(s.lat, s.lon), on = s.id === selected
        return (<g key={s.id} onClick={() => onPick(s.id)} style={{ cursor: 'pointer' }}>
          <circle cx={x} cy={y} r={on ? 8 : 5.5} fill={litColor(s.lit)} stroke={on ? '#fff' : 'none'} strokeWidth={2} />
          <text x={x + 9} y={y + 3} fontSize="10" fill={on ? '#fff' : '#c9d6e8'}>{s.id}</text></g>) })}
    </svg>
  )
}

export default function LunarExplorer() {
  const { ds, a, h, i0, i1, setA } = useSel()
  const stats = useMemo(() => Object.fromEntries(ds.sites.map(s => [s.id, computeMetrics(ds, s, h, i0, i1)])), [ds, h, i0, i1])
  const rows = ds.sites.map(s => ({ id: s.id, name: s.name, lat: s.lat, lon: s.lon, lit: stats[s.id].sunAnyPct }))
  const m = stats[a.id]
  const [mode, setMode] = useState<'moon' | 'terrain'>('moon')
  const [idx, setIdx] = useState(0)
  const cur = Math.min(Math.max(idx, i0), i1 - 1)
  const row = (l: string, v: string) => <div className="mission-stat-row"><span className="mission-stat-label">{l}</span><span className="mission-stat-value">{v}</span></div>

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - var(--header-height) - 48px)', display: 'flex', flexDirection: 'column' }}>
      <SiteControls />
      <div className="lunar-page" style={{ flex: 1, minHeight: 0 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, height: 'calc(100vh - var(--header-height) - 230px)', minHeight: 520 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className={`btn btn-sm ${mode === 'moon' ? '' : 'btn-ghost'}`} onClick={() => setMode('moon')}>Moon and sites</button>
            <button className={`btn btn-sm ${mode === 'terrain' ? '' : 'btn-ghost'}`} onClick={() => setMode('terrain')}>Site terrain (3D)</button>
          </div>
          {mode === 'moon' ? (
            <div className="lunar-canvas-card" style={{ flex: 1, minHeight: 0, position: 'relative' }}>
              <div style={{ position: 'absolute', bottom: 12, left: 12, zIndex: 10, fontSize: 10, color: 'var(--color-text-muted)', maxWidth: 260 }}>
                Marker colour: share of time the Sun is visible (green = more). Grey: past landings, for orientation. Lighting is illustrative.
              </div>
              <Canvas camera={{ position: [0, -3.4, 1.8], fov: 50 }} style={{ background: 'transparent' }}>
                <Suspense fallback={null}>
                  <ambientLight intensity={0.25} />
                  <directionalLight position={[3, -3, 4]} intensity={1.6} color="#fff8e8" />
                  <Stars radius={300} depth={60} count={5000} factor={4} saturation={0} fade />
                  <mesh><sphereGeometry args={[R, 64, 64]} /><meshStandardMaterial color="#a8a496" roughness={0.95} /></mesh>
                  {HISTORIC.map(p => (
                    <mesh key={p.name} position={toVec(p.lat, p.lon).toArray()}><sphereGeometry args={[0.012, 10, 10]} /><meshStandardMaterial color="#7a8394" /></mesh>))}
                  {ds.sites.map(s => {
                    const col = litColor(stats[s.id].sunAnyPct), on = s.id === a.id
                    return (
                      <group key={s.id} position={toVec(s.lat, s.lon).toArray()}>
                        <mesh onClick={e => { e.stopPropagation(); setA(s.id) }}>
                          <sphereGeometry args={[on ? 0.03 : 0.02, 12, 12]} />
                          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={on ? 3 : 1.5} />
                        </mesh>
                        {on && <Html distanceFactor={4}><div style={{ background: 'rgba(6,12,20,0.9)', border: `1px solid ${col}`, borderRadius: 8, padding: '6px 10px', fontSize: 11, whiteSpace: 'nowrap', pointerEvents: 'none' }}>
                          {s.name}: Sun {stats[s.id].sunAnyPct.toFixed(0)}%</div></Html>}
                      </group>)
                  })}
                  <OrbitControls enablePan={false} minDistance={2} maxDistance={8} />
                </Suspense>
              </Canvas>
            </div>
          ) : (
            <div className="card" style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
              <div className="card-header"><div className="card-title">{a.name.toUpperCase()}: TERRAIN AT {timeAt(ds, cur).toISOString().slice(0, 16).replace('T', ' ')} UTC</div></div>
              <TerrainView ds={ds} site={a} h={h} index={cur} />
              <input type="range" min={i0} max={i1 - 1} value={cur} onChange={e => setIdx(+e.target.value)} style={{ width: '100%', marginTop: 10 }} />
              <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>Drag the slider to move through time and watch the light and shadows change.</div>
            </div>
          )}
        </div>

        <div className="lunar-side-panel">
          <div className="card">
            <div className="card-header"><div className="card-title"><MapPin size={14} className="card-title-icon" />SOUTH POLE MAP</div></div>
            <PolarMap sites={rows} selected={a.id} onPick={setA} />
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>Click a site. Distance from the pole is drawn on a square-root scale.</div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">{a.name.toUpperCase()} (SITE {a.id})</div></div>
            {row('Latitude / longitude', `${a.lat.toFixed(3)}° / ${a.lon.toFixed(2)}°E`)}
            {row('Ground elevation', `${a.elevM} m`)}
            {row('Sun visible (centre / any part)', `${m.sunCenterPct.toFixed(1)}% / ${m.sunAnyPct.toFixed(1)}%`)}
            {row('Longest darkness', `${m.longestSunDarkH.toFixed(0)} h`)}
            {row('Earth visible (centre / any part)', `${m.earthCenterPct.toFixed(1)}% / ${m.earthAnyPct.toFixed(1)}%`)}
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 6 }}>Highest interior point of the terrain tile, not a vetted landing site. Terrain seen to about {a.rangeM} m.</div>
          </div>
        </div>
      </div>
    </div>
  )
}