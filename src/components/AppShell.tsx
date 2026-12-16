import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, AlertTriangle, BarChart3, Bell, Boxes, ChevronDown, Cpu, Factory, FileSpreadsheet,
  Gauge, LayoutDashboard, LogOut, Menu, Moon, Search, Settings2, ShieldCheck, Sun, Users, Wrench, X, Package, Languages, Command, ArrowRight, CornerDownLeft
} from 'lucide-react'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { useTheme } from '../lib/theme'
import { useStore } from '../lib/store'
import { FACTORIES, MACHINES } from '../lib/data'
import { relTime } from '../lib/format'
import { Pill, ToastHost } from './ui'
import { Logo } from './Logo'
import type { Perm } from '../types'

interface NavItem { to: string; ar: string; en: string; icon: React.ReactNode; perm: Perm; badge?: number }

export default function AppShell() {
  const { tr, lang, setLang } = useI18n()
  const { theme, toggle } = useTheme()
  const { role, session, logout, can } = useAuth()
  const { factoryId, setFactory, alerts } = useStore()
  const [open, setOpen] = useState(false)
  const [palette, setPalette] = useState(false)
  const [notif, setNotif] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()

  const activeFactory = FACTORIES.find(f => f.id === factoryId) || FACTORIES[0]
  const activeAlerts = alerts.filter(a => a.factoryId === factoryId && a.status === 'active')

  const navItems: NavItem[] = [
    { to: '/app', ar: 'لوحة التحكم', en: 'Dashboard', icon: <LayoutDashboard size={17} />, perm: 'view.dashboard' },
    { to: '/app/machines', ar: 'الماكينات', en: 'Machines', icon: <Factory size={17} />, perm: 'view.machines' },
    { to: '/app/production', ar: 'الإنتاج', en: 'Production', icon: <Boxes size={17} />, perm: 'view.production' },
    { to: '/app/maintenance', ar: 'الصيانة', en: 'Maintenance', icon: <Wrench size={17} />, perm: 'view.maintenance' },
    { to: '/app/employees', ar: 'الموظفين والورديات', en: 'People & Shifts', icon: <Users size={17} />, perm: 'view.employees' },
    { to: '/app/iot', ar: 'IoT لحظي', en: 'Live IoT', icon: <Cpu size={17} />, perm: 'view.iot' },
    { to: '/app/alerts', ar: 'التنبيهات', en: 'Alerts', icon: <Bell size={17} />, perm: 'view.alerts', badge: activeAlerts.length },
    { to: '/app/analytics', ar: 'تحليلات OEE', en: 'OEE Analytics', icon: <BarChart3 size={17} />, perm: 'view.analytics' },
    { to: '/app/inventory', ar: 'المخزون', en: 'Inventory', icon: <Package size={17} />, perm: 'view.inventory' },
    { to: '/app/reports', ar: 'التقارير', en: 'Reports', icon: <FileSpreadsheet size={17} />, perm: 'view.reports' },
    { to: '/app/settings', ar: 'الإعدادات', en: 'Settings', icon: <Settings2 size={17} />, perm: 'view.settings' },
  ]

  const items = navItems.filter(i => can(i.perm))

  useEffect(() => { setOpen(false); setNotif(false) }, [loc.pathname])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(p => !p) }
      if (e.key === 'Escape') { setPalette(false); setNotif(false) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      {/* sidebar */}
      <aside className={`${open ? 'flex anim-in' : 'hidden'} lg:flex fixed lg:sticky top-0 z-50 h-screen w-[264px] shrink-0 border-e border-line bg-bg2/95 backdrop-blur-xl flex-col`}
        style={{ insetInlineStart: 0 }}>
        <div className="h-16 flex items-center gap-2.5 px-5 border-b border-line">
          <Logo size={38} subtitle={tr('إدارة المصانع', 'PLANT OPS')} />
          <button className="lg:hidden ms-auto btn btn-icon btn-ghost" onClick={() => setOpen(false)}><X size={17} /></button>
        </div>

        <div className="px-3 py-3">
          <div className="relative">
            <select value={factoryId} onChange={e => setFactory(e.target.value)}
              className="w-full h-10 rounded-xl bg-panel border border-line px-3 pe-8 text-[13.5px] font-semibold appearance-none cursor-pointer">
              {FACTORIES.map(f => <option key={f.id} value={f.id}>{lang === 'ar' ? f.name : f.nameEn}</option>)}
            </select>
            <ChevronDown size={14} className="absolute top-1/2 -translate-y-1/2 text-faint pointer-events-none" style={{ insetInlineEnd: 10 }} />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto scroll-thin px-2 pb-4">
          <div className="eyebrow px-3 py-2">{tr('التشغيل', 'Operations')}</div>
          {items.slice(0, 7).map(i => <NavItemLink key={i.to} item={i} />)}
          <div className="eyebrow px-3 py-2 mt-2">{tr('البيانات', 'Insights')}</div>
          {items.slice(7).map(i => <NavItemLink key={i.to} item={i} />)}
        </nav>

        <div className="p-3 border-t border-line">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <div className="w-9 h-9 rounded-full grid place-items-center text-[13px] font-bold" style={{ background: 'linear-gradient(135deg,var(--brand),var(--brand2))', color: '#140d02' }}>{role?.initials}</div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-semibold truncate">{lang === 'ar' ? role?.ar : role?.en}</div>
              <div className="text-[12px] text-faint truncate">{session?.name || 'demo@factory-iq'}</div>
            </div>
            <button className="btn btn-icon btn-ghost !w-8 !h-8" onClick={() => { logout(); nav('/login') }} title={tr('خروج', 'Sign out')}><LogOut size={15} /></button>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* topbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-line bg-bg/85 backdrop-blur-xl flex items-center gap-2 px-3 sm:px-5">
          <button className="lg:hidden btn btn-icon btn-ghost" onClick={() => setOpen(true)}><Menu size={18} /></button>

          <button onClick={() => setPalette(true)} className="hidden md:flex items-center gap-2 h-10 px-3 rounded-xl border border-line bg-panel text-faint hover:text-muted transition-colors min-w-[240px]">
            <Search size={15} />
            <span className="text-[13.5px]">{tr('ابحث في كل حاجة…', 'Search everything…')}</span>
            <span className="ms-auto flex items-center gap-1"><kbd className="num rounded border border-line px-1 text-[11.5px]">Ctrl</kbd><kbd className="num rounded border border-line px-1 text-[11.5px]">K</kbd></span>
          </button>

          <div className="ms-auto flex items-center gap-1.5">
            <div className="hidden sm:flex items-center gap-1.5 chip !py-1.5">
              <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--ok)' }} />
              <span className="num">{MACHINES.filter(m => m.factoryId === factoryId && m.status === 'running').length}</span>
              <span className="text-faint">{tr('شغال', 'running')}</span>
            </div>

            <button className="btn btn-icon btn-ghost" onClick={toggle} title={tr('الوضع', 'Theme')}>
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button className="btn btn-icon btn-ghost" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} title={tr('اللغة', 'Language')}>
              <span className="text-[13px] font-bold">{lang === 'ar' ? 'EN' : 'ع'}</span>
            </button>
            <button className="btn btn-icon btn-ghost relative" onClick={() => setNotif(v => !v)} title={tr('التنبيهات', 'Alerts')}>
              <Bell size={17} />
              {activeAlerts.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 min-w-[17px] h-[17px] px-1 rounded-full text-[11.5px] font-bold grid place-items-center" style={{ background: 'var(--bad)', color: '#fff' }}>{activeAlerts.length}</span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-5 lg:p-7 max-w-[1560px] w-full mx-auto">
          <Outlet />
        </main>

        <footer className="px-5 py-4 border-t border-line text-[12.5px] text-faint flex flex-wrap items-center justify-between gap-2">
          <span>FACTORY IQ · {tr('نسخة تجريبية ببيانات محاكاة — مفيش باك إند ولا دفع', 'Demo build with simulated data — no backend, no payments')}</span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1"><ShieldCheck size={12} /> {tr('صلاحيات حسب الدور', 'Role-based access')}</span>
            <span className="num">v2.0</span>
          </span>
        </footer>
      </div>

      {notif && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setNotif(false)} />
          <div className="fixed top-[70px] z-50 w-[360px] max-w-[92vw] panel p-0 overflow-hidden anim-scale" style={{ insetInlineEnd: 16 }}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-line">
              <div className="text-[14px] font-bold">{tr('التنبيهات النشطة', 'Active alerts')}</div>
              <Pill tone={activeAlerts.length ? 'high' : 'ok'}>{activeAlerts.length}</Pill>
            </div>
            <div className="max-h-[60vh] overflow-y-auto scroll-thin">
              {activeAlerts.slice(0, 6).map(a => (
                <button key={a.id} onClick={() => { setNotif(false); nav('/app/alerts') }} className="w-full text-start px-4 py-3 border-b border-line/60 hover:bg-panel2 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle size={13} className={a.severity === 'critical' ? 'text-bad' : 'text-warn'} />
                    <span className="text-[13px] font-semibold truncate">{lang === 'ar' ? a.message : a.messageEn}</span>
                  </div>
                  <div className="text-[12px] text-faint">{MACHINES.find(m => m.id === a.machineId)?.code} · {relTime(a.ts, lang)}</div>
                </button>
              ))}
              {activeAlerts.length === 0 && <div className="px-4 py-8 text-center text-[13.5px] text-faint">{tr('مفيش تنبيهات نشطة', 'No active alerts')}</div>}
            </div>
            <Link to="/app/alerts" className="block px-4 py-3 text-[13px] font-semibold text-brand hover:bg-panel2" onClick={() => setNotif(false)}>{tr('كل التنبيهات', 'All alerts')} →</Link>
          </div>
        </>
      )}

      {palette && <CommandPalette onClose={() => setPalette(false)} />}
      <ToastHost />
    </div>
  )

  function NavItemLink({ item }: { item: NavItem }) {
    return (
      <NavLink to={item.to} end={item.to === '/app'}
        className={({ isActive }) => `group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors ${isActive ? 'bg-panel2 text-ink border border-line' : 'text-muted hover:text-ink hover:bg-panel border border-transparent'}`}>
        <span className="text-faint group-hover:text-brand transition-colors">{item.icon}</span>
        <span className="flex-1">{lang === 'ar' ? item.ar : item.en}</span>
        {!!item.badge && <span className="min-w-[18px] h-[18px] px-1 rounded-full grid place-items-center text-[11.5px] font-bold" style={{ background: 'var(--bad)', color: '#fff' }}>{item.badge}</span>}
      </NavLink>
    )
  }
}

function CommandPalette({ onClose }: { onClose: () => void }) {
  const { tr, lang } = useI18n()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => { inputRef.current?.focus() }, [])

  const pages = [
    { to: '/app', ar: 'لوحة التحكم', en: 'Dashboard', icon: <LayoutDashboard size={15} /> },
    { to: '/app/machines', ar: 'الماكينات', en: 'Machines', icon: <Factory size={15} /> },
    { to: '/app/production', ar: 'الإنتاج', en: 'Production', icon: <Boxes size={15} /> },
    { to: '/app/maintenance', ar: 'الصيانة', en: 'Maintenance', icon: <Wrench size={15} /> },
    { to: '/app/employees', ar: 'الموظفين', en: 'People', icon: <Users size={15} /> },
    { to: '/app/iot', ar: 'IoT لحظي', en: 'Live IoT', icon: <Cpu size={15} /> },
    { to: '/app/alerts', ar: 'التنبيهات', en: 'Alerts', icon: <Bell size={15} /> },
    { to: '/app/analytics', ar: 'تحليلات OEE', en: 'OEE Analytics', icon: <BarChart3 size={15} /> },
    { to: '/app/inventory', ar: 'المخزون', en: 'Inventory', icon: <Package size={15} /> },
    { to: '/app/reports', ar: 'التقارير', en: 'Reports', icon: <FileSpreadsheet size={15} /> },
    { to: '/app/settings', ar: 'الإعدادات', en: 'Settings', icon: <Settings2 size={15} /> },
  ]

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    const pg = pages.filter(p => !s || p.ar.includes(s) || p.en.toLowerCase().includes(s))
    const mc = s ? MACHINES.filter(m => (m.code + ' ' + m.name + ' ' + m.nameEn).toLowerCase().includes(s)).slice(0, 6) : MACHINES.slice(0, 4)
    return { pg, mc }
  }, [q])

  const go = (to: string) => { nav(to); onClose() }

  return (
    <div className="fixed inset-0 z-[100] anim-in" style={{ background: 'rgba(4,6,9,.7)', backdropFilter: 'blur(6px)' }} onClick={onClose}>
      <div className="mx-auto mt-[12vh] w-[min(640px,92vw)] panel p-0 overflow-hidden anim-scale" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2.5 px-4 h-14 border-b border-line">
          <Search size={16} className="text-faint" />
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder={tr('ابحث عن صفحة أو ماكينة…', 'Search pages or machines…')}
            className="flex-1 bg-transparent outline-none text-[13.5px] placeholder:text-faint" />
          <kbd className="num rounded border border-line px-1.5 py-0.5 text-[11.5px] text-faint">ESC</kbd>
        </div>
        <div className="max-h-[52vh] overflow-y-auto scroll-thin p-2">
          {results.pg.length > 0 && <div className="eyebrow px-3 py-2">{tr('الصفحات', 'Pages')}</div>}
          {results.pg.map(p => (
            <button key={p.to} onClick={() => go(p.to)} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-panel2 text-[14px] text-start">
              <span className="text-faint">{p.icon}</span>{lang === 'ar' ? p.ar : p.en}
              <CornerDownLeft size={12} className="ms-auto text-faint" />
            </button>
          ))}
          {results.mc.length > 0 && <div className="eyebrow px-3 py-2 mt-1">{tr('الماكينات', 'Machines')}</div>}
          {results.mc.map(m => (
            <button key={m.id} onClick={() => go(`/app/machines/${m.id}`)} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-panel2 text-[14px] text-start">
              <Factory size={15} className="text-faint" />
              <span className="num text-faint">{m.code}</span>
              <span>{lang === 'ar' ? m.name : m.nameEn}</span>
              <span className="ms-auto text-[12px] text-faint">{lang === 'ar' ? m.line : m.line}</span>
            </button>
          ))}
          {results.pg.length === 0 && results.mc.length === 0 && <div className="py-10 text-center text-[13.5px] text-faint">{tr('مفيش نتايج', 'No results')}</div>}
        </div>
        <div className="px-4 py-2.5 border-t border-line text-[12px] text-faint flex items-center gap-3">
          <span className="flex items-center gap-1"><Command size={11} /> K {tr('للفتح', 'to open')}</span>
          <span className="flex items-center gap-1"><ArrowRight size={11} /> {tr('اختار', 'select')}</span>
        </div>
      </div>
    </div>
  )
}
