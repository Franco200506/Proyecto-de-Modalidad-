'use client'
// Simple client-side navigation: since the sandbox only exposes `/` as an HTML route,
// we use a Zustand store to switch views instead of URL routing.
import { create } from 'zustand'

export type ViewKey =
  | 'login'
  | 'admin-dashboard'
  | 'admin-estudiantes'
  | 'admin-generador-qr'
  | 'admin-buscador-qr'
  | 'admin-reportes'
  | 'admin-usuarios'
  | 'admin-horario'
  | 'guardia-lector'
  | 'guardia-asistencia-rapida'
  | 'estudiante-carnet'
  | 'estudiante-asistencia'

interface NavState {
  view: ViewKey
  params: Record<string, string>
  sidebarCollapsed: boolean
  setView: (view: ViewKey, params?: Record<string, string>) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
}

export const useNav = create<NavState>((set) => ({
  view: 'login',
  params: {},
  sidebarCollapsed: false,
  setView: (view, params = {}) => set({ view, params }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
}))
