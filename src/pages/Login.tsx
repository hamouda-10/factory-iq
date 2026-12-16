import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Factory, Moon, ShieldCheck, Sun, Zap } from 'lucide-react'
import { ROLES, useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { useTheme } from '../lib/theme'
import { FACTORIES, MACHINES } from '../lib/data'
import type { RoleKey } from '../types'
import { Logo } from '../components/Logo'

export default function Login() {
  const { tr, lang, setLang } = useI18n()
  const { theme, toggle } = useTheme()
  const { login } = useAuth()
  const nav = useNavigate()
  const [role, setRole] = useState<RoleKey>('plant_manager')
  const [name, setName] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    login(role, name.trim() || undefined)
    nav('/app')
  }

  const avg = (MACHINES.reduce((a, m) => a + m.oee, 0) / MACHINES.length).toFixed(1)

  return (
    <div className="min-h-screen bg-bg text-ink grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* brand side */}
      <div className="relative hidden lg:flex flex-col justify-between p-10 overflow-hidden border-e border-line" style={{ background: 'linear-gradient(160deg, color-mix(in srgb, var(--brand) 14%, var(--bg2)), var(--bg) 55%)' }}>
        <div className="absolute inset-0 grid-bg opacity-60 pointer-events-none" />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5 w-fit">
            <Logo size={44} />
          </Link>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-[34px] font-bold leading-[1.3] mb-4">
            {tr('ادخل وشوف مصنعك بيشتغل', 'Sign in and watch the plant run')}
          </h1>
          <p className="text-[14px] text-muted leading-relaxed">
            {tr('اختار دور من الستة، وشوف القوائم والأزرار بتتغيّر حسب صلاحياتك. الدخول تجريبي بالكامل ومفيش أي بيانات حقيقية.', 'Pick one of six roles and watch menus and actions change with your permissions. The sign-in is a demo — no real accounts, no real data.')}
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { v: `${avg}%`, l: tr('متوسط OEE', 'Avg OEE') },
              { v: `${MACHINES.length}`, l: tr('ماكينة', 'Machines') },
              { v: `${FACTORIES.length}`, l: tr('مصانع', 'Plants') },
            ].map(s => (
              <div key={s.l} className="panel-flat p-3">
                <div className="num text-[20px] font-bold text-brand">{s.v}</div>
                <div className="text-[12px] text-faint mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-4 text-[12.5px] text-faint">
          <span className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-ok" /> {tr('صلاحيات حسب الدور', 'Role-based access')}</span>
          <span className="flex items-center gap-1.5"><Zap size={13} className="text-ok" /> {tr('بيانات محاكاة', 'Simulated data')}</span>
        </div>
      </div>

      {/* form side */}
      <div className="flex flex-col">
        <div className="h-16 flex items-center justify-between px-4 sm:px-8 border-b border-line lg:border-0">
          <Link to="/" className="lg:hidden flex items-center gap-2">
            <Logo size={34} subtitle="" />
          </Link>
          <div className="ms-auto flex items-center gap-1.5">
            <button className="btn btn-icon btn-ghost" onClick={toggle}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <button className="btn btn-icon btn-ghost" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}><span className="text-[13px] font-bold">{lang === 'ar' ? 'EN' : 'ع'}</span></button>
          </div>
        </div>

        <div className="flex-1 grid place-items-center px-4 sm:px-8 py-8">
          <form onSubmit={submit} className="w-full max-w-[560px] anim-up">
            <div className="eyebrow mb-2">{tr('الدخول التجريبي', 'Demo access')}</div>
            <h2 className="text-[24px] font-bold mb-1.5">{tr('اختار دورك', 'Choose your role')}</h2>
            <p className="text-[13.5px] text-muted mb-6">{tr('كل دور بيفتح شاشات وأزرار مختلفة — القوائم بتتفلتر لوحدها.', 'Each role unlocks different screens and actions — the menu filters itself.')}</p>

            <div className="grid sm:grid-cols-2 gap-2 mb-5">
              {ROLES.map(r => {
                const active = role === r.key
                return (
                  <button type="button" key={r.key} onClick={() => setRole(r.key)}
                    className={`text-start rounded-2xl border p-3.5 transition-all ${active ? 'border-brand bg-panel2 shadow-[0_0_0_3px_var(--glow)]' : 'border-line bg-panel hover:border-[color-mix(in_srgb,var(--brand)_40%,var(--line))]'}`}>
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <span className={`w-7 h-7 rounded-full grid place-items-center text-[11.5px] font-bold ${active ? '' : 'opacity-80'}`} style={{ background: 'linear-gradient(135deg,var(--brand),var(--brand2))', color: '#140d02' }}>{r.initials}</span>
                      <span className="text-[14px] font-bold">{lang === 'ar' ? r.ar : r.en}</span>
                      {active && <CheckCircle2 size={14} className="ms-auto text-brand" />}
                    </div>
                    <div className="text-[12.5px] text-faint leading-relaxed">{lang === 'ar' ? r.descAr : r.descEn}</div>
                  </button>
                )
              })}
            </div>

            <label className="label">{tr('اسمك (اختياري)', 'Your name (optional)')}</label>
            <input className="input mb-5" value={name} onChange={e => setName(e.target.value)} placeholder={tr('مثال: م. عبد الرحمن', 'e.g. Eng. Abdelrahman')} />

            <button type="submit" className="btn btn-primary w-full h-12 text-[14px]">
              {tr('دخول للوحة التحكم', 'Enter the dashboard')} <ArrowLeft size={17} className="rtl:rotate-180" />
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-[12.5px] text-faint">
              <ShieldCheck size={12} /> {tr('مفيش إيميل ولا باسورد ولا كارت — الدخول محلي بالكامل', 'No email, password or card — sign-in is fully local')}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
