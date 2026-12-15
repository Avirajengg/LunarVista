import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Globe, Radio, GitCompare, Clock
} from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import Starfield from '../ui/Starfield'
import { useEffect } from 'react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Mission Control',   section: 'OPERATIONS' },
  { to: '/lunar',     icon: Globe,           label: 'Lunar Explorer',     section: 'OPERATIONS' },
  { to: '/comms',     icon: Radio,           label: 'Earth Comms',        section: 'SYSTEMS', badge: true },
  { to: '/compare',   icon: GitCompare,      label: 'Mission Compare',    section: 'ANALYSIS' },
  { to: '/timeline',  icon: Clock,           label: 'Timeline Simulator', section: 'ANALYSIS' },
]

const sections = ['OPERATIONS', 'SYSTEMS', 'ANALYSIS']

const pageMeta: Record<string, { title: string; breadcrumb: string }> = {
  '/dashboard': { title: 'MISSION CONTROL',    breadcrumb: 'Dashboard / Overview' },
  '/lunar':     { title: 'LUNAR EXPLORER',     breadcrumb: 'Dashboard / Lunar Surface' },
  '/comms':     { title: 'EARTH COMMS',        breadcrumb: 'Dashboard / Communications' },
  '/compare':   { title: 'MISSION COMPARE',    breadcrumb: 'Dashboard / Analysis' },
  '/timeline':  { title: 'TIMELINE SIMULATOR', breadcrumb: 'Dashboard / Mission Timeline' },
}

export default function AppLayout() {
  const { alerts, missionElapsed, incrementElapsed } = useAppStore()
  const location = useLocation()
  const meta = pageMeta[location.pathname] ?? { title: 'LUNAR VISTA', breadcrumb: 'Dashboard' }

  useEffect(() => {
    const id = setInterval(incrementElapsed, 1000)
    return () => clearInterval(id)
  }, [incrementElapsed])

  const days    = Math.floor(missionElapsed / 86400)
  const hours   = Math.floor((missionElapsed % 86400) / 3600)
  const minutes = Math.floor((missionElapsed % 3600) / 60)
  const seconds = missionElapsed % 60

  const formatMET = () =>
    `MET ${String(days).padStart(3,'0')}:${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`

  return (
    <div className="app-layout">
      <Starfield />

      {/* Sidebar */}
      <aside className="sidebar">
        <NavLink to="/dashboard" className="sidebar-logo">
          <div className="sidebar-logo-icon">🌙</div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-title">LUNAR VISTA</span>
            <span className="sidebar-logo-subtitle">Mission Ops Platform</span>
          </div>
        </NavLink>

        <nav className="sidebar-nav">
          {sections.map(section => {
            const items = navItems.filter(i => i.section === section)
            return (
              <div key={section}>
                <div className="nav-section-label">{section}</div>
                {items.map(({ to, icon: Icon, label, badge }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon className="nav-link-icon" size={16} />
                    {label}
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-status">
            <div className="status-dot" />
            <span>ALL SYSTEMS NOMINAL</span>
          </div>
          <div style={{ marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--color-primary)', letterSpacing: '0.08em' }}>
            {formatMET()}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="header">
          <div className="header-left">
            <div className="header-title">{meta.title}</div>
            <div className="header-breadcrumb">{meta.breadcrumb}</div>
          </div>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
