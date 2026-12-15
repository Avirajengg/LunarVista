import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import AppLayout from './components/layout/AppLayout'
import LoadingScreen from './components/ui/LoadingScreen'
import { SitesProvider } from './context/SitesContext'

const Dashboard         = lazy(() => import('./pages/Dashboard'))
const LunarExplorer     = lazy(() => import('./pages/LunarExplorer'))
const EarthComms        = lazy(() => import('./pages/EarthComms'))
const MissionCompare    = lazy(() => import('./pages/MissionCompare'))
const TimelineSimulator = lazy(() => import('./pages/TimelineSimulator'))

export default function App() {
  return (
    <BrowserRouter>
      <SitesProvider>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/lunar"     element={<LunarExplorer />} />
              <Route path="/comms"     element={<EarthComms />} />
              <Route path="/compare"   element={<MissionCompare />} />
              <Route path="/timeline"  element={<TimelineSimulator />} />
            </Route>
          </Routes>
        </Suspense>
      </SitesProvider>
    </BrowserRouter>
  )
}