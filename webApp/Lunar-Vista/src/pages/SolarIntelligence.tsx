import { useState, useEffect } from 'react'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis
} from 'recharts'
import { Sun, Zap, Wind, AlertTriangle, TrendingUp, Radio } from 'lucide-react'

// ── Mock data generators ─────────────────────────────────
const genSolarWind = () =>
  Array.from({ length: 48 }, (_, i) => ({
    t: `${String(i).padStart(2,'0')}h`,
    speed:    Math.round(380 + Math.sin(i * 0.4) * 120 + Math.random() * 40),
    density:  parseFloat((5 + Math.sin(i * 0.6) * 3 + Math.random() * 2).toFixed(1)),
    pressure: parseFloat((2 + Math.sin(i * 0.3) * 1.5 + Math.random()).toFixed(2)),
  }))

const genFlareActivity = () =>
  Array.from({ length: 30 }, (_, i) => ({
    day: `D-${30 - i}`,
    xFlares:  Math.floor(Math.random() * 3),
    mFlares:  Math.floor(Math.random() * 8),
    cFlares:  Math.floor(Math.random() * 15),
  }))

const genRadiation = () =>
  Array.from({ length: 24 }, (_, i) => ({
    t: `${String(i).padStart(2,'0')}:00`,
    dose:    parseFloat((0.1 + Math.sin(i * 0.5) * 0.08 + Math.random() * 0.05).toFixed(3)),
    threshold: 0.25,
  }))

const flareEvents = [
  { id: 1, class: 'X2.3', time: '2026-11-14 08:42 UTC', peak: '09:15 UTC', duration: '33 min', impact: 'HIGH',   color: 'var(--color-danger)' },
  { id: 2, class: 'M7.1', time: '2026-11-13 22:11 UTC', peak: '22:38 UTC', duration: '27 min', impact: 'MEDIUM', color: 'var(--color-warning)' },
  { id: 3, class: 'C5.4', time: '2026-11-13 14:50 UTC', peak: '15:03 UTC', duration: '13 min', impact: 'LOW',    color: 'var(--color-success)' },
  { id: 4, class: 'B7.3', time: '2026-11-13 09:23 UTC', peak: '09:29 UTC', duration: '6 min',  impact: 'NONE',   color: 'var(--color-text-muted)' },
]

const solarStats = [
  { label: 'SOLAR WIND SPEED', value: '487', unit: 'km/s', color: 'var(--color-primary)', icon: Wind },
  { label: 'PROTON FLUX',      value: '1.4e4', unit: 'p/cm²s', color: 'var(--color-gold)',    icon: Zap },
  { label: 'KP INDEX',         value: '4.7',   unit: '/9',   color: 'var(--color-warning)', icon: TrendingUp },
  { label: 'RADIATION DOSE',   value: '0.18',  unit: 'mGy/h', color: 'var(--color-success)', icon: Radio },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--color-bg-panel)', border: '1px solid var(--color-border-active)',
      borderRadius: 8, padding: '8px 12px', fontSize: 11,
    }}>
      <div style={{ color: 'var(--color-text-muted)', marginBottom: 4 }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} style={{ color: p.color, fontFamily: 'var(--font-mono)' }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  )
}

// ── Solar Disk SVG ────────────────────────────────────────
function SolarDisk() {
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setFrame(f => f + 1), 80)
    return () => clearInterval(id)
  }, [])

  const flares = Array.from({ length: 8 }, (_, i) => {
    const angle  = (i / 8) * Math.PI * 2 + frame * 0.012
    const length = 18 + Math.sin(frame * 0.07 + i * 1.3) * 10
    const x1 = 90 + Math.cos(angle) * 56
    const y1 = 90 + Math.sin(angle) * 56
    const x2 = 90 + Math.cos(angle) * (56 + length)
    const y2 = 90 + Math.sin(angle) * (56 + length)
    return { x1, y1, x2, y2, angle }
  })

  return (
    <svg width="180" height="180" viewBox="0 0 180 180">
      <defs>
        <radialGradient id="sunCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#fff7c0" />
          <stop offset="30%"  stopColor="#ffd700" />
          <stop offset="70%"  stopColor="#ff8c00" />
          <stop offset="100%" stopColor="#ff4500" />
        </radialGradient>
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#ff8c00" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ff4500" stopOpacity="0" />
        </radialGradient>
        <filter id="blur">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {/* Outer glow */}
      <circle cx="90" cy="90" r="80" fill="url(#sunGlow)" filter="url(#blur)" />
      {/* Corona rays */}
      {flares.map((f, i) => (
        <line key={i} x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2}
          stroke={`rgba(255,${150 + (i * 13) % 100},0,${0.4 + Math.sin(frame*0.05+i)*0.3})`}
          strokeWidth={2 + Math.sin(frame*0.07+i*0.7)} strokeLinecap="round" />
      ))}
      {/* Sun surface */}
      <circle cx="90" cy="90" r="52" fill="url(#sunCore)" />
      {/* Sunspots */}
      {[{cx:76,cy:84,r:5},{cx:98,cy:92,r:7},{cx:84,cy:100,r:4}].map((s,i) => (
        <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.r} ry={s.r*0.6}
          fill="rgba(100,40,0,0.5)" />
      ))}
    </svg>
  )
}

export default function SolarIntelligence() {
  const [solarWind]    = useState(genSolarWind)
  const [flareData]    = useState(genFlareActivity)
  const [radiation]    = useState(genRadiation)

  return (
    <div className="animate-fade-in" style={{ overflow: 'auto', maxHeight: 'calc(100vh - var(--header-height) - 48px)' }}>
      {/* Stats Row */}
      <div className="dashboard-grid" style={{ marginBottom: 20 }}>
        {solarStats.map(({ label, value, unit, color, icon: Icon }) => (
          <div key={label} className="stat-card">
            <div className="stat-card-corner" style={{ background: color }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div className="stat-card-label">{label}</div>
                <div className="stat-card-value" style={{ color }}>
                  {value}<span className="stat-card-unit">{unit}</span>
                </div>
              </div>
              <div style={{
                width: 42, height: 42, borderRadius: 10,
                background: `${color}22`, border: `1px solid ${color}44`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color
              }}>
                <Icon size={18} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="solar-grid" style={{ marginBottom: 20 }}>
        {/* Solar Disk + Status */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Sun size={14} className="card-title-icon" />
              SOLAR ACTIVITY MONITOR
            </div>
            <span className="badge badge-warning">● MODERATE</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <SolarDisk />
            <div style={{ flex: 1 }}>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 10, color: 'var(--color-text-muted)', letterSpacing: '0.1em', marginBottom: 4 }}>SOLAR CYCLE PHASE</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--color-gold)', fontWeight: 700 }}>
                  Cycle 25 — Solar Max
                </div>
              </div>
              {[
                { label: 'Sunspot Number', val: '147', bar: 65 },
                { label: 'F10.7 Index',    val: '182', bar: 72 },
                { label: 'Dst Index',      val: '-38 nT', bar: 42 },
              ].map(({ label, val, bar }) => (
                <div key={label} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 }}>
                    <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-primary)' }}>{val}</span>
                  </div>
                  <div className="progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: `${bar}%`, background: 'linear-gradient(90deg, var(--color-gold), var(--color-accent))' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Flares */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <AlertTriangle size={14} className="card-title-icon" />
              RECENT FLARE EVENTS
            </div>
            <span className="badge badge-danger">X CLASS ACTIVE</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Class</th><th>Date / Time</th><th>Peak</th><th>Duration</th><th>Impact</th>
                </tr>
              </thead>
              <tbody>
                {flareEvents.map(f => (
                  <tr key={f.id}>
                    <td>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: f.color, fontSize: 13 }}>
                        {f.class}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{f.time}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{f.peak}</td>
                    <td>{f.duration}</td>
                    <td>
                      <span className={`badge badge-${
                        f.impact === 'HIGH' ? 'danger' :
                        f.impact === 'MEDIUM' ? 'warning' :
                        f.impact === 'LOW' ? 'success' : ''
                      }`} style={f.impact === 'NONE' ? { background: 'transparent', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' } : {}}>
                        {f.impact}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="solar-grid" style={{ marginBottom: 20 }}>
        {/* Solar Wind Speed */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Wind size={14} className="card-title-icon" />
              SOLAR WIND SPEED (48H)
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={solarWind} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="gWind" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff6b35" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#ff6b35" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="t" tick={{ fontSize: 9, fill: '#4a6080', fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} interval={5} />
              <YAxis tick={{ fontSize: 9, fill: '#4a6080', fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="speed" name="Speed(km/s)" stroke="#ff6b35" strokeWidth={2} fill="url(#gWind)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Flare Activity by Class */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Zap size={14} className="card-title-icon" />
              FLARE ACTIVITY — 30 DAYS
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={flareData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 8, fill: '#4a6080', fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fontSize: 9, fill: '#4a6080', fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="cFlares" name="C-class" stackId="a" fill="#00ff9d" opacity={0.8} />
              <Bar dataKey="mFlares" name="M-class" stackId="a" fill="#ffb800" opacity={0.8} />
              <Bar dataKey="xFlares" name="X-class" stackId="a" fill="#ff3d5a" opacity={0.9} radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Radiation Dose Chart */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title">
            <Radio size={14} className="card-title-icon" />
            RADIATION DOSE RATE — 24H (mGy/h)
          </div>
          <span className="badge badge-success">WITHIN LIMITS</span>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={radiation} margin={{ top: 5, right: 10, bottom: 0, left: -10 }}>
            <defs>
              <linearGradient id="gRad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#7b2fff" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#7b2fff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="t" tick={{ fontSize: 9, fill: '#4a6080', fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} interval={3} />
            <YAxis tick={{ fontSize: 9, fill: '#4a6080', fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="dose"      name="Dose(mGy/h)"  stroke="#7b2fff" strokeWidth={2} fill="url(#gRad)" dot={false} />
            <Line type="monotone" dataKey="threshold" name="Threshold" stroke="#ff3d5a" strokeWidth={1} strokeDasharray="4 4" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
