import React, { useState } from 'react'
import { BarChart3, Boxes, Download, FileSpreadsheet, Bell, Wrench, Clock, CheckCircle2, Calendar } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { MACHINES, lineEn } from '../lib/data'
import { download, nf, relTime, toCsv } from '../lib/format'
import { PageHead, Panel, Pill, SectionHead, EmptyState, Stat } from '../components/ui'
import { useAuth } from '../lib/auth'

export default function Reports() {
  const { tr, lang } = useI18n()
  const { factoryId, orders, requests, alerts, reports, addReport, toast, employees, parts } = useStore()
  const { can } = useAuth()
  const [busy, setBusy] = useState<string | null>(null)

  const factoryMachines = MACHINES.filter(m => m.factoryId === factoryId)
  const fOrders = orders.filter(o => o.factoryId === factoryId)
  const fReqs = requests.filter(r => r.factoryId === factoryId)
  const fAlerts = alerts.filter(a => a.factoryId === factoryId)
  const fEmp = employees.filter(e => e.factoryId === factoryId)
  const fParts = parts.filter(p => p.factoryId === factoryId)

  const defs = [
    {
      kind: 'production', icon: <Boxes size={18} />, ar: 'تقرير الإنتاج', en: 'Production report',
      dar: 'كل أوامر الإنتاج بالكميات والتقدم والتسليم.', den: 'Every work order with quantities, progress and due dates.',
      rows: fOrders.length,
      run: () => toCsv([[tr('الأمر', 'Order'), tr('المنتج', 'Product'), tr('الخط', 'Line'), tr('الكمية', 'Qty'), tr('المنجز', 'Done'), tr('الحالة', 'Status'), tr('التسليم', 'Due')],
        ...fOrders.map(o => [o.code, lang === 'ar' ? o.product : o.productEn, lang === 'ar' ? o.line : lineEn(o.line), o.qty, o.done, o.status, o.due])]),
    },
    {
      kind: 'maintenance', icon: <Wrench size={18} />, ar: 'سجل الصيانة', en: 'Maintenance log',
      dar: 'كل طلبات الصيانة بالأولوية والمسؤول والحالة.', den: 'All maintenance requests with severity, owner and status.',
      rows: fReqs.length,
      run: () => toCsv([[tr('الطلب', 'Request'), tr('الماكينة', 'Machine'), tr('المشكلة', 'Issue'), tr('الأولوية', 'Severity'), tr('الحالة', 'Status'), tr('المسؤول', 'Owner')],
        ...fReqs.map(r => [r.code, MACHINES.find(m => m.id === r.machineId)?.code || '', lang === 'ar' ? r.issue : r.issueEn, r.severity, r.status, r.assignee])]),
    },
    {
      kind: 'oee', icon: <BarChart3 size={18} />, ar: 'تحليل OEE', en: 'OEE analysis',
      dar: 'A × P × Q لكل ماكينة مع المؤشر النهائي.', den: 'A × P × Q for every machine with the final index.',
      rows: factoryMachines.length,
      run: () => toCsv([[tr('الماكينة', 'Machine'), tr('الخط', 'Line'), 'OEE', tr('الجاهزية', 'A'), tr('الأداء', 'P'), tr('الجودة', 'Q')],
        ...factoryMachines.map(m => [lang === 'ar' ? m.name : m.nameEn, lang === 'ar' ? m.line : lineEn(m.line), m.oee, m.availability, m.performance, m.quality])]),
    },
    {
      kind: 'alerts', icon: <Bell size={18} />, ar: 'سجل التنبيهات', en: 'Alert log',
      dar: 'كل التنبيهات بالخطورة والحالة والوقت.', den: 'All alerts with severity, status and timestamp.',
      rows: fAlerts.length,
      run: () => toCsv([[tr('التنبيه', 'Alert'), tr('الماكينة', 'Machine'), tr('الخطورة', 'Severity'), tr('الحالة', 'Status'), tr('الوقت', 'Time')],
        ...fAlerts.map(a => [lang === 'ar' ? a.message : a.messageEn, MACHINES.find(m => m.id === a.machineId)?.code || '', a.severity, a.status, new Date(a.ts).toISOString()])]),
    },
    {
      kind: 'people', icon: <FileSpreadsheet size={18} />, ar: 'تقرير الفريق', en: 'People report',
      dar: 'الحضور والورديات والتقييم لكل موظف.', den: 'Attendance, shift and rating for every employee.',
      rows: fEmp.length,
      run: () => toCsv([[tr('الاسم', 'Name'), tr('الدور', 'Role'), tr('الوردية', 'Shift'), tr('الحضور', 'Present'), tr('التقييم', 'Rating')],
        ...fEmp.map(e => [lang === 'ar' ? e.name : e.nameEn, lang === 'ar' ? e.role : e.roleEn, e.shift, e.present ? 'present' : 'absent', e.rating])]),
    },
    {
      kind: 'inventory', icon: <Boxes size={18} />, ar: 'تقرير المخزون', en: 'Inventory report',
      dar: 'قطع الغيار بالكميات والحد الأدنى والتكلفة.', den: 'Spare parts with quantities, minimums and cost.',
      rows: fParts.length,
      run: () => toCsv([[tr('الكود', 'SKU'), tr('القطعة', 'Part'), tr('الكمية', 'Qty'), tr('الحد الأدنى', 'Min'), tr('التكلفة', 'Cost')],
        ...fParts.map(p => [p.sku, lang === 'ar' ? p.name : p.nameEn, p.qty, p.min, p.cost])]),
    },
  ]

  const run = (d: typeof defs[number]) => {
    setBusy(d.kind)
    setTimeout(() => {
      download(`factory-iq-${d.kind}-${new Date().toISOString().slice(0, 10)}.csv`, d.run())
      addReport({ id: `rp-${Date.now()}`, name: d.ar, nameEn: d.en, rows: d.rows, at: Date.now(), kind: d.kind })
      setBusy(null)
      toast(tr('التقرير اتنزّل واتسجل في السجل', 'Report downloaded and logged'))
    }, 420)
  }

  return (
    <div>
      <PageHead
        eyebrow={tr('البيانات', 'Data')}
        title={tr('التقارير', 'Reports')}
        sub={tr('تصدير CSV حقيقي من البيانات اللي قدامك — وكل تصدير بيتسجل بوقته.', 'Real CSV exports of the data you see — every export is logged with its time.')}
        action={<Pill tone="ok"><CheckCircle2 size={11} /> {tr('CSV جاهز لـ Excel', 'Excel-ready CSV')}</Pill>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat label={tr('تقارير متاحة', 'Available reports')} value={String(defs.length)} icon={<FileSpreadsheet size={16} />} />
        <Stat label={tr('تصديراتك', 'Your exports')} value={String(reports.length)} icon={<Download size={16} />} tone="cyan" />
        <Stat label={tr('ماكينات', 'Machines')} value={String(factoryMachines.length)} icon={<Boxes size={16} />} tone="warn" />
        <Stat label={tr('آخر تصدير', 'Last export')} value={reports[0] ? relTime(reports[0].at, lang) : '—'} icon={<Clock size={16} />} tone="ok" />
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mb-4">
        {defs.map(d => (
          <Panel key={d.kind} className="p-4 flex flex-col">
            <div className="w-10 h-10 rounded-xl grid place-items-center mb-3" style={{ background: 'color-mix(in srgb, var(--brand) 14%, transparent)', color: 'var(--brand)' }}>{d.icon}</div>
            <div className="text-[13.5px] font-bold">{lang === 'ar' ? d.ar : d.en}</div>
            <div className="text-[13px] text-muted mt-1 flex-1 leading-relaxed">{lang === 'ar' ? d.dar : d.den}</div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-line/70">
              <span className="text-[12.5px] text-faint num">{nf(d.rows)} {tr('صف', 'rows')}</span>
              <button className="btn btn-sm !h-8" disabled={busy === d.kind} onClick={() => run(d)}>
                {busy === d.kind ? <><span className="w-3 h-3 rounded-full border-2 border-brand border-t-transparent animate-spin" /> {tr('بيجهّز', 'Building')}</> : <><Download size={13} /> {tr('تنزيل', 'Download')}</>}
              </button>
            </div>
          </Panel>
        ))}
      </div>

      <Panel className="p-4 sm:p-5">
        <SectionHead title={tr('سجل التصدير', 'Export history')} sub={`${reports.length} ${tr('تقرير', 'reports')}`} action={<Calendar size={14} className="text-faint" />} />
        {reports.length === 0 && <EmptyState title={tr('لسه مصدّرتش حاجة', 'Nothing exported yet')} />}
        <div className="overflow-x-auto -mx-1">
          <table className="tbl">
            <thead>
              <tr>
                <th>{tr('التقرير', 'Report')}</th>
                <th>{tr('النوع', 'Type')}</th>
                <th>{tr('الصفوف', 'Rows')}</th>
                <th>{tr('الوقت', 'When')}</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <tr key={r.id}>
                  <td className="text-[13.5px] font-medium">{lang === 'ar' ? r.name : r.nameEn}</td>
                  <td><span className="chip !py-0.5 num">{r.kind}</span></td>
                  <td className="num text-[13px]">{nf(r.rows)}</td>
                  <td className="text-[13px] text-faint">{relTime(r.at, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
