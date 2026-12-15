import { create } from 'zustand'

interface AppState {
  alerts: number
  missionStatus: 'nominal' | 'warning' | 'critical'
  missionElapsed: number  // seconds
  setAlerts: (n: number) => void
  setMissionStatus: (s: 'nominal' | 'warning' | 'critical') => void
  incrementElapsed: () => void
}

export const useAppStore = create<AppState>((set) => ({
  alerts: 3,
  missionStatus: 'nominal',
  missionElapsed: 1_468_800, // ~17 days in seconds
  setAlerts: (alerts) => set({ alerts }),
  setMissionStatus: (missionStatus) => set({ missionStatus }),
  incrementElapsed: () => set((s) => ({ missionElapsed: s.missionElapsed + 1 })),
}))
