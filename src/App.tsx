import React from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AppShell from './components/AppShell'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Machines from './pages/Machines'
import MachineDetail from './pages/MachineDetail'
import Production from './pages/Production'
import Maintenance from './pages/Maintenance'
import Employees from './pages/Employees'
import Iot from './pages/Iot'
import Alerts from './pages/Alerts'
import Analytics from './pages/Analytics'
import Reports from './pages/Reports'
import Inventory from './pages/Inventory'
import Settings from './pages/Settings'
import { useAuth } from './lib/auth'
import type { Perm } from './types'

function Guard({ perm, children }: { perm: Perm; children: React.ReactNode }) {
  const { session, can } = useAuth()
  const loc = useLocation()
  if (!session) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  if (!can(perm)) return <Navigate to="/app" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/app" element={<Guard perm="view.dashboard"><AppShell /></Guard>}>
        <Route index element={<Dashboard />} />
        <Route path="machines" element={<Guard perm="view.machines"><Machines /></Guard>} />
        <Route path="machines/:id" element={<Guard perm="view.machines"><MachineDetail /></Guard>} />
        <Route path="production" element={<Guard perm="view.production"><Production /></Guard>} />
        <Route path="maintenance" element={<Guard perm="view.maintenance"><Maintenance /></Guard>} />
        <Route path="employees" element={<Guard perm="view.employees"><Employees /></Guard>} />
        <Route path="iot" element={<Guard perm="view.iot"><Iot /></Guard>} />
        <Route path="alerts" element={<Guard perm="view.alerts"><Alerts /></Guard>} />
        <Route path="analytics" element={<Guard perm="view.analytics"><Analytics /></Guard>} />
        <Route path="inventory" element={<Guard perm="view.inventory"><Inventory /></Guard>} />
        <Route path="reports" element={<Guard perm="view.reports"><Reports /></Guard>} />
        <Route path="settings" element={<Guard perm="view.settings"><Settings /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
