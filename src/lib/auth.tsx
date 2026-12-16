import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { Perm, RoleKey } from '../types'

export interface RoleDef {
  key: RoleKey; ar: string; en: string; descAr: string; descEn: string; initials: string
  perms: Perm[]
}

const ALL: Perm[] = ['view.dashboard','view.machines','view.production','edit.production','view.maintenance','edit.maintenance','view.employees','edit.employees','view.iot','edit.iot','view.alerts','edit.alerts','view.analytics','view.reports','view.inventory','edit.inventory','view.settings','view.admin']

export const ROLES: RoleDef[] = [
  { key: 'super_admin', ar: 'مدير النظام', en: 'System Admin', descAr: 'صلاحية كاملة على كل المصانع والإعدادات', descEn: 'Full access across plants and settings', initials: 'SA', perms: ALL },
  { key: 'plant_manager', ar: 'مدير المصنع', en: 'Plant Manager', descAr: 'كل وحدات المصنع والتقارير والتحليلات', descEn: 'All plant modules, reports and analytics', initials: 'PM', perms: ALL.filter(p => p !== 'view.admin') },
  { key: 'production_manager', ar: 'مدير الإنتاج', en: 'Production Manager', descAr: 'أوامر الإنتاج والخطوط والورديات', descEn: 'Work orders, lines and shifts', initials: 'PR', perms: ['view.dashboard','view.machines','view.production','edit.production','view.employees','view.iot','view.alerts','view.analytics','view.reports','view.inventory','view.settings'] },
  { key: 'maintenance_engineer', ar: 'مهندس صيانة', en: 'Maintenance Engineer', descAr: 'طلبات الصيانة وأوامر الشغل والماكينات', descEn: 'Maintenance requests, work orders, machines', initials: 'ME', perms: ['view.dashboard','view.machines','view.maintenance','edit.maintenance','view.iot','view.alerts','edit.alerts','view.reports','view.inventory','edit.inventory','view.settings'] },
  { key: 'quality_inspector', ar: 'مراقب جودة', en: 'Quality Inspector', descAr: 'الجودة والتحليلات والتنبيهات', descEn: 'Quality, analytics and alerts', initials: 'QI', perms: ['view.dashboard','view.machines','view.production','view.alerts','edit.alerts','view.analytics','view.reports','view.settings'] },
  { key: 'operator', ar: 'مشغّل', en: 'Operator', descAr: 'تشغيل الماكينات وتحديث حالة الإنتاج', descEn: 'Run machines and update production state', initials: 'OP', perms: ['view.dashboard','view.machines','view.production','edit.production','view.iot','view.alerts','view.settings'] },
]

export interface Session { role: RoleKey; name: string; since: number }

const AuthCtx = createContext<{ session: Session | null; login: (r: RoleKey, name?: string) => void; logout: () => void; can: (p: Perm) => boolean; role: RoleDef | null }>({
  session: null, login: () => {}, logout: () => {}, can: () => false, role: null,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => {
    try { const raw = localStorage.getItem('fiq.session'); return raw ? (JSON.parse(raw) as Session) : null } catch { return null }
  })

  useEffect(() => {
    if (session) localStorage.setItem('fiq.session', JSON.stringify(session))
    else localStorage.removeItem('fiq.session')
  }, [session])

  const role = useMemo(() => ROLES.find(r => r.key === session?.role) || null, [session])
  const can = (p: Perm) => !!role?.perms.includes(p)

  return (
    <AuthCtx.Provider value={{ session, role, can, login: (r, name) => setSession({ role: r, name: name || '', since: Date.now() }), logout: () => setSession(null) }}>
      {children}
    </AuthCtx.Provider>
  )
}
export const useAuth = () => useContext(AuthCtx)
