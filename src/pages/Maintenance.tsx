import React, { useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Download, Plus, Wrench, Timer, Filter } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { MACHINES } from '../lib/data'
import { download, relTime, toCsv } from '../lib/format'
import { PageHead, Panel, Pill, Stat, Modal, Select, SearchBox, EmptyState, SectionHead } from '../components/ui'
import { useAuth } from '../lib/auth'
import type { MaintRequest, ReqStatus } from '../types'

const sevLabel: Record<string, [string, string]> = { critical: ['حرج', 'Critical'], high: ['عالي', 'High'], medium: ['متوسط', 'Medium'], low: ['منخفض', 'Low'] }
const sevTone: Record<string, 'critical' | 'high' | 'medium' | 'low'> = { critical: 'critical', high: 'high', medium: 'medium', low: 'low' }
const colMeta: Record<ReqStatus, [string, string]> = { open: ['مفتوح', 'Open'], progress: ['جاري التنفيذ', 'In progress'], done: ['خلص', 'Done'] }

export default function Maintenance() {
  const { tr, lang } = useI18n()
  const { factoryId, requests, setRequestStatus, addRequest, toast } = useStore()
  const { can } = useAuth()
  const edit = can('edit.maintenance')

  const [q, setQ] = useState('')
  const [sev, setSev] = useState('all')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ machineId: '', issue: '', severity: 'high', type: 'corrective' })

  const fReqs = requests.filter(r => r.factoryId === factoryId)
  const rows = fReqs.filter(r => {
    const m = MACHINES.find(x => x.id === r.machineId)
    const s = q.trim().toLowerCase()
    const hit = !s || `${r.code} ${r.issue} ${r.issueEn} ${m?.code} ${m?.name} ${m?.nameEn}`.toLowerCase().includes(s)
    return hit && (sev === 'all' || r.severity === sev)
  })

  const doneCount = fReqs.filter(r => r.status === 'done').length
  const mttr = (fReqs.reduce((a, r) => a + (r.status === 'done' ? 4.2 : 0), 0) / Math.max(1, doneCount)).toFixed(1)
  const mtbf = 168

  const move = (r: MaintRequest, dir: 1 | -1) => {
    const order: ReqStatus[] = ['open', 'progress', 'done']
    const next = order[Math.max(0, Math.min(2, order.indexOf(r.status) + dir))]
    setRequestStatus(r.id, next)
    toast(tr(`${r.code} → ${colMeta[next][0]}`, `${r.code} → ${colMeta[next][1]}`))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const m = MACHINES.find(x => x.id === form.machineId) || MACHINES.find(x => x.factoryId === factoryId)!
    addRequest({
      id: `mr-${Date.now()}`, code: `MR-${500 + Math.floor(Math.random() * 400)}`, machineId: m.id, factoryId,
      issue: form.issue || tr('طلب صيانة', 'Maintenance request'), issueEn: form.issue || 'Maintenance request',
      severity: form.severity as MaintRequest['severity'], status: 'open', raisedAt: Date.now(),
      assignee: tr('غير مسند', 'Unassigned'), type: form.type as MaintRequest['type'],
    })
    setOpen(false); setForm({ ...form, issue: '' })
    toast(tr('اتسجل طلب الصيانة', 'Request created'))
  }

  const exportCsv = () => download('factory-iq-maintenance.csv', toCsv([
    [tr('الطلب', 'Request'), tr('الماكينة', 'Machine'), tr('المشكلة', 'Issue'), tr('الأولوية', 'Severity'), tr('الحالة', 'Status'), tr('النوع', 'Type'), tr('المسؤول', 'Assignee'), tr('التاريخ', 'Raised')],
    ...rows.map(r => [r.code, MACHINES.find(m => m.id === r.machineId)?.code || '', lang === 'ar' ? r.issue : r.issueEn, sevLabel[r.severity][lang === 'ar' ? 0 : 1], colMeta[r.status][lang === 'ar' ? 0 : 1], r.type, r.assignee, new Date(r.raisedAt).toISOString()]),
  ]))

  return (
    <div>
      <PageHead
        eyebrow={tr('التشغيل', 'Operations')}
        title={tr('الصيانة', 'Maintenance')}
        sub={tr('مسار كامل من الطلب للتنفيذ — اسحب الطلب بين الأعمدة أو استخدم الأسهم.', 'A full request-to-completion flow — move cards between columns or use the arrows.')}
        action={
          <>
            <button className="btn btn-sm" onClick={exportCsv}><Download size={14} /> {tr('تصدير', 'Export')}</button>
            <button className="btn btn-primary btn-sm" disabled={!edit} onClick={() => setOpen(true)}><Plus size={14} /> {tr('طلب صيانة', 'New request')}</button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat label={tr('طلبات مفتوحة', 'Open')} value={String(fReqs.filter(r => r.status === 'open').length)} icon={<Wrench size={16} />} tone="warn" />
        <Stat label={tr('جاري التنفيذ', 'In progress')} value={String(fReqs.filter(r => r.status === 'progress').length)} icon={<Clock size={16} />} tone="cyan" />
        <Stat label={tr('خلصت', 'Completed')} value={String(doneCount)} icon={<CheckCircle2 size={16} />} tone="ok" />
        <Stat label={tr('متوسط الإصلاح', 'MTTR')} value={mttr} unit={tr('ساعة', 'h')} icon={<Timer size={16} />} />
      </div>

      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <SearchBox value={q} onChange={setQ} placeholder={tr('ابحث بالطلب أو الماكينة…', 'Search request or machine…')} />
          <Select value={sev} onChange={setSev} className="w-[150px]" options={[{ value: 'all', label: tr('كل الأولويات', 'Any severity') }, { value: 'critical', label: tr('حرج', 'Critical') }, { value: 'high', label: tr('عالي', 'High') }, { value: 'medium', label: tr('متوسط', 'Medium') }, { value: 'low', label: tr('منخفض', 'Low') }]} />
          <span className="ms-auto text-[13px] text-faint num">{rows.length} {tr('طلب', 'requests')}</span>
        </div>

        {rows.length === 0 && <EmptyState icon={<Filter size={18} />} title={tr('مفيش طلبات مطابقة', 'No matching requests')} />}

        <div className="grid md:grid-cols-3 gap-3">
          {(['open', 'progress', 'done'] as ReqStatus[]).map(col => {
            const items = rows.filter(r => r.status === col)
            return (
              <div key={col} className="rounded-2xl border border-line bg-bg2/40 p-3">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: col === 'open' ? 'var(--warn)' : col === 'progress' ? 'var(--cyan)' : 'var(--ok)' }} />
                    <span className="text-[13.5px] font-bold">{tr(colMeta[col][0], colMeta[col][1])}</span>
                  </div>
                  <span className="num text-[12.5px] text-faint">{items.length}</span>
                </div>
                <div className="space-y-2 max-h-[520px] overflow-y-auto scroll-thin">
                  {items.map(r => {
                    const m = MACHINES.find(x => x.id === r.machineId)
                    return (
                      <div key={r.id} className="panel-flat p-3 hover:border-[color-mix(in_srgb,var(--brand)_35%,var(--line))] transition-colors">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="num text-[12px] text-faint">{r.code}</span>
                          <Pill tone={sevTone[r.severity]}>{tr(sevLabel[r.severity][0], sevLabel[r.severity][1])}</Pill>
                          <span className="ms-auto text-[11.5px] text-faint">{relTime(r.raisedAt, lang)}</span>
                        </div>
                        <div className="text-[13.5px] font-medium leading-snug">{lang === 'ar' ? r.issue : r.issueEn}</div>
                        <div className="flex items-center gap-1.5 mt-2 text-[12px] text-faint">
                          <span className="num">{m?.code}</span>
                          <span>·</span>
                          <span>{lang === 'ar' ? m?.name : m?.nameEn}</span>
                        </div>
                        <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-line/60">
                          <span className="text-[12px] text-faint">{r.assignee}</span>
                          {edit && (
                            <div className="flex items-center gap-1">
                              {col !== 'open' && <button className="btn btn-icon btn-ghost !w-6 !h-6" onClick={() => move(r, -1)} title={tr('رجّع', 'Back')}><ArrowRight size={12} className="rtl:rotate-180" /></button>}
                              {col !== 'done' && <button className="btn btn-icon btn-ghost !w-6 !h-6" onClick={() => move(r, 1)} title={tr('قدّم', 'Advance')}><ArrowLeft size={12} className="rtl:rotate-180" /></button>}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                  {items.length === 0 && <div className="py-8 text-center text-[13px] text-faint">{tr('فاضي', 'Empty')}</div>}
                </div>
              </div>
            )
          })}
        </div>
      </Panel>

      <Modal open={open} onClose={() => setOpen(false)} title={tr('طلب صيانة جديد', 'New maintenance request')}>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">{tr('الماكينة', 'Machine')}</label>
            <Select value={form.machineId || MACHINES.find(m => m.factoryId === factoryId)!.id} onChange={v => setForm({ ...form, machineId: v })}
              options={MACHINES.filter(m => m.factoryId === factoryId).map(m => ({ value: m.id, label: `${m.code} — ${lang === 'ar' ? m.name : m.nameEn}` }))} />
          </div>
          <div>
            <label className="label">{tr('وصف المشكلة', 'Issue description')}</label>
            <textarea className="input !h-24 py-2" value={form.issue} onChange={e => setForm({ ...form, issue: e.target.value })} placeholder={tr('اكتب المشكلة باختصار', 'Describe the problem briefly')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{tr('الأولوية', 'Severity')}</label>
              <Select value={form.severity} onChange={v => setForm({ ...form, severity: v })} options={[{ value: 'critical', label: tr('حرج', 'Critical') }, { value: 'high', label: tr('عالي', 'High') }, { value: 'medium', label: tr('متوسط', 'Medium') }, { value: 'low', label: tr('منخفض', 'Low') }]} />
            </div>
            <div>
              <label className="label">{tr('النوع', 'Type')}</label>
              <Select value={form.type} onChange={v => setForm({ ...form, type: v })} options={[{ value: 'corrective', label: tr('تصحيحية', 'Corrective') }, { value: 'preventive', label: tr('وقائية', 'Preventive') }]} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-sm" onClick={() => setOpen(false)}>{tr('إلغاء', 'Cancel')}</button>
            <button type="submit" className="btn btn-primary btn-sm">{tr('سجّل الطلب', 'Create')}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
