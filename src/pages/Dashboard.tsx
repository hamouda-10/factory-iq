import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Activity, AlertTriangle, ArrowLeft, ArrowUpRight, Boxes, Download, Factory, Gauge, ShieldCheck, Users, Wrench, Zap } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { FACTORIES, MACHINES, hourlyOutput, lineEn } from '../lib/data'
import { download, nf, relTime, toCsv } from '../lib/format'
import { Donut, LineChart, BarChart, Sparkline } from '../components/charts'
import { Panel, PageHead, Stat, Pill, Progress, SectionHead, EmptyState } from '../components/ui'

export default function Dashboard() {
  const { tr, lang } = useI18n()
  const { factoryId, orders, alerts, employees, sensors } = useStore()
  const factory = FACTORIES.find(f => f.id === factoryId) || FACTORIES[0]
  const machines = useMemo(() => MACHINES.filter(m => m.factoryId === factoryId), [factoryId])
  const fOrders = orders.filter(o => o.factoryId === factoryId)
  const fAlerts = alerts.filter(a => a.factoryId === factoryId)
  const active = fAlerts.filter(a => a.status === 'active')

  const avg = (k: 'oee' | 'availability' | 'performance' | 'quality') => machines.reduce((a, m) => a + m[k], 0) / machines.length
  const statuses = ['running', 'idle', 'maintenance', 'fault'] as const
  const statusColor: Record<string, string> = { running: 'var(--ok)', idle: 'var(--warn)', maintenance: 'var(--cyan)', fault: 'var(--bad)' }
  const statusLabel: Record<string, [string, string]> = { running: ['شغال', 'Running'], idle: ['متوقف مؤقتًا', 'Idle'], maintenance: ['صيانة', 'Maintenance'], fault: ['عطل', 'Fault'] }

  const trend = Array.from({ length: 24 }, (_, k) => ({
    label: `${String(k).padStart(2, '0')}:00`,
    value: Math.round((machines.reduce((a, m) => a + (m.trend[k] ?? m.oee), 0) / machines.length) * 10) / 10,
  }))

  const output = hourlyOutput(Number(factoryId.slice(1)) * 7 + 3)
  const produced = fOrders.reduce((a, o) => a + o.done, 0)
  const target = fOrders.reduce((a, o) => a + o.qty, 0)
  const attendance = employees.filter(e => e.factoryId === factoryId && e.present).length
  const totalEmp = employees.filter(e => e.factoryId === factoryId).length
  const lowMachines = [...machines].sort((a, b) => a.oee - b.oee).slice(0, 5)

  const exportSummary = () => {
    const rows: (string | number)[][] = [
      [tr('الكود', 'Code'), tr('الماكينة', 'Machine'), tr('الخط', 'Line'), tr('الحالة', 'Status'), 'OEE', tr('الجاهزية', 'Availability'), tr('الأداء', 'Performance'), tr('الجودة', 'Quality'), tr('حرارة', 'Temp'), tr('اهتزاز', 'Vibration')],
      ...machines.map(m => [m.code, lang === 'ar' ? m.name : m.nameEn, lang === 'ar' ? m.line : lineEn(m.line), statusLabel[m.status][lang === 'ar' ? 0 : 1], m.oee, m.availability, m.performance, m.quality, m.temp, m.vibration]),
    ]
    download(`factory-iq-summary-${factoryId}.csv`, toCsv(rows))
  }

  return (
    <div>
      <PageHead
        eyebrow={`${lang === 'ar' ? factory.name : factory.nameEn} · ${lang === 'ar' ? factory.city : factory.cityEn}`}
        title={tr('لوحة التحكم', 'Control room')}
        sub={tr('نظرة واحدة على الإنتاج والماكينات والتنبيهات في مصنعك.', 'One view of production, machines and alerts across your plant.')}
        action={
          <>
            <span className="chip !py-2"><span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--ok)' }} />{tr('تحديث لحظي', 'Live')}</span>
            <button className="btn btn-sm" onClick={exportSummary}><Download size={14} /> {tr('تصدير CSV', 'Export CSV')}</button>
            <Link to="/app/analytics" className="btn btn-primary btn-sm">{tr('التحليلات', 'Analytics')} <ArrowLeft size={14} className="rtl:rotate-180" /></Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-4 stagger">
        <Stat label="OEE" value={avg('oee').toFixed(1)} unit="%" delta={2.4} icon={<Gauge size={16} />} spark={<Sparkline data={machines[0].trend.slice(-12)} width={64} height={22} />} />
        <Stat label={tr('الجاهزية', 'Availability')} value={avg('availability').toFixed(1)} unit="%" delta={1.1} icon={<Activity size={16} />} tone="cyan" />
        <Stat label={tr('الأداء', 'Performance')} value={avg('performance').toFixed(1)} unit="%" delta={-0.8} icon={<Zap size={16} />} tone="warn" />
        <Stat label={tr('الجودة', 'Quality')} value={avg('quality').toFixed(1)} unit="%" delta={0.6} icon={<ShieldCheck size={16} />} tone="ok" />
        <Stat label={tr('الإنتاج المنجز', 'Output done')} value={nf(produced)} unit={tr('وحدة', 'units')} icon={<Boxes size={16} />} />
        <Stat label={tr('تنبيهات نشطة', 'Active alerts')} value={String(active.length)} icon={<AlertTriangle size={16} />} tone={active.length ? 'bad' : 'ok'} />
      </div>

      <div className="grid xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3 mb-4">
        <Panel className="p-4 sm:p-5">
          <SectionHead
            title={tr('اتجاه OEE — آخر ٢٤ ساعة', 'OEE trend — last 24 hours')}
            sub={tr('متوسط كل ماكينات المصنع', 'Average across every machine in the plant')}
            action={<Pill tone="ok"><ArrowUpRight size={11} /> +6.4%</Pill>}
          />
          <LineChart data={trend} height={232} color="var(--brand)" suffix="%" />
        </Panel>

        <Panel className="p-4 sm:p-5">
          <SectionHead title={tr('حالة المعدات', 'Machine status')} sub={`${machines.length} ${tr('ماكينة', 'machines')}`} />
          <div className="flex items-center gap-5 flex-wrap">
            <Donut
              size={150}
              thickness={15}
              center={`${Math.round((machines.filter(m => m.status === 'running').length / machines.length) * 100)}%`}
              sub={tr('تشغيل', 'uptime')}
              segments={statuses.map(s => ({ label: s, value: machines.filter(m => m.status === s).length, color: statusColor[s] }))}
            />
            <div className="flex-1 min-w-[120px] space-y-2">
              {statuses.map(s => (
                <div key={s} className="flex items-center gap-2 text-[13px]">
                  <span className="w-2 h-2 rounded-full" style={{ background: statusColor[s] }} />
                  <span className="text-muted flex-1">{tr(statusLabel[s][0], statusLabel[s][1])}</span>
                  <span className="num font-bold">{machines.filter(m => m.status === s).length}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-line/70 space-y-2.5">
            <div className="eyebrow">{tr('الخطوط', 'Production lines')}</div>
            {factory.lines.map(l => {
              const ms = machines.filter(m => m.line === l)
              const v = ms.length ? Math.round(ms.reduce((a, m) => a + m.oee, 0) / ms.length) : 0
              return (
                <div key={l} className="flex items-center gap-2.5">
                  <span className="text-[13px] text-muted w-14 shrink-0">{lang === 'ar' ? l : lineEn(l)}</span>
                  <Progress value={v} tone={v > 75 ? 'ok' : v > 60 ? 'warn' : 'bad'} height={4} />
                  <span className="num text-[12.5px] text-faint w-8 text-end">{v}%</span>
                </div>
              )
            })}
          </div>
        </Panel>
      </div>

      <div className="grid xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-3 mb-4">
        <Panel className="p-4 sm:p-5">
          <SectionHead
            title={tr('الإنتاج بالساعة', 'Hourly output')}
            sub={`${nf(produced)} / ${nf(target)} ${tr('وحدة من المستهدف', 'units of target')}`}
            action={<span className="chip">{Math.round((produced / Math.max(1, target)) * 100)}%</span>}
          />
          <BarChart data={output} height={196} />
          <div className="mt-3 flex items-center gap-3">
            <Progress value={(produced / Math.max(1, target)) * 100} />
            <span className="num text-[13px] text-faint whitespace-nowrap">{Math.round((produced / Math.max(1, target)) * 100)}%</span>
          </div>
        </Panel>

        <Panel className="p-4 sm:p-5 flex flex-col">
          <SectionHead
            title={tr('النشاط والتنبيهات', 'Live activity')}
            sub={`${active.length} ${tr('تنبيه نشط', 'active alerts')}`}
            action={<Link to="/app/alerts" className="text-[13px] font-semibold text-brand hover:underline">{tr('الكل', 'All')}</Link>}
          />
          <div className="flex-1 space-y-1.5 overflow-y-auto scroll-thin max-h-[268px]">
            {active.slice(0, 7).map(a => (
              <div key={a.id} className="flex items-start gap-2.5 rounded-xl border border-line/70 bg-bg2/50 px-3 py-2.5">
                <AlertTriangle size={14} className={`mt-0.5 shrink-0 ${a.severity === 'critical' ? 'text-bad' : a.severity === 'high' ? 'text-orange-400' : 'text-warn'}`} />
                <div className="min-w-0">
                  <div className="text-[13px] font-medium truncate">{lang === 'ar' ? a.message : a.messageEn}</div>
                  <div className="text-[12px] text-faint mt-0.5">{MACHINES.find(m => m.id === a.machineId)?.code} · {relTime(a.ts, lang)}</div>
                </div>
              </div>
            ))}
            {active.length === 0 && <EmptyState icon={<ShieldCheck size={18} />} title={tr('كله تمام', 'All clear')} sub={tr('مفيش تنبيهات نشطة دلوقتي', 'No active alerts right now')} />}
          </div>
        </Panel>
      </div>

      <div className="grid xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-3">
        <Panel className="p-4 sm:p-5">
          <SectionHead
            title={tr('ماكينات محتاجة اهتمام', 'Needs attention')}
            sub={tr('أقل ٥ ماكينات في OEE', 'Five lowest OEE machines')}
            action={<Link to="/app/machines" className="text-[13px] font-semibold text-brand hover:underline">{tr('كل الماكينات', 'All machines')}</Link>}
          />
          <div className="overflow-x-auto -mx-1">
            <table className="tbl">
              <thead>
                <tr>
                  <th>{tr('الماكينة', 'Machine')}</th>
                  <th>{tr('الخط', 'Line')}</th>
                  <th>OEE</th>
                  <th className="hidden sm:table-cell">{tr('حرارة', 'Temp')}</th>
                  <th className="hidden sm:table-cell">{tr('اهتزاز', 'Vibration')}</th>
                  <th>{tr('الحالة', 'Status')}</th>
                </tr>
              </thead>
              <tbody>
                {lowMachines.map(m => (
                  <tr key={m.id}>
                    <td>
                      <Link to={`/app/machines/${m.id}`} className="flex items-center gap-2 hover:text-brand transition-colors">
                        <Factory size={13} className="text-faint" />
                        <span className="num text-[12.5px] text-faint">{m.code}</span>
                        <span className="font-medium">{lang === 'ar' ? m.name : m.nameEn}</span>
                      </Link>
                    </td>
                    <td className="text-muted text-[13px]">{lang === 'ar' ? m.line : lineEn(m.line)}</td>
                    <td>
                      <div className="flex items-center gap-2 min-w-[92px]">
                        <Progress value={m.oee} tone={m.oee > 75 ? 'ok' : m.oee > 60 ? 'warn' : 'bad'} height={5} />
                        <span className="num text-[13px] font-semibold">{m.oee}%</span>
                      </div>
                    </td>
                    <td className="hidden sm:table-cell num text-[13px]" dir="ltr">{sensors[m.id]?.temp ?? m.temp}°</td>
                    <td className="hidden sm:table-cell num text-[13px]" dir="ltr">{sensors[m.id]?.vibration ?? m.vibration}</td>
                    <td><Pill tone={m.status === 'running' ? 'ok' : m.status === 'fault' ? 'critical' : 'medium'}>{tr(statusLabel[m.status][0], statusLabel[m.status][1])}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="grid gap-3">
          <Panel className="p-4 sm:p-5">
            <SectionHead title={tr('الورديات', 'Shifts')} sub={tr('الحضور دلوقتي', 'Attendance now')} action={<Link to="/app/employees" className="text-[13px] font-semibold text-brand hover:underline"><Users size={13} /></Link>} />
            <div className="flex items-end justify-between mb-3">
              <div>
                <div className="num text-[26px] font-bold leading-none">{attendance}<span className="text-faint text-[15px]">/{totalEmp}</span></div>
                <div className="text-[12.5px] text-faint mt-1">{tr('موظف حاضر', 'people on site')}</div>
              </div>
              <Sparkline data={[8, 11, 9, 14, 12, 15, 13, 16]} width={84} height={26} color="var(--cyan)" />
            </div>
            <div className="space-y-2">
              {(['A', 'B', 'C'] as const).map(s => {
                const total = employees.filter(e => e.factoryId === factoryId && e.shift === s).length
                const present = employees.filter(e => e.factoryId === factoryId && e.shift === s && e.present).length
                return (
                  <div key={s} className="flex items-center gap-2.5">
                    <span className="chip !px-2 !py-0.5">{tr('وردية', 'Shift')} {s}</span>
                    <Progress value={(present / Math.max(1, total)) * 100} tone="cyan" height={5} />
                    <span className="num text-[12.5px] text-faint whitespace-nowrap">{present}/{total}</span>
                  </div>
                )
              })}
            </div>
          </Panel>

          <Panel className="p-4 sm:p-5">
            <SectionHead title={tr('أوامر مفتوحة', 'Open orders')} sub={tr('قيد التشغيل والانتظار', 'Running and planned')} action={<Link to="/app/production" className="text-[13px] font-semibold text-brand hover:underline"><Boxes size={13} /></Link>} />
            <div className="space-y-2">
              {fOrders.filter(o => o.status !== 'done').slice(0, 4).map(o => (
                <div key={o.id} className="flex items-center gap-2.5">
                  <span className="num text-[12px] text-faint">{o.code}</span>
                  <span className="text-[13px] truncate flex-1">{lang === 'ar' ? o.product : o.productEn}</span>
                  <Pill tone={o.status === 'running' ? 'ok' : o.status === 'paused' ? 'medium' : 'neutral'}>{o.status === 'running' ? tr('شغال', 'Running') : o.status === 'paused' ? tr('موقوف', 'Paused') : tr('مخطط', 'Planned')}</Pill>
                </div>
              ))}
              {fOrders.filter(o => o.status !== 'done').length === 0 && <div className="text-[13px] text-faint py-4 text-center">{tr('كل الأوامر خلصت', 'All orders are done')}</div>}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
