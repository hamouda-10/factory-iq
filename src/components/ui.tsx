import React, { useEffect, useState } from 'react'
import { X, CheckCircle2, AlertTriangle, Info, XCircle, ChevronDown, Search } from 'lucide-react'
import { useStore } from '../lib/store'
import { useI18n } from '../lib/i18n'

export function Panel({ className = '', children, hover = false }: { className?: string; children: React.ReactNode; hover?: boolean }) {
  return <div className={`panel ${hover ? 'panel-hover' : ''} ${className}`}>{children}</div>
}

export function SectionHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        <h2 className="text-[17px] font-bold tracking-tight">{title}</h2>
        {sub && <p className="text-[13.5px] text-muted mt-1">{sub}</p>}
      </div>
      {action}
    </div>
  )
}

export function PageHead({ eyebrow, title, sub, action }: { eyebrow?: string; title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6 anim-up">
      <div>
        {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
        <h1 className="text-[26px] sm:text-[30px] font-bold tracking-tight leading-tight">{title}</h1>
        {sub && <p className="text-[14px] text-muted mt-1.5 max-w-2xl">{sub}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  )
}

const toneMap: Record<string, string> = {
  ok: 'text-ok', warn: 'text-warn', bad: 'text-bad', brand: 'text-brand', cyan: 'text-cyan', muted: 'text-muted',
}

export function Stat({ label, value, unit, delta, icon, tone = 'brand', spark }: { label: string; value: string; unit?: string; delta?: number; icon?: React.ReactNode; tone?: keyof typeof toneMap; spark?: React.ReactNode }) {
  return (
    <Panel hover className="p-4 sm:p-5 relative overflow-hidden min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[13px] text-muted font-medium truncate">{label}</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className={`num text-[26px] sm:text-[28px] font-bold leading-none ${toneMap[tone]}`}>{value}</span>
            {unit && <span className="text-[13px] text-faint font-medium">{unit}</span>}
          </div>
        </div>
        {icon && <div className="w-9 h-9 rounded-xl grid place-items-center bg-panel2 border border-line text-brand shrink-0">{icon}</div>}
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        {typeof delta === 'number' ? (
          <span className={`chip !py-0.5 ${delta >= 0 ? '!text-ok' : '!text-bad'}`}>
            <span className="num">{delta >= 0 ? '+' : ''}{delta.toFixed(1)}%</span>
          </span>
        ) : <span />}
        {spark}
      </div>
    </Panel>
  )
}

export function Progress({ value, tone = 'brand', height = 6 }: { value: number; tone?: string; height?: number }) {
  const color = tone === 'ok' ? 'var(--ok)' : tone === 'warn' ? 'var(--warn)' : tone === 'bad' ? 'var(--bad)' : tone === 'cyan' ? 'var(--cyan)' : 'var(--brand)'
  return (
    <div className="w-full rounded-full bg-panel2 overflow-hidden" style={{ height }}>
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 60%, #fff))` }} />
    </div>
  )
}

const sevStyle: Record<string, string> = {
  critical: 'bg-bad/15 text-bad border-bad/30',
  high: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  medium: 'bg-warn/15 text-warn border-warn/30',
  low: 'bg-cyan/10 text-cyan border-cyan/25',
  ok: 'bg-ok/12 text-ok border-ok/30',
  neutral: 'bg-panel2 text-muted border-line',
}

export function Pill({ tone = 'neutral', children, className = '' }: { tone?: keyof typeof sevStyle; children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold ${sevStyle[tone]} ${className}`}>{children}</span>
}

export function Dot({ color = 'var(--ok)', pulse = false }: { color?: string; pulse?: boolean }) {
  return <span className={`inline-block w-1.5 h-1.5 rounded-full ${pulse ? 'pulse-dot' : ''}`} style={{ background: color }} />
}

export function Modal({ open, onClose, title, children, width = 'max-w-lg' }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; width?: string }) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', h)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', h); document.body.style.overflow = '' }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-4 anim-in" style={{ background: 'rgba(4,6,9,.72)', backdropFilter: 'blur(6px)' }} onClick={onClose}>
      <div className={`panel w-full ${width} p-5 anim-scale max-h-[88vh] overflow-auto`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[16px] font-bold">{title}</h3>
          <button className="btn btn-icon btn-ghost" onClick={onClose} aria-label="close"><X size={17} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, sub, action }: { icon?: React.ReactNode; title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="py-14 text-center">
      <div className="mx-auto w-12 h-12 rounded-2xl bg-panel2 border border-line grid place-items-center text-faint mb-3">{icon || <Info size={18} />}</div>
      <div className="text-[14px] font-semibold">{title}</div>
      {sub && <div className="text-[13.5px] text-muted mt-1">{sub}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ToastHost() {
  const { toasts, dismissToast } = useStore()
  const icons = { ok: <CheckCircle2 size={16} />, warn: <AlertTriangle size={16} />, bad: <XCircle size={16} />, info: <Info size={16} /> }
  const colors = { ok: 'text-ok', warn: 'text-warn', bad: 'text-bad', info: 'text-cyan' }
  return (
    <div className="fixed bottom-4 inset-inline-end-0 z-[120] flex flex-col gap-2 px-4 pointer-events-none" style={{ insetInlineEnd: 0 }}>
      {toasts.map(t => (
        <div key={t.id} className="panel px-4 py-3 flex items-center gap-2.5 pointer-events-auto anim-up shadow-lift max-w-sm">
          <span className={colors[t.kind]}>{icons[t.kind]}</span>
          <span className="text-[14px] font-medium">{t.msg}</span>
          <button className="ms-auto text-faint hover:text-ink" onClick={() => dismissToast(t.id)}><X size={14} /></button>
        </div>
      ))}
    </div>
  )
}

export function Segmented<T extends string>({ options, value, onChange, size = 'md' }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; size?: 'sm' | 'md' }) {
  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-bg2 p-1">
      {options.map(o => (
        <button key={o.value} onClick={() => onChange(o.value)}
          className={`rounded-lg font-semibold transition-colors ${size === 'sm' ? 'px-2.5 py-1 text-[13px]' : 'px-3 py-1.5 text-[13.5px]'} ${value === o.value ? 'bg-panel2 text-ink shadow-sm' : 'text-muted hover:text-ink'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative flex-1 min-w-[180px]">
      <Search size={15} className="absolute top-1/2 -translate-y-1/2 text-faint" style={{ insetInlineStart: 12 }} />
      <input className="input ps-9" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}

export function Select({ value, onChange, options, className = '' }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <select className="input pe-8 appearance-none cursor-pointer" value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={14} className="absolute top-1/2 -translate-y-1/2 text-faint pointer-events-none" style={{ insetInlineEnd: 10 }} />
    </div>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button onClick={() => onChange(!on)} className="inline-flex items-center gap-2.5 text-[14px] font-medium text-muted" aria-pressed={on}>
      <span className={`relative w-9 h-5 rounded-full transition-colors ${on ? 'bg-brand' : 'bg-panel2 border border-line'}`}>
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${on ? 'start-[18px]' : 'start-0.5'}`} style={{ insetInlineStart: on ? 18 : 2 }} />
      </span>
      {label}
    </button>
  )
}

export function useMounted() {
  const [m, setM] = useState(false)
  useEffect(() => { setM(true) }, [])
  return m
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="num rounded-md border border-line bg-panel2 px-1.5 py-0.5 text-[12px] text-muted">{children}</kbd>
}

export function Copyable({ text }: { text: string }) {
  const { tr } = useI18n()
  const [done, setDone] = useState(false)
  return (
    <button className="text-[13px] text-faint hover:text-brand transition-colors" onClick={() => { navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500) }}>
      {done ? tr('تم النسخ', 'Copied') : text}
    </button>
  )
}
