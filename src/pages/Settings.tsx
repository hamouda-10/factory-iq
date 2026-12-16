import React, { useState } from 'react'
import { Building2, Check, Languages, Moon, Palette, RotateCcw, ShieldCheck, SlidersHorizontal, Sun, User } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useTheme } from '../lib/theme'
import { useStore } from '../lib/store'
import { ROLES, useAuth } from '../lib/auth'
import { FACTORIES } from '../lib/data'
import { PageHead, Panel, Pill, SectionHead, Toggle, Modal, Progress } from '../components/ui'
import type { Perm } from '../types'

const PERM_LABEL: Record<Perm, [string, string]> = {
  'view.dashboard': ['لوحة التحكم', 'Dashboard'], 'view.machines': ['الماكينات', 'Machines'],
  'view.production': ['الإنتاج', 'Production'], 'edit.production': ['تعديل الإنتاج', 'Edit production'],
  'view.maintenance': ['الصيانة', 'Maintenance'], 'edit.maintenance': ['تعديل الصيانة', 'Edit maintenance'],
  'view.employees': ['الموظفين', 'People'], 'edit.employees': ['تعديل الحضور', 'Edit attendance'],
  'view.iot': ['IoT', 'IoT'], 'edit.iot': ['ضبط الحدود', 'Tune thresholds'],
  'view.alerts': ['التنبيهات', 'Alerts'], 'edit.alerts': ['حل التنبيهات', 'Resolve alerts'],
  'view.analytics': ['التحليلات', 'Analytics'], 'view.reports': ['التقارير', 'Reports'],
  'view.inventory': ['المخزون', 'Inventory'], 'edit.inventory': ['تعديل المخزون', 'Edit inventory'],
  'view.settings': ['الإعدادات', 'Settings'], 'view.admin': ['إدارة النظام', 'Admin'],
}

export default function Settings() {
  const { tr, lang, setLang } = useI18n()
  const { theme, toggle } = useTheme()
  const { settings, updateSettings, resetDemo, factoryId, setFactory } = useStore()
  const { role, session, can } = useAuth()
  const [confirm, setConfirm] = useState(false)
  const [name, setName] = useState(session?.name || '')

  return (
    <div>
      <PageHead eyebrow={tr('الإعدادات', 'Settings')} title={tr('إعدادات النظام', 'System settings')} sub={tr('الملف الشخصي، الشكل، حدود التنبيهات وصلاحيات الأدوار.', 'Profile, appearance, alert thresholds and role permissions.')} />

      <div className="grid lg:grid-cols-2 gap-3">
        <Panel className="p-5">
          <SectionHead title={tr('الملف الشخصي', 'Profile')} sub={tr('بيانات الجلسة الحالية', 'Current session')} action={<User size={15} className="text-faint" />} />
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full grid place-items-center text-[15px] font-bold" style={{ background: 'linear-gradient(135deg,var(--brand),var(--brand2))', color: '#140d02' }}>{role?.initials}</div>
            <div>
              <div className="text-[14px] font-bold">{lang === 'ar' ? role?.ar : role?.en}</div>
              <div className="text-[13px] text-faint">{session?.name || 'demo@factory-iq'}</div>
            </div>
            <Pill tone="ok" className="ms-auto"><ShieldCheck size={10} /> {tr('نشط', 'Active')}</Pill>
          </div>
          <label className="label">{tr('الاسم المعروض', 'Display name')}</label>
          <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder={tr('اسمك', 'Your name')} />
          <div className="mt-3">
            <label className="label">{tr('المصنع الحالي', 'Current plant')}</label>
            <select className="input" value={factoryId} onChange={e => setFactory(e.target.value)}>
              {FACTORIES.map(f => <option key={f.id} value={f.id}>{lang === 'ar' ? f.name : f.nameEn}</option>)}
            </select>
          </div>
        </Panel>

        <Panel className="p-5">
          <SectionHead title={tr('الشكل واللغة', 'Appearance & language')} sub={tr('بيتحفظ على جهازك', 'Saved on this device')} action={<Palette size={15} className="text-faint" />} />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13.5px]"><Moon size={14} className="text-faint" /> {tr('الوضع الليلي', 'Dark mode')}</div>
              <button className="btn btn-sm" onClick={toggle}>{theme === 'dark' ? <><Sun size={13} /> {tr('نهاري', 'Light')}</> : <><Moon size={13} /> {tr('ليلي', 'Dark')}</>}</button>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13.5px]"><Languages size={14} className="text-faint" /> {tr('اللغة', 'Language')}</div>
              <div className="flex items-center gap-1.5">
                <button className={`btn btn-sm ${lang === 'ar' ? 'btn-primary' : ''}`} onClick={() => setLang('ar')}>العربية</button>
                <button className={`btn btn-sm ${lang === 'en' ? 'btn-primary' : ''}`} onClick={() => setLang('en')}>English</button>
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-line/70">
              <div>
                <div className="text-[13.5px]">{tr('تنبيهات تلقائية من الحساسات', 'Automatic sensor alerts')}</div>
                <div className="text-[12px] text-faint mt-0.5">{tr('لما قراءة تعدّي الحد', 'When a reading crosses a threshold')}</div>
              </div>
              <Toggle on={settings.sound} onChange={v => updateSettings({ sound: v })} />
            </div>
          </div>
        </Panel>

        <Panel className="p-5">
          <SectionHead title={tr('حدود التنبيه', 'Alert thresholds')} sub={tr('بتستخدم في صفحة IoT', 'Used by the live IoT page')} action={<SlidersHorizontal size={15} className="text-faint" />} />
          {[
            { k: 'temp' as const, l: tr('الحرارة', 'Temperature'), unit: '°C', min: 60, max: 100, step: 1 },
            { k: 'vibration' as const, l: tr('الاهتزاز', 'Vibration'), unit: 'mm/s', min: 2, max: 10, step: 0.1 },
            { k: 'pressure' as const, l: tr('الضغط', 'Pressure'), unit: 'bar', min: 3, max: 12, step: 0.1 },
          ].map(t => (
            <div key={t.k} className="mb-4 last:mb-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[13px] text-muted">{t.l}</span>
                <span className="num text-[13px] font-semibold" dir="ltr">{settings.thresholds[t.k]} {t.unit}</span>
              </div>
              <input type="range" min={t.min} max={t.max} step={t.step} value={settings.thresholds[t.k]}
                onChange={e => updateSettings({ thresholds: { ...settings.thresholds, [t.k]: Number(e.target.value) } })}
                className="w-full accent-[var(--brand)] cursor-pointer" />
            </div>
          ))}
        </Panel>

        <Panel className="p-5">
          <SectionHead title={tr('البيانات', 'Data')} sub={tr('كل حاجة محفوظة محليًا على جهازك', 'Everything is stored locally on this device')} action={<Building2 size={15} className="text-faint" />} />
          <div className="rounded-xl border border-line bg-bg2/60 p-3.5 mb-4">
            <div className="text-[13px] font-semibold mb-1">{tr('نسخة تجريبية بالكامل', 'A complete demo build')}</div>
            <p className="text-[13px] text-muted leading-relaxed">
              {tr('مفيش سيرفر ولا قاعدة بيانات ولا دفع. البيانات بتتحفظ في localStorage وبترجع زي ما كانت لما تفتح تاني.', 'No server, database or payments. Data lives in localStorage and comes back exactly as you left it.')}
            </p>
          </div>
          <button className="btn btn-sm" onClick={() => setConfirm(true)}><RotateCcw size={14} /> {tr('استرجع البيانات التجريبية', 'Reset demo data')}</button>
        </Panel>
      </div>

      <Panel className="p-5 mt-3">
        <SectionHead title={tr('صلاحيات الأدوار', 'Role permissions')} sub={tr('ده اللي كل دور يقدر يوصله فعليًا', 'What each role can actually reach')} action={<ShieldCheck size={15} className="text-faint" />} />
        <div className="overflow-x-auto -mx-1">
          <table className="tbl">
            <thead>
              <tr>
                <th>{tr('الدور', 'Role')}</th>
                <th>{tr('الصلاحيات', 'Permissions')}</th>
                <th className="hidden sm:table-cell">{tr('التغطية', 'Coverage')}</th>
              </tr>
            </thead>
            <tbody>
              {ROLES.map(r => (
                <tr key={r.key} className={r.key === role?.key ? 'bg-panel2/60' : ''}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full grid place-items-center text-[10.5px] font-bold" style={{ background: 'linear-gradient(135deg,var(--brand),var(--brand2))', color: '#140d02' }}>{r.initials}</span>
                      <span className="text-[13px] font-medium">{lang === 'ar' ? r.ar : r.en}</span>
                      {r.key === role?.key && <Pill tone="ok">{tr('إنت', 'You')}</Pill>}
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {r.perms.slice(0, 6).map(p => <span key={p} className="chip !py-0.5 !text-[11.5px]">{tr(PERM_LABEL[p][0], PERM_LABEL[p][1])}</span>)}
                      {r.perms.length > 6 && <span className="chip !py-0.5 !text-[11.5px]">+{r.perms.length - 6}</span>}
                    </div>
                  </td>
                  <td className="hidden sm:table-cell">
                    <div className="flex items-center gap-2 min-w-[110px]">
                      <Progress value={(r.perms.length / 18) * 100} tone={r.perms.length === 18 ? 'ok' : 'brand'} height={4} />
                      <span className="num text-[12.5px] text-faint">{r.perms.length}/18</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={confirm} onClose={() => setConfirm(false)} title={tr('استرجاع البيانات التجريبية؟', 'Reset demo data?')}>
        <p className="text-[13.5px] text-muted leading-relaxed">{tr('كل التعديلات اللي عملتها (أوامر، تنبيهات، حضور، مخزون) هتتشال وترجع البيانات الأصلية.', 'All your changes (orders, alerts, attendance, stock) are removed and the original demo data returns.')}</p>
        <div className="flex justify-end gap-2 mt-5">
          <button className="btn btn-sm" onClick={() => setConfirm(false)}>{tr('إلغاء', 'Cancel')}</button>
          <button className="btn btn-primary btn-sm" onClick={() => { resetDemo(); setConfirm(false) }}><Check size={14} /> {tr('أكد', 'Confirm')}</button>
        </div>
      </Modal>
    </div>
  )
}
