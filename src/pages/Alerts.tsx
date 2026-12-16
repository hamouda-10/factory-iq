import React, { useMemo, useState } from 'react'
import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Download, Filter, ShieldCheck } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { MACHINES, lineEn } from '../lib/data'
import { download, relTime, toCsv } from '../lib/format'
import { PageHead, Panel, Pill, Stat, SearchBox, Select, EmptyState } from '../components/ui'
import { useAuth } from '../lib/auth'
import type { AlertStatus } from '../types'

const sevLabel: Record<string, [string, string]> = { critical: ['حرج', 'Critical'], high: ['عالي', 'High'], medium: ['متوسط', 'Medium'], low: ['منخفض', 'Low'] }
const sevTone: Record<string, 'critical' | 'high' | 'medium' | 'low'> = { critical: 'critical', high: 'high', medium: 'medium', low: 'low' }
const stLabel: Record<AlertStatus, [string, string]> = { active: ['نشط', 'Active'], ack: ['تم الاطلاع', 'Acknowledged'], resolved: ['تم الحل', 'Resolved'] }

export default function Alerts() {
  const { tr, lang } = useI18n()
  const { factoryId, alerts, ackAlert, resolveAlert, ackAll, toast } = useStore()
  const { can } = useAuth()
  const edit = can('edit.alerts')

  const [q, setQ] = useState('')
  const [sev, setSev] = useState('all')
  const [status, setStatus] = useState('all')

  const all = alerts.filter(a => a.factoryId === factoryId)
  const rows = useMemo(() => all.filter(a => {
    const m = MACHINES.find(x => x.id === a.machineId)
    const s = q.trim().toLowerCase()
    const hit = !s || `${a.message} ${a.messageEn} ${m?.code} ${m?.name} ${m?.nameEn}`.toLowerCase().includes(s)
    return hit && (sev === 'all' || a.severity === sev) && (status === 'all' || a.status === status)
  }).sort((a, b) => b.ts - a.ts), [all, q, sev, status])

  const counts = {
    active: all.filter(a => a.status === 'active').length,
    critical: all.filter(a => a.severity === 'critical' && a.status === 'active').length,
    ack: all.filter(a => a.status === 'ack').length,
    resolved: all.filter(a => a.status === 'resolved').length,
  }

  const exportCsv = () => download('factory-iq-alerts.csv', toCsv([
    [tr('التنبيه', 'Alert'), tr('الماكينة', 'Machine'), tr('الخط', 'Line'), tr('الخطورة', 'Severity'), tr('الحالة', 'Status'), tr('الوقت', 'Time')],
    ...rows.map(a => {
      const m = MACHINES.find(x => x.id === a.machineId)
      return [lang === 'ar' ? a.message : a.messageEn, m?.code || '', m ? (lang === 'ar' ? m.line : lineEn(m.line)) : '', sevLabel[a.severity][lang === 'ar' ? 0 : 1], stLabel[a.status][lang === 'ar' ? 0 : 1], new Date(a.ts).toISOString()]
    }),
  ]))

  return (
    <div>
      <PageHead
        eyebrow={tr('المراقبة', 'Monitoring')}
        title={tr('مركز التنبيهات', 'Alert center')}
        sub={tr('كل تنبيه من كل ماكينة — اطّلع أو حل، والشارة في كل الصفحات بتتحدّث على طول.', 'Every alert from every machine — acknowledge or resolve, and the badge updates everywhere.')}
        action={
          <>
            <button className="btn btn-sm" onClick={exportCsv}><Download size={14} /> {tr('تصدير', 'Export')}</button>
            <button className="btn btn-primary btn-sm" disabled={!edit || counts.active === 0} onClick={() => { ackAll(); toast(tr('تم الاطلاع على كل التنبيهات النشطة', 'All active alerts acknowledged')) }}><CheckCheck size={14} /> {tr('اطّلع على الكل', 'Ack all')}</button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat label={tr('نشطة', 'Active')} value={String(counts.active)} icon={<Bell size={16} />} tone={counts.active ? 'bad' : 'ok'} />
        <Stat label={tr('حرجة', 'Critical')} value={String(counts.critical)} icon={<AlertTriangle size={16} />} tone="bad" />
        <Stat label={tr('تم الاطلاع', 'Acknowledged')} value={String(counts.ack)} icon={<CheckCircle2 size={16} />} tone="warn" />
        <Stat label={tr('تم الحل', 'Resolved')} value={String(counts.resolved)} icon={<ShieldCheck size={16} />} tone="ok" />
      </div>

      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <SearchBox value={q} onChange={setQ} placeholder={tr('ابحث في التنبيهات…', 'Search alerts…')} />
          <Select value={sev} onChange={setSev} className="w-[150px]" options={[{ value: 'all', label: tr('كل الخطورة', 'Any severity') }, { value: 'critical', label: tr('حرج', 'Critical') }, { value: 'high', label: tr('عالي', 'High') }, { value: 'medium', label: tr('متوسط', 'Medium') }, { value: 'low', label: tr('منخفض', 'Low') }]} />
          <Select value={status} onChange={setStatus} className="w-[150px]" options={[{ value: 'all', label: tr('كل الحالات', 'Any status') }, { value: 'active', label: tr('نشط', 'Active') }, { value: 'ack', label: tr('تم الاطلاع', 'Acknowledged') }, { value: 'resolved', label: tr('تم الحل', 'Resolved') }]} />
          <span className="ms-auto text-[13px] text-faint num">{rows.length} {tr('تنبيه', 'alerts')}</span>
        </div>

        {rows.length === 0 && <EmptyState icon={<Filter size={18} />} title={tr('مفيش تنبيهات مطابقة', 'No matching alerts')} sub={tr('جرّب تغيّر الفلاتر', 'Try different filters')} />}

        <div className="space-y-2">
          {rows.slice(0, 40).map(a => {
            const m = MACHINES.find(x => x.id === a.machineId)
            return (
              <div key={a.id} className={`rounded-xl border px-3.5 py-3 flex flex-wrap items-center gap-3 transition-colors ${a.status === 'active' ? 'border-line bg-bg2/60' : 'border-line/60 bg-transparent opacity-80'}`}>
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: a.severity === 'critical' ? 'var(--bad)' : a.severity === 'high' ? '#fb923c' : a.severity === 'medium' ? 'var(--warn)' : 'var(--cyan)' }} />
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-medium truncate">{lang === 'ar' ? a.message : a.messageEn}</div>
                  <div className="text-[12px] text-faint mt-0.5">
                    <span className="num">{m?.code}</span> · {lang === 'ar' ? m?.name : m?.nameEn} · {relTime(a.ts, lang)}
                  </div>
                </div>
                <Pill tone={sevTone[a.severity]}>{tr(sevLabel[a.severity][0], sevLabel[a.severity][1])}</Pill>
                <Pill tone={a.status === 'active' ? 'high' : a.status === 'ack' ? 'medium' : 'ok'}>{tr(stLabel[a.status][0], stLabel[a.status][1])}</Pill>
                {edit && a.status !== 'resolved' && (
                  <div className="flex items-center gap-1.5">
                    {a.status === 'active' && <button className="btn btn-sm !h-7 !text-[12.5px]" onClick={() => ackAlert(a.id)}>{tr('اطّلع', 'Ack')}</button>}
                    <button className="btn btn-sm !h-7 !text-[12.5px] !text-ok" onClick={() => { resolveAlert(a.id); toast(tr('تم حل التنبيه', 'Alert resolved')) }}>{tr('حل', 'Resolve')}</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Panel>
    </div>
  )
}
