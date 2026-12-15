import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { useSites } from '../hooks/use_sites'
import { indexAt, type Dataset, type Site } from '../lib/visibility'

interface Sel {
  ds: Dataset; a: Site; b: Site | null; h: number; i0: number; i1: number
  setA: (id: string) => void; setB: (id: string) => void; setH: (h: number) => void
  setRange: (from: string, to: string) => void
}
const Ctx = createContext<Sel | null>(null)
export const useSel = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSel must be used inside <SitesProvider>')
  return c
}

function Loaded({ ds, children }: { ds: Dataset; children: ReactNode }) {
  const [aId, setA] = useState(ds.sites[0].id)
  const [bId, setB] = useState(ds.sites[1]?.id ?? 'none')
  const [h, setH] = useState(ds.heights.includes(2) ? 2 : ds.heights[0])
  const [range, setR] = useState<[number, number]>([0, ds.n])
  const value = useMemo<Sel>(() => ({
    ds, h, i0: range[0], i1: range[1],
    a: ds.sites.find(s => s.id === aId) ?? ds.sites[0],
    b: ds.sites.find(s => s.id === bId) ?? null,
    setA, setB, setH,
    setRange: (from, to) => {
      const i0 = indexAt(ds, from), i1 = indexAt(ds, to) + 1
      if (i1 - i0 >= 2) setR([i0, i1])
    },
  }), [ds, aId, bId, h, range])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** Loads public/sites.json and shares the site, height and date selection with every page. */
export function SitesProvider({ children }: { children: ReactNode }) {
  const { data, error } = useSites()
  const msg = (t: string) => <div className="card" style={{ margin: 24, color: 'var(--color-text-muted)' }}>{t}</div>
  if (error) return msg('Could not load sites.json: ' + error + '. Put it in the public/ folder.')
  if (!data || !data.sites.length) return msg('Loading site data...')
  return <Loaded ds={data}>{children}</Loaded>
}