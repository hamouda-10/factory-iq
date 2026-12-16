import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Download, Factory, Filter, LayoutGrid, List, Search, Wrench } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { FACTORIES, MACHINES, lineEn } from '../lib/data'
import { download, nf, toCsv } from '../lib/format'
import { PageHead, Panel, Pill, Progress, SearchBox, Select, Segmented, EmptyState, SectionHead } from '../components/ui'
import { Sparkline } from '../components/charts'

const statusLabel: Record<string, [string, string]> = { running: ['شغال', 'Running'], idle: ['متوقف مؤقتًا', 'Idle'], maintenance: ['صيانة', 'Maintenance'], fault: ['عطل', 'Fault'] }
const statusTone: Record<string, 'ok' | 'medium' | 'low' | 'critical'> = { running: 'ok', idle: 'medium', maintenance: 'low', fault: 'critical' }

export default function Machines() {
  const { tr, lang } = useI18n()
  const { factoryId, sensors } = useStore()
  const factory = FACTORIES.find(f => f.id === factoryId) || FACTORIES[0]

  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [line, setLine] = useState('all')
  const [crit, setCrit] = useState('all')
  const [sort, setSort] = useState('oee-asc')
  const [view, setView] = useState<'table' | 'grid'>('table')

  const all = MACHINES.filter(m => m.factoryId === factoryId)
  const rows = useMemo(() => {
    let r = all.filter(m => {
      const s = q.trim().toLowerCase()
      const hit = !s || `${m.code} ${m.name} ${m.nameEn} ${m.line}`.toLowerCase().includes(s)
      return hit && (status === 'all' || m.status === status) && (line === 'all' || m.line === line) && (crit === 'all' || m.criticality === crit)
    })
    r = [...r].sort((a, b) => sort === 'oee-asc' ? a.oee - b.oee : sort === 'oee-desc' ? b.oee - a.oee : sort === 'code' ? a.code.localeCompare(b.code) : b.temp - a.temp)
    return r
  }, [all, q, status, line, crit, sort])

  const exportCsv = () => {
    const header = [tr('الكود', 'Code'), tr('الماكينة', 'Machine'), tr('الخط', 'Line'), tr('الحالة', 'Status'), tr('الأهمية', 'Criticality'), 'OEE', tr('الجاهزية', 'Availability'), tr('الأداء', 'Performance'), tr('الجودة', 'Quality'), tr('حرارة', 'Temp'), tr('اهتزاز', 'Vibration'), tr('ساعات التشغيل', 'Hours')]
    download('factory-iq-machines.csv', toCsv([header, ...rows.map(m => [m.code, lang === 'ar' ? m.name : m.nameEn, lang === 'ar' ? m.line : lineEn(m.line), statusLabel[m.status][lang === 'ar' ? 0 : 1], m.criticality, m.oee, m.availability, m.performance, m.quality, m.temp, m.vibration, m.hours])]))
  }

  const counts = (['running', 'idle', 'maintenance', 'fault'] as const).map(s => ({ s, n: all.filter(m => m.status === s).length }))

  return (
    <div>
      <PageHead
        eyebrow={lang === 'ar' ? factory.name : factory.nameEn}
        title={tr('الماكينات', 'Machines')}
        sub={tr(`${all.length} ماكينة على ${factory.lines.length} خطوط — بحث وفلترة وترتيب وتصدير`, `${all.length} machines across ${factory.lines.length} lines — search, filter, sort and export`)}
        action={<button className="btn btn-sm" onClick={exportCsv}><Download size={14} /> {tr('تصدير', 'Export')}</button>}
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {counts.map(c => (
          <button key={c.s} onClick={() => setStatus(status === c.s ? 'all' : c.s)}
            className={`panel p-3.5 text-start transition-all ${status === c.s ? 'border-brand' : 'panel-hover'}`}>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ background: c.s === 'running' ? 'var(--ok)' : c.s === 'fault' ? 'var(--bad)' : c.s === 'idle' ? 'var(--warn)' : 'var(--cyan)' }} />
              <span className="text-[13px] text-muted">{tr(statusLabel[c.s][0], statusLabel[c.s][1])}</span>
            </div>
            <div className="num text-[22px] font-bold mt-1.5">{c.n}</div>
          </button>
        ))}
      </div>

      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <SearchBox value={q} onChange={setQ} placeholder={tr('ابحث بالكود أو الاسم…', 'Search code or name…')} />
          <Select value={line} onChange={setLine} className="w-[130px]" options={[{ value: 'all', label: tr('كل الخطوط', 'All lines') }, ...factory.lines.map(l => ({ value: l, label: lang === 'ar' ? l : lineEn(l) }))]} />
          <Select value={crit} onChange={setCrit} className="w-[140px]" options={[{ value: 'all', label: tr('كل الأهميات', 'Any criticality') }, { value: 'high', label: tr('عالية', 'High') }, { value: 'medium', label: tr('متوسطة', 'Medium') }, { value: 'low', label: tr('منخفضة', 'Low') }]} />
          <Select value={sort} onChange={setSort} className="w-[160px]" options={[{ value: 'oee-asc', label: tr('الأقل OEE أولًا', 'Lowest OEE') }, { value: 'oee-desc', label: tr('الأعلى OEE أولًا', 'Highest OEE') }, { value: 'temp', label: tr('الأعلى حرارة', 'Hottest') }, { value: 'code', label: tr('بالكود', 'By code') }]} />
          <div className="ms-auto flex items-center gap-2">
            <span className="text-[13px] text-faint num">{rows.length} {tr('نتيجة', 'results')}</span>
            <Segmented size="sm" value={view} onChange={setView} options={[{ value: 'table', label: '▤' }, { value: 'grid', label: '▦' }]} />
          </div>
        </div>

        {rows.length === 0 && <EmptyState icon={<Filter size={18} />} title={tr('مفيش نتايج', 'No matches')} sub={tr('جرّب تشيل بعض الفلاتر', 'Try clearing a filter')} />}

        {view === 'table' && rows.length > 0 && (
          <div className="overflow-x-auto -mx-1">
            <table className="tbl">
              <thead>
                <tr>
                  <th>{tr('الكود', 'Code')}</th>
                  <th>{tr('الماكينة', 'Machine')}</th>
                  <th className="hidden md:table-cell">{tr('الخط', 'Line')}</th>
                  <th>OEE</th>
                  <th className="hidden lg:table-cell">{tr('الجاهزية', 'Avail.')}</th>
                  <th className="hidden lg:table-cell">{tr('الجودة', 'Quality')}</th>
                  <th className="hidden sm:table-cell">{tr('حرارة', 'Temp')}</th>
                  <th>{tr('الحالة', 'Status')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(m => (
                  <tr key={m.id} className="group">
                    <td className="num text-[13px] text-faint">{m.code}</td>
                    <td>
                      <Link to={`/app/machines/${m.id}`} className="font-medium hover:text-brand transition-colors">{lang === 'ar' ? m.name : m.nameEn}</Link>
                      <div className="text-[12px] text-faint mt-0.5">{tr('آخر صيانة', 'Service')} {m.nextService}</div>
                    </td>
                    <td className="hidden md:table-cell text-[13px] text-muted">{lang === 'ar' ? m.line : lineEn(m.line)}</td>
                    <td>
                      <div className="flex items-center gap-2 min-w-[96px]">
                        <Progress value={m.oee} tone={m.oee > 75 ? 'ok' : m.oee > 60 ? 'warn' : 'bad'} height={5} />
                        <span className="num text-[13px] font-semibold">{m.oee}%</span>
                      </div>
                    </td>
                    <td className="hidden lg:table-cell num text-[13px]">{m.availability}%</td>
                    <td className="hidden lg:table-cell num text-[13px]">{m.quality}%</td>
                    <td className="hidden sm:table-cell num text-[13px]" dir="ltr">{(sensors[m.id]?.temp ?? m.temp)}°</td>
                    <td><Pill tone={statusTone[m.status]}>{tr(statusLabel[m.status][0], statusLabel[m.status][1])}</Pill></td>
                    <td><Link to={`/app/machines/${m.id}`} className="text-faint group-hover:text-brand transition-colors"><ArrowUpRight size={14} /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {view === 'grid' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {rows.map(m => (
              <Link key={m.id} to={`/app/machines/${m.id}`} className="panel-flat panel-hover p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="num text-[12px] text-faint">{m.code}</div>
                    <div className="text-[14px] font-bold mt-0.5">{lang === 'ar' ? m.name : m.nameEn}</div>
                  </div>
                  <Pill tone={statusTone[m.status]}>{tr(statusLabel[m.status][0], statusLabel[m.status][1])}</Pill>
                </div>
                <div className="flex items-end justify-between mt-3">
                  <div>
                    <div className="num text-[22px] font-bold leading-none">{m.oee}%</div>
                    <div className="text-[11.5px] text-faint mt-1">OEE</div>
                  </div>
                  <Sparkline data={m.trend.slice(-12)} width={78} height={26} color={m.oee > 75 ? 'var(--ok)' : 'var(--warn)'} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-1.5 text-[12px] text-faint">
                  <span>{tr('حرارة', 'Temp')} <b className="num text-ink" dir="ltr">{sensors[m.id]?.temp ?? m.temp}°</b></span>
                  <span>{tr('اهتزاز', 'Vib')} <b className="num text-ink" dir="ltr">{sensors[m.id]?.vibration ?? m.vibration}</b></span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
