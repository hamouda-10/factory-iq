import React, { useMemo, useState } from 'react'
import { CheckCircle2, Download, Star, UserCheck, Users, XCircle } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { lineEn } from '../lib/data'
import { download, toCsv } from '../lib/format'
import { PageHead, Panel, Pill, Stat, SearchBox, Select, Progress, EmptyState, SectionHead } from '../components/ui'
import { useAuth } from '../lib/auth'

export default function Employees() {
  const { tr, lang } = useI18n()
  const { factoryId, employees, toggleAttendance, toast } = useStore()
  const { can } = useAuth()
  const edit = can('edit.employees')

  const [q, setQ] = useState('')
  const [shift, setShift] = useState('all')
  const [onlyPresent, setOnlyPresent] = useState(false)

  const all = employees.filter(e => e.factoryId === factoryId)
  const rows = useMemo(() => all.filter(e => {
    const s = q.trim().toLowerCase()
    const hit = !s || `${e.name} ${e.nameEn} ${e.role} ${e.roleEn}`.toLowerCase().includes(s)
    return hit && (shift === 'all' || e.shift === shift) && (!onlyPresent || e.present)
  }), [all, q, shift, onlyPresent])

  const present = all.filter(e => e.present).length

  const exportCsv = () => download('factory-iq-people.csv', toCsv([
    [tr('الاسم', 'Name'), tr('الدور', 'Role'), tr('الوردية', 'Shift'), tr('الخط', 'Line'), tr('الحضور', 'Present'), tr('التقييم', 'Rating'), tr('الموبايل', 'Phone')],
    ...rows.map(e => [lang === 'ar' ? e.name : e.nameEn, lang === 'ar' ? e.role : e.roleEn, e.shift, lang === 'ar' ? e.line : lineEn(e.line), e.present ? tr('حاضر', 'Present') : tr('غايب', 'Absent'), e.rating, e.phone]),
  ]))

  return (
    <div>
      <PageHead
        eyebrow={tr('الفريق', 'People')}
        title={tr('الموظفين والورديات', 'People & shifts')}
        sub={tr('٣ ورديات على الخطوط — حضور وانصراف وتوزيع وتقييم.', 'Three shifts across the lines — attendance, assignment and ratings.')}
        action={<button className="btn btn-sm" onClick={exportCsv}><Download size={14} /> {tr('تصدير', 'Export')}</button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat label={tr('إجمالي الفريق', 'Headcount')} value={String(all.length)} icon={<Users size={16} />} />
        <Stat label={tr('حاضر دلوقتي', 'On site')} value={String(present)} icon={<UserCheck size={16} />} tone="ok" />
        <Stat label={tr('غياب', 'Absent')} value={String(all.length - present)} icon={<XCircle size={16} />} tone="bad" />
        <Stat label={tr('نسبة الحضور', 'Attendance')} value={String(Math.round((present / Math.max(1, all.length)) * 100))} unit="%" icon={<CheckCircle2 size={16} />} tone="cyan" />
      </div>

      <div className="grid lg:grid-cols-3 gap-3 mb-4">
        {(['A', 'B', 'C'] as const).map(s => {
          const total = all.filter(e => e.shift === s).length
          const p = all.filter(e => e.shift === s && e.present).length
          return (
            <Panel key={s} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg grid place-items-center text-[12.5px] font-bold" style={{ background: 'color-mix(in srgb, var(--brand) 16%, transparent)', color: 'var(--brand)' }}>{s}</span>
                  <span className="text-[13.5px] font-bold">{tr('وردية', 'Shift')} {s}</span>
                </div>
                <span className="num text-[13px] text-faint">{p}/{total}</span>
              </div>
              <Progress value={(p / Math.max(1, total)) * 100} tone={s === 'A' ? 'brand' : s === 'B' ? 'cyan' : 'ok'} />
              <div className="mt-2 text-[12px] text-faint">{tr('تغطية الوردية', 'Shift coverage')} {Math.round((p / Math.max(1, total)) * 100)}%</div>
            </Panel>
          )
        })}
      </div>

      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <SearchBox value={q} onChange={setQ} placeholder={tr('ابحث بالاسم أو الدور…', 'Search name or role…')} />
          <Select value={shift} onChange={setShift} className="w-[140px]" options={[{ value: 'all', label: tr('كل الورديات', 'All shifts') }, { value: 'A', label: `${tr('وردية', 'Shift')} A` }, { value: 'B', label: `${tr('وردية', 'Shift')} B` }, { value: 'C', label: `${tr('وردية', 'Shift')} C` }]} />
          <button className={`chip !py-2 ${onlyPresent ? '!text-ok !border-ok/40' : ''}`} onClick={() => setOnlyPresent(v => !v)}>{tr('الحاضرين بس', 'Present only')}</button>
          <span className="ms-auto text-[13px] text-faint num">{rows.length} {tr('موظف', 'people')}</span>
        </div>

        {rows.length === 0 && <EmptyState title={tr('مفيش نتايج', 'No matches')} />}

        <div className="overflow-x-auto -mx-1">
          <table className="tbl">
            <thead>
              <tr>
                <th>{tr('الاسم', 'Name')}</th>
                <th className="hidden sm:table-cell">{tr('الدور', 'Role')}</th>
                <th>{tr('الوردية', 'Shift')}</th>
                <th className="hidden md:table-cell">{tr('الخط', 'Line')}</th>
                <th className="hidden lg:table-cell">{tr('التقييم', 'Rating')}</th>
                <th>{tr('الحضور', 'Attendance')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(e => (
                <tr key={e.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full grid place-items-center text-[11.5px] font-bold shrink-0" style={{ background: 'var(--panel2)', color: 'var(--ink2)' }}>
                        {(lang === 'ar' ? e.name : e.nameEn).slice(0, 2)}
                      </span>
                      <div>
                        <div className="text-[13.5px] font-medium">{lang === 'ar' ? e.name : e.nameEn}</div>
                        <div className="text-[11.5px] text-faint num" dir="ltr">{e.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden sm:table-cell text-[13px] text-muted">{lang === 'ar' ? e.role : e.roleEn}</td>
                  <td><span className="chip !px-2 !py-0.5 num">{e.shift}</span></td>
                  <td className="hidden md:table-cell text-[13px] text-muted">{lang === 'ar' ? e.line : lineEn(e.line)}</td>
                  <td className="hidden lg:table-cell">
                    <span className="flex items-center gap-1 num text-[13px]"><Star size={11} className="text-brand" /> {e.rating}</span>
                  </td>
                  <td>
                    <button disabled={!edit} onClick={() => { toggleAttendance(e.id); toast(tr('اتحدّث الحضور', 'Attendance updated'), 'info') }}
                      className={`chip !py-1 ${e.present ? '!text-ok !border-ok/40' : '!text-faint'} ${edit ? 'cursor-pointer hover:!border-brand' : 'cursor-default'}`}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: e.present ? 'var(--ok)' : 'var(--ink3)' }} />
                      {e.present ? tr('حاضر', 'Present') : tr('غايب', 'Absent')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
