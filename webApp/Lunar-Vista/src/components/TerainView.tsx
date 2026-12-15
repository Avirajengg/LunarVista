import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { stateAt, type Dataset, type Site } from '../lib/visibility'
import { skyPos, sceneDir } from '../lib/TerainMath'

interface Terrain {
  n_rows: number; n_cols: number; cell_x: number; cell_y: number; left: number; top: number
  site_x: number; site_y: number; site_z: number; zmin: number; scale: number; data: string
}

function buildGeometry(t: Terrain, exag: number) {
  const bin = atob(t.data), bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const q = new Int16Array(bytes.buffer), R = t.n_rows, C = t.n_cols
  const pos = new Float32Array(R * C * 3)
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
    const k = (i * C + j) * 3, x = t.left + (j + 0.5) * t.cell_x, y = t.top - (i + 0.5) * t.cell_y
    pos[k] = x - t.site_x; pos[k + 1] = (q[i * C + j] / t.scale + t.zmin - t.site_z) * exag; pos[k + 2] = t.site_y - y
  }
  const idx: number[] = []
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) {
    const a = i * C + j, b = a + 1, c = a + C, d = c + 1
    idx.push(a, c, b, b, c, d)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  return g
}

function Rig({ view, target, eye }: { view: 'orbit' | 'site'; target: THREE.Vector3; eye: THREE.Vector3 }) {
  const { camera } = useThree(), ctl = useRef<any>(null)
  useEffect(() => {
    if (view === 'site') { camera.position.copy(eye); ctl.current?.target.copy(target) }
    else { camera.position.set(0, 5500, 12500); ctl.current?.target.set(0, 0, 0) }
    ctl.current?.update()
  }, [view, camera, target, eye])
  return <OrbitControls ref={ctl} makeDefault />
}

/** Real terrain around a site, lit from the Sun's true direction at sample `index`. */
export default function TerrainView({ ds, site, h, index }: { ds: Dataset; site: Site; h: number; index: number }) {
  const [terrain, setTerrain] = useState<Terrain | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [exag, setExag] = useState(1)
  const [view, setView] = useState<'orbit' | 'site'>('orbit')
  useEffect(() => {
    let live = true; setTerrain(null); setErr(null)
    fetch(`${import.meta.env.BASE_URL}terrain/site${site.id}.json`)
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() as Promise<Terrain> })
      .then(t => live && setTerrain(t)).catch(e => live && setErr(String(e)))
    return () => { live = false }
  }, [site.id])
  const geo = useMemo(() => (terrain ? buildGeometry(terrain, exag) : null), [terrain, exag])
  const s = stateAt(ds, site, h, index)
  const sun = skyPos(s.sun.az, s.sun.el, site.lon, 30000), earth = skyPos(s.earth.az, s.earth.el, site.lon, 9000)
  const [dx, dz] = sceneDir(s.sun.az, site.lon)
  const eye = useMemo(() => new THREE.Vector3(0, h, 0), [h])
  const target = useMemo(() => new THREE.Vector3(dx * 1000, h, dz * 1000), [dx, dz, h])

  if (err) return <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>No terrain file for this site ({err}). Run export_terrain.py and copy data/terrain to public/terrain/.</div>
  if (!geo) return <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Loading terrain...</div>
  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => setView(view === 'orbit' ? 'site' : 'orbit')}>{view === 'orbit' ? 'View from the site' : 'Overview'}</button>
        <select className="btn btn-ghost btn-sm" value={exag} onChange={e => setExag(+e.target.value)}>
          {[1, 2, 3].map(x => <option key={x} value={x}>Vertical scale x{x}</option>)}</select>
        <span style={{ fontSize: 11, color: s.sun.lit ? 'var(--color-gold)' : 'var(--color-danger)' }}>Sun {s.sun.lit ? 'above' : 'below'} the terrain horizon</span>
      </div>
      <div style={{ height: 420, borderRadius: 8, overflow: 'hidden', background: '#05080f' }}>
        <Canvas shadows camera={{ position: [0, 5500, 12500], fov: 50, near: 1, far: 200000 }}>
          <ambientLight intensity={0.12} />
          <directionalLight position={sun} intensity={s.sun.lit ? 2.4 : 0.05} color="#fff4dc" castShadow
            shadow-mapSize={[4096, 4096]} shadow-bias={-0.0003} shadow-normalBias={3}
            shadow-camera-left={-9500} shadow-camera-right={9500} shadow-camera-top={9500} shadow-camera-bottom={-9500}
            shadow-camera-near={100} shadow-camera-far={80000} />
          <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial color="#9d998c" roughness={1} /></mesh>
          <mesh position={[0, h * exag + 30, 0]}><sphereGeometry args={[35, 12, 12]} /><meshBasicMaterial color="#ff5577" /></mesh>
          <mesh position={sun.map(v => v * 0.3) as [number, number, number]}><sphereGeometry args={[220, 16, 16]} /><meshBasicMaterial color="#ffb02e" /></mesh>
          <mesh position={earth}><sphereGeometry args={[260, 16, 16]} /><meshBasicMaterial color="#4da3ff" /></mesh>
          <Stars radius={60000} depth={20000} count={3000} factor={4000} fade />
          <Rig view={view} target={target} eye={eye} />
        </Canvas>
      </div>
      <p style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
        Real LOLA terrain, 50 m cells, 16 km wide. Light comes from the Sun&apos;s computed direction at the selected time; orange = Sun, blue = Earth, red dot = the site.
        Sun and Earth markers are drawn at fixed distances, so only their direction is to scale.</p>
    </div>
  )
}