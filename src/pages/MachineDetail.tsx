import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Download, Factory, Gauge, ShieldCheck, Thermometer, Timer, Waves, Wrench, Zap } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { MACHINES, lineEn } from '../lib/data'
import { download, relTime, toCsv } from '../lib/format'
import { Gauge as GaugeChart, LineChart, Sparkline } from '../components/charts'
import { PageHead, Panel, Pill, Progress, SectionHead, EmptyState, Modal } from '../components/ui'

const statusLabel: Record<string, [string, string]> = { running: ['شغال', 'Running'], idle: ['متوقف مؤقتًا', 'Idle'], maintenance: ['صيانة', 'Maintenance'], fault: ['عطل', 'Fault'] }
const statusTone: Record<string, 'ok' | 'medium' | 'low' | 'critical'> = { running: 'ok', idle: 'medium', maintenance: 'low', fault: 'critical' }

export default function MachineDetail() {
  const { id } = useParams()
  const { tr, lang } = useI18n()
  const { sensors, requests, orders, alerts, addRequest, toast } = useStore()
  const m = MACHINES.find(x => x.id === id)
  const [issueOpen, setIssueOpen] = useState(false)
  const [issueText, setIssueText] = useState('')

  if (!m) return <EmptyState title={tr('الماكينة مش موجودة', 'Machine not found')} action={<Link to="/app/machines" className="btn btn-sm">{tr('رجوع', 'Back')}</Link>} />

  const s = sensors[m.id]
  const mReqs = requests.filter(r => r.machineId === m.id)
  const mOrders = orders.filter(o => o.machineId === m.id)
  const mAlerts = alerts.filter(a => a.machineId === m.id).slice(0, 5)

  const series = m.trend.map((v, i) => ({ label: `${i}:00`, value: v }))
  const tempSeries = m.trend.map((v, i) => ({ label: `${i}`, value: Math.round(m.temp + Math.sin(i / 3) * 4 + (i > 18 ? 3 : 0)) }))

  const submitIssue = (e: React.FormEvent) => {
    e.preventDefault()
    if (!issueText.trim()) return
    addRequest({
      id: `mr-${Date.now()}`, code: `MR-${400 + Math.floor(Math.random() * 500)}`, machineId: m.id, factoryId: m.factoryId,
      issue: issueText.trim(), issueEn: issueText.trim(), severity: 'high', status: 'open', raisedAt: Date.now(),
      assignee: tr('غير مسند', 'Unassigned'), type: 'corrective',
    })
    setIssueText(''); setIssueOpen(false)
    toast(tr('اتسجل طلب صيانة جديد', 'Maintenance request created'))
  }

  return (
    <div>
      <Link to="/app/machines" className="inline-flex items-center gap-1.5 text-[13px] text-faint hover:text-ink mb-3 transition-colors">
        <ArrowLeft size={14} className="rtl:rotate-180" /> {tr('كل الماكينات', 'All machines')}
      </Link>

      <PageHead
        eyebrow={`${m.code} · ${lang === 'ar' ? m.line : lineEn(m.line)}`}
        title={lang === 'ar' ? m.name : m.nameEn}
        sub={`${tr('مركّبة', 'Installed')} ${m.installedAt} · ${tr('ساعات تشغيل', 'hours')} ${m.hours.toLocaleString('en-US')} · ${tr('صيانة قادمة', 'next service')} ${m.nextService}`}
        action={
          <>
            <Pill tone={statusTone[m.status]}>{tr(statusLabel[m.status][0], statusLabel[m.status][1])}</Pill>
            <button className="btn btn-sm" onClick={() => setIssueOpen(true)}><Wrench size={14} /> {tr('بلّغ عن عطل', 'Report issue')}</button>
            <button className="btn btn-primary btn-sm" onClick={() => download(`${m.code}-telemetry.csv`, toCsv([[tr('الساعة', 'Hour'), 'OEE', tr('حرارة', 'Temp')], ...m.trend.map((v, i) => [i, v, tempSeries[i].value])]))}><Download size={14} /> {tr('تنزيل البيانات', 'Download data')}</button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4 stagger">
        {[
          { l: tr('حرارة الأسطوانة', 'Barrel temp'), v: `${s?.temp ?? m.temp}°C`, i: <Thermometer size={15} />, tone: (s?.temp ?? m.temp) > 82 ? 'bad' : 'ok' },
          { l: tr('الاهتزاز', 'Vibration'), v: `${s?.vibration ?? m.vibration} mm/s`, i: <Waves size={15} />, tone: (s?.vibration ?? m.vibration) > 6 ? 'warn' : 'ok' },
          { l: tr('القدرة', 'Power draw'), v: `${s?.power ?? m.power} kW`, i: <Zap size={15} />, tone: 'cyan' },
          { l: tr('الدوران', 'Spindle'), v: `${s?.rpm ?? 1400} rpm`, i: <Gauge size={15} />, tone: 'brand' },
        ].map((k, i) => (
          <Panel key={i} className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-muted">{k.l}</span>
              <span className="text-brand">{k.i}</span>
            </div>
            <div className="num text-[20px] font-bold mt-2" dir="ltr">{k.v}</div>
            <div className="mt-2 flex items-center gap-1.5 text-[12px] text-faint"><span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--ok)' }} /> {tr('قراءة حية', 'Live reading')}</div>
          </Panel>
        ))}
      </div>

      <div className="grid xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3 mb-4">
        <Panel className="p-4 sm:p-5">
          <SectionHead title={tr('أداء ٢٤ ساعة', '24-hour performance')} sub={tr('OEE مقابل الحرارة', 'OEE against temperature')} action={<Pill tone="ok"><ShieldCheck size={11} /> {tr('مستقر', 'Stable')}</Pill>} />
          <LineChart data={series} second={tempSeries} height={240} color="var(--brand)" color2="var(--cyan)" suffix="%" />
          <div className="flex items-center gap-4 mt-3 text-[12.5px] text-faint">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded" style={{ background: 'var(--brand)' }} /> OEE</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded" style={{ background: 'var(--cyan)' }} /> {tr('حرارة', 'Temp')}</span>
          </div>
        </Panel>

        <Panel className="p-4 sm:p-5">
          <SectionHead title="OEE" sub={tr('Availability × Performance × Quality', 'Availability × Performance × Quality')} />
          <div className="flex justify-center"><GaugeChart value={m.oee} size={190} label={tr('المؤشر الكلي', 'Overall')} tone={m.oee > 75 ? 'var(--ok)' : 'var(--warn)'} /></div>
          <div className="space-y-3 mt-2">
            {[
              { l: tr('الجاهزية', 'Availability'), v: m.availability, c: 'cyan' },
              { l: tr('الأداء', 'Performance'), v: m.performance, c: 'warn' },
              { l: tr('الجودة', 'Quality'), v: m.quality, c: 'ok' },
            ].map(x => (
              <div key={x.l}>
                <div className="flex items-center justify-between text-[13px] mb-1"><span className="text-muted">{x.l}</span><span className="num font-semibold">{x.v}%</span></div>
                <Progress value={x.v} tone={x.c} height={5} />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid xl:grid-cols-3 gap-3">
        <Panel className="p-4 sm:p-5">
          <SectionHead title={tr('سجل الصيانة', 'Maintenance log')} sub={`${mReqs.length} ${tr('طلب', 'requests')}`} action={<Link to="/app/maintenance" className="text-[13px] text-brand font-semibold">{tr('الكل', 'All')}</Link>} />
          <div className="space-y-2">
            {mReqs.slice(0, 5).map(r => (
              <div key={r.id} className="rounded-xl border border-line/70 bg-bg2/50 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="num text-[12px] text-faint">{r.code}</span>
                  <Pill tone={r.status === 'done' ? 'ok' : r.status === 'progress' ? 'low' : 'medium'}>{r.status === 'done' ? tr('خلص', 'Done') : r.status === 'progress' ? tr('جاري', 'In progress') : tr('مفتوح', 'Open')}</Pill>
                  <span className="ms-auto text-[11.5px] text-faint">{relTime(r.raisedAt, lang)}</span>
                </div>
                <div className="text-[13px] mt-1.5">{lang === 'ar' ? r.issue : r.issueEn}</div>
              </div>
            ))}
            {mReqs.length === 0 && <EmptyState title={tr('مفيش طلبات', 'No requests')} />}
          </div>
        </Panel>

        <Panel className="p-4 sm:p-5">
          <SectionHead title={tr('أوامر إنتاج', 'Work orders')} sub={`${mOrders.length} ${tr('أمر', 'orders')}`} action={<Link to="/app/production" className="text-[13px] text-brand font-semibold">{tr('الكل', 'All')}</Link>} />
          <div className="space-y-2">
            {mOrders.slice(0, 5).map(o => (
              <div key={o.id} className="rounded-xl border border-line/70 bg-bg2/50 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="num text-[12px] text-faint">{o.code}</span>
                  <span className="text-[13px] truncate">{lang === 'ar' ? o.product : o.productEn}</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Progress value={(o.done / o.qty) * 100} height={4} />
                  <span className="num text-[12px] text-faint whitespace-nowrap">{Math.round((o.done / o.qty) * 100)}%</span>
                </div>
              </div>
            ))}
            {mOrders.length === 0 && <EmptyState title={tr('مفيش أوامر', 'No orders')} />}
          </div>
        </Panel>

        <Panel className="p-4 sm:p-5">
          <SectionHead title={tr('تنبيهات الماكينة', 'Machine alerts')} sub={`${mAlerts.length} ${tr('آخر تنبيهات', 'recent')}`} action={<Link to="/app/alerts" className="text-[13px] text-brand font-semibold">{tr('الكل', 'All')}</Link>} />
          <div className="space-y-2">
            {mAlerts.map(a => (
              <div key={a.id} className="rounded-xl border border-line/70 bg-bg2/50 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: a.severity === 'critical' ? 'var(--bad)' : a.severity === 'high' ? '#fb923c' : 'var(--warn)' }} />
                  <span className="text-[13px] truncate">{lang === 'ar' ? a.message : a.messageEn}</span>
                </div>
                <div className="text-[11.5px] text-faint mt-1">{relTime(a.ts, lang)} · {a.status === 'active' ? tr('نشط', 'Active') : a.status === 'ack' ? tr('تم الاطلاع', 'Acked') : tr('تم الحل', 'Resolved')}</div>
              </div>
            ))}
            {mAlerts.length === 0 && <EmptyState title={tr('مفيش تنبيهات', 'No alerts')} />}
          </div>
        </Panel>
      </div>

      <Modal open={issueOpen} onClose={() => setIssueOpen(false)} title={tr('بلّغ عن عطل', 'Report an issue')}>
        <form onSubmit={submitIssue}>
          <label className="label">{tr('وصف المشكلة', 'Describe the issue')}</label>
          <textarea className="input !h-24 py-2" value={issueText} onChange={e => setIssueText(e.target.value)} placeholder={tr('مثال: اهتزاز غير طبيعي في عمود الدوران', 'e.g. abnormal vibration in drive shaft')} />
          <div className="mt-4 flex items-center gap-2 justify-end">
            <button type="button" className="btn btn-sm" onClick={() => setIssueOpen(false)}>{tr('إلغاء', 'Cancel')}</button>
            <button type="submit" className="btn btn-primary btn-sm">{tr('سجّل الطلب', 'Create request')}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
