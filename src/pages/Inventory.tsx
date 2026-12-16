import React, { useMemo, useState } from 'react'
import { AlertTriangle, Download, Minus, Package, Plus, Search, TrendingDown, Wallet } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { download, nf, toCsv } from '../lib/format'
import { PageHead, Panel, Pill, Stat, Progress, SearchBox, Select, EmptyState } from '../components/ui'
import { useAuth } from '../lib/auth'

export default function Inventory() {
  const { tr, lang } = useI18n()
  const { factoryId, parts, adjustPart, toast } = useStore()
  const { can } = useAuth()
  const edit = can('edit.inventory')

  const [q, setQ] = useState('')
  const [low, setLow] = useState('all')

  const all = parts.filter(p => p.factoryId === factoryId)
  const rows = useMemo(() => all.filter(p => {
    const s = q.trim().toLowerCase()
    const hit = !s || `${p.sku} ${p.name} ${p.nameEn} ${p.supplier}`.toLowerCase().includes(s)
    const lowHit = low === 'all' || (low === 'low' ? p.qty <= p.min : p.qty > p.min)
    return hit && lowHit
  }), [all, q, low])

  const value = all.reduce((a, p) => a + p.qty * p.cost, 0)
  const lowCount = all.filter(p => p.qty <= p.min).length
  const outCount = all.filter(p => p.qty === 0).length

  const exportCsv = () => download('factory-iq-inventory.csv', toCsv([
    [tr('الكود', 'SKU'), tr('القطعة', 'Part'), tr('الكمية', 'Qty'), tr('الحد الأدنى', 'Min'), tr('الوحدة', 'Unit'), tr('التكلفة', 'Cost'), tr('المورد', 'Supplier')],
    ...rows.map(p => [p.sku, lang === 'ar' ? p.name : p.nameEn, p.qty, p.min, p.unit, p.cost, p.supplier]),
  ]))

  return (
    <div>
      <PageHead
        eyebrow={tr('المخزون', 'Inventory')}
        title={tr('قطع الغيار', 'Spare parts')}
        sub={tr('كل قطعة بحد أدنى — أي واحدة تنزل تحته بتظهر كتحذير.', 'Every part has a minimum; anything below it is flagged.')}
        action={<button className="btn btn-sm" onClick={exportCsv}><Download size={14} /> {tr('تصدير', 'Export')}</button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat label={tr('أصناف', 'SKUs')} value={String(all.length)} icon={<Package size={16} />} />
        <Stat label={tr('تحت الحد', 'Below min')} value={String(lowCount)} icon={<AlertTriangle size={16} />} tone={lowCount ? 'bad' : 'ok'} />
        <Stat label={tr('خلصت خالص', 'Out of stock')} value={String(outCount)} icon={<TrendingDown size={16} />} tone="warn" />
        <Stat label={tr('قيمة المخزون', 'Stock value')} value={nf(value)} unit={tr('ج.م', 'EGP')} icon={<Wallet size={16} />} tone="cyan" />
      </div>

      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <SearchBox value={q} onChange={setQ} placeholder={tr('ابحث بالكود أو الاسم…', 'Search SKU or name…')} />
          <Select value={low} onChange={setLow} className="w-[170px]" options={[{ value: 'all', label: tr('كل الأصناف', 'All parts') }, { value: 'low', label: tr('تحت الحد فقط', 'Below minimum') }, { value: 'ok', label: tr('فوق الحد', 'Above minimum') }]} />
          <span className="ms-auto text-[13px] text-faint num">{rows.length} {tr('صنف', 'items')}</span>
        </div>

        {rows.length === 0 && <EmptyState icon={<Search size={18} />} title={tr('مفيش أصناف مطابقة', 'No matching parts')} />}

        <div className="overflow-x-auto -mx-1">
          <table className="tbl">
            <thead>
              <tr>
                <th>{tr('الكود', 'SKU')}</th>
                <th>{tr('القطعة', 'Part')}</th>
                <th>{tr('المخزون', 'Stock')}</th>
                <th className="hidden md:table-cell">{tr('المورد', 'Supplier')}</th>
                <th className="hidden sm:table-cell">{tr('التكلفة', 'Cost')}</th>
                <th>{tr('الحالة', 'Status')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(p => (
                <tr key={p.id}>
                  <td className="num text-[12.5px] text-faint">{p.sku}</td>
                  <td>
                    <div className="text-[13.5px] font-medium">{lang === 'ar' ? p.name : p.nameEn}</div>
                    <div className="text-[11.5px] text-faint mt-0.5">{tr('الحد الأدنى', 'min')} {p.min}</div>
                  </td>
                  <td>
                    <div className="min-w-[110px]">
                      <div className="flex items-center gap-2">
                        <Progress value={Math.min(100, (p.qty / Math.max(1, p.min * 3)) * 100)} tone={p.qty === 0 ? 'bad' : p.qty <= p.min ? 'warn' : 'ok'} height={4} />
                        <span className="num text-[13px] font-semibold whitespace-nowrap">{p.qty} <span className="text-faint text-[11.5px]">{p.unit}</span></span>
                      </div>
                    </div>
                  </td>
                  <td className="hidden md:table-cell text-[13px] text-muted">{p.supplier}</td>
                  <td className="hidden sm:table-cell num text-[13px]">{nf(p.cost)}</td>
                  <td><Pill tone={p.qty === 0 ? 'critical' : p.qty <= p.min ? 'medium' : 'ok'}>{p.qty === 0 ? tr('خلص', 'Out') : p.qty <= p.min ? tr('تحت الحد', 'Low') : tr('متاح', 'OK')}</Pill></td>
                  <td>
                    <div className="flex items-center gap-1 justify-end">
                      <button className="btn btn-icon btn-ghost !w-7 !h-7" disabled={!edit || p.qty === 0} onClick={() => adjustPart(p.id, -1)}><Minus size={12} /></button>
                      <button className="btn btn-icon btn-ghost !w-7 !h-7" disabled={!edit} onClick={() => { adjustPart(p.id, 1); toast(tr('اتحدّث المخزون', 'Stock updated'), 'info') }}><Plus size={12} /></button>
                    </div>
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
