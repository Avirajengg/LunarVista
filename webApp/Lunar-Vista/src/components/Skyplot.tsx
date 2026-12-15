import { useEffect, useRef } from 'react'
import { stateAt, type Dataset, type Site } from '../lib/visibility'

const YMIN = -8, YMAX = 10

/** Terrain horizon with Sun and Earth tracks. Pass `marker` (a sample index) to highlight one instant. */
export default function SkyPlot({ ds, site, h, i0, i1, marker, height = 300 }:
  { ds: Dataset; site: Site; h: number; i0: number; i1: number; marker?: number; height?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current; if (!c) return
    const x = c.getContext('2d')!, W = c.width, H = c.height, hz = site.hz[String(h)]
    const X = (a: number) => (a / 360) * W, Y = (e: number) => ((YMAX - e) / (YMAX - YMIN)) * H
    x.clearRect(0, 0, W, H); x.font = '12px monospace'; x.lineWidth = 1
    x.strokeStyle = 'rgba(255,255,255,0.08)'; x.fillStyle = '#8ba7c7'
    ;['N', 'E', 'S', 'W', 'N'].forEach((t, k) => { x.beginPath(); x.moveTo(X(k * 90), 0); x.lineTo(X(k * 90), H); x.stroke(); x.fillText(t, Math.min(X(k * 90) + 4, W - 14), H - 6) })
    for (let e = -6; e <= 8; e += 2) { x.beginPath(); x.moveTo(0, Y(e)); x.lineTo(W, Y(e)); x.stroke(); x.fillText(e + '\u00b0', 4, Y(e) - 3) }
    x.fillStyle = '#566074'; x.beginPath(); x.moveTo(0, H)
    for (let a = 0; a <= 360; a++) x.lineTo(X(a), Y(hz[a % 360]))
    x.lineTo(W, H); x.fill()
    x.fillStyle = '#4da3ff'; for (let i = i0; i < i1; i++) x.fillRect(X(site.earthAz[i]), Y(site.earthEl[i]), 2, 2)
    x.fillStyle = '#ffa133'; for (let i = i0; i < i1; i++) x.fillRect(X(site.sunAz[i]), Y(site.sunEl[i]), 2, 2)
    if (marker !== undefined) {
      const s = stateAt(ds, site, h, marker)
      for (const [b, col] of [[s.sun, '#ffd700'], [s.earth, '#00d4ff']] as const) {
        x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); x.arc(X(b.az), Y(b.el), 8, 0, 7); x.stroke()
      }
    }
  }, [ds, site, h, i0, i1, marker])
  return <canvas ref={ref} width={900} height={height} style={{ width: '100%', height: 'auto', borderRadius: 8, background: 'rgba(6,12,20,0.6)' }} />
}