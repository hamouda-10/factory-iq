import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { Alert, Employee, MaintRequest, OrderStatus, Part, ReportRecord, SensorState, Severity, Settings, WorkOrder } from '../types'
import { MACHINES, seedAlerts, seedEmployees, seedOrders, seedParts, seedReports, seedRequests } from './data'
import { round } from './rng'

export interface Toast { id: number; msg: string; kind: 'ok' | 'warn' | 'bad' | 'info' }

interface DB {
  factoryId: string
  orders: WorkOrder[]
  requests: MaintRequest[]
  alerts: Alert[]
  employees: Employee[]
  parts: Part[]
  reports: ReportRecord[]
  settings: Settings
}

const KEY = 'fiq.db.v3'

const defaults = (): DB => ({
  factoryId: 'f1',
  orders: seedOrders,
  requests: seedRequests,
  alerts: seedAlerts,
  employees: seedEmployees,
  parts: seedParts,
  reports: seedReports,
  settings: { thresholds: { temp: 82, vibration: 6.2, pressure: 7.4 }, companyName: 'FACTORY IQ', compact: false, sound: false },
})

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaults()
    const parsed = JSON.parse(raw) as DB
    const d = defaults()
    return { ...d, ...parsed, settings: { ...d.settings, ...(parsed.settings || {}), thresholds: { ...d.settings.thresholds, ...(parsed.settings?.thresholds || {}) } } }
  } catch { return defaults() }
}

interface Ctx extends DB {
  setFactory: (id: string) => void
  setOrderStatus: (id: string, s: OrderStatus) => void
  addOrder: (o: WorkOrder) => void
  ackAlert: (id: string) => void
  resolveAlert: (id: string) => void
  ackAll: () => void
  addRequest: (r: MaintRequest) => void
  setRequestStatus: (id: string, s: MaintRequest['status']) => void
  toggleAttendance: (id: string) => void
  adjustPart: (id: string, delta: number) => void
  addReport: (r: ReportRecord) => void
  updateSettings: (patch: Partial<Settings>) => void
  resetDemo: () => void
  sensors: Record<string, SensorState>
  stream: boolean
  setStream: (v: boolean) => void
  toasts: Toast[]
  toast: (msg: string, kind?: Toast['kind']) => void
  dismissToast: (id: number) => void
  live: number
}

const StoreCtx = createContext<Ctx>(null as unknown as Ctx)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DB>(load)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [sensors, setSensors] = useState<Record<string, SensorState>>(() => {
    const map: Record<string, SensorState> = {}
    MACHINES.forEach(m => { map[m.id] = { temp: m.temp, vibration: m.vibration, pressure: round(4 + (m.power % 5), 1), power: m.power, rpm: 900 + (m.hours % 700), ts: Date.now() } })
    return map
  })
  const [stream, setStream] = useState(true)
  const [live, setLive] = useState(0)
  const lastAlert = useRef(0)

  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(KEY, JSON.stringify(db)), 250)
    return () => clearTimeout(t)
  }, [db])

  const toast = useCallback((msg: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t.slice(-3), { id, msg, kind }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200)
  }, [])

  useEffect(() => {
    if (!stream) return
    const iv = setInterval(() => {
      setSensors(prev => {
        const next: Record<string, SensorState> = { ...prev }
        MACHINES.forEach(m => {
          const p = prev[m.id]
          if (!p) return
          const drift = (base: number, amp: number, lo: number, hi: number) => round(Math.max(lo, Math.min(hi, base + (Math.random() - .5) * amp)), 1)
          next[m.id] = {
            temp: drift(p.temp, 1.6, 38, 104),
            vibration: drift(p.vibration, .5, .3, 11),
            pressure: drift(p.pressure, .3, 1, 12),
            power: drift(p.power, 2.4, 4, 52),
            rpm: Math.round(drift(p.rpm, 60, 400, 2200)),
            ts: Date.now(),
          }
        })
        return next
      })
      setLive(v => v + 1)
    }, 2000)
    return () => clearInterval(iv)
  }, [stream])

  // threshold breach -> alert
  useEffect(() => {
    if (!stream || !db.settings.sound) return
    const now = Date.now()
    if (now - lastAlert.current < 12000) return
    const fMachines = MACHINES.filter(m => m.factoryId === db.factoryId)
    const breach = fMachines.find(m => {
      const s = sensors[m.id]
      return s && (s.temp > db.settings.thresholds.temp + 8 || s.vibration > db.settings.thresholds.vibration + 2)
    })
    if (!breach) return
    const s = sensors[breach.id]
    lastAlert.current = now
    setDb(d => ({
      ...d,
      alerts: [{
        id: `al-live-${now}`, machineId: breach.id, factoryId: breach.factoryId,
        kind: (s.temp > db.settings.thresholds.temp + 8 ? 'temp' : 'vibration') as Alert['kind'],
        severity: 'high' as Severity, status: 'active',
        message: s.temp > db.settings.thresholds.temp + 8 ? `حرارة ${breach.name} تجاوزت الحد (${s.temp}°م)` : `اهتزاز ${breach.name} أعلى من الحد (${s.vibration})`,
        messageEn: s.temp > db.settings.thresholds.temp + 8 ? `${breach.nameEn} temperature above limit (${s.temp}°C)` : `${breach.nameEn} vibration above limit (${s.vibration})`,
        ts: now,
      } as Alert, ...d.alerts].slice(0, 120),
    }))
  }, [live, stream, db.factoryId, db.settings])

  const value = useMemo<Ctx>(() => ({
    ...db,
    sensors, stream, setStream, toasts, toast, live,
    dismissToast: id => setToasts(t => t.filter(x => x.id !== id)),
    setFactory: id => setDb(d => ({ ...d, factoryId: id })),
    setOrderStatus: (id, s) => setDb(d => ({ ...d, orders: d.orders.map(o => o.id === id ? { ...o, status: s, done: s === 'done' ? o.qty : o.done } : o) })),
    addOrder: o => setDb(d => ({ ...d, orders: [o, ...d.orders] })),
    ackAlert: id => setDb(d => ({ ...d, alerts: d.alerts.map(a => a.id === id ? { ...a, status: 'ack' } : a) })),
    resolveAlert: id => setDb(d => ({ ...d, alerts: d.alerts.map(a => a.id === id ? { ...a, status: 'resolved' } : a) })),
    ackAll: () => setDb(d => ({ ...d, alerts: d.alerts.map(a => a.status === 'active' && a.factoryId === d.factoryId ? { ...a, status: 'ack' } : a) })),
    addRequest: r => setDb(d => ({ ...d, requests: [r, ...d.requests] })),
    setRequestStatus: (id, s) => setDb(d => ({ ...d, requests: d.requests.map(r => r.id === id ? { ...r, status: s } : r) })),
    toggleAttendance: id => setDb(d => ({ ...d, employees: d.employees.map(e => e.id === id ? { ...e, present: !e.present } : e) })),
    adjustPart: (id, delta) => setDb(d => ({ ...d, parts: d.parts.map(p => p.id === id ? { ...p, qty: Math.max(0, p.qty + delta) } : p) })),
    addReport: r => setDb(d => ({ ...d, reports: [r, ...d.reports] })),
    updateSettings: patch => setDb(d => ({ ...d, settings: { ...d.settings, ...patch, thresholds: { ...d.settings.thresholds, ...(patch.thresholds || {}) } } })),
    resetDemo: () => { localStorage.removeItem(KEY); setDb(defaults()); toast('تم استرجاع البيانات التجريبية', 'info') },
  }), [db, sensors, stream, toasts, toast, live])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export const useStore = () => useContext(StoreCtx)
