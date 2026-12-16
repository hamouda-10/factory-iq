import React, { useMemo, useState } from 'react'
import { CheckCircle2, Download, Pause, Play, Plus, Boxes, Filter, TrendingUp } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { MACHINES, lineEn } from '../lib/data'
import { download, nf, toCsv } from '../lib/format'
import { PageHead, Panel, Pill, Progress, SearchBox, Select, Stat, Modal, EmptyState, SectionHead } from '../components/ui'
import { useAuth } from '../lib/auth'
import type { OrderStatus, WorkOrder } from '../types'

const stLabel: Record<OrderStatus, [string, string]> = { planned: ['مخطط', 'Planned'], running: ['شغال', 'Running'], paused: ['موقوف', 'Paused'], done: ['خلص', 'Done'] }
const stTone: Record<OrderStatus, 'ok' | 'medium' | 'low' | 'neutral'> = { planned: 'neutral', running: 'ok', paused: 'medium', done: 'low' }

export default function Production() {
  const { tr, lang } = useI18n()
  const { factoryId, orders, setOrderStatus, addOrder, toast } = useStore()
  const { can } = useAuth()
  const edit = can('edit.production')

  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ product: '', productEn: '', qty: '1000', machineId: '', due: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), priority: 'medium' })

  const fOrders = orders.filter(o => o.factoryId === factoryId)
  const rows = useMemo(() => fOrders.filter(o => {
    const s = q.trim().toLowerCase()
    return (!s || `${o.code} ${o.product} ${o.productEn}`.toLowerCase().includes(s)) && (status === 'all' || o.status === status)
  }), [fOrders, q, status])

  const done = fOrders.filter(o => o.status === 'done').length
  const produced = fOrders.reduce((a, o) => a + o.done, 0)
  const target = fOrders.reduce((a, o) => a + o.qty, 0)
  const adherence = Math.round((produced / Math.max(1, target)) * 100)

  const advance = (o: WorkOrder, s: OrderStatus) => {
    setOrderStatus(o.id, s)
    toast(tr(`الأمر ${o.code} بقى ${stLabel[s][0]}`, `Order ${o.code} is now ${stLabel[s][1].toLowerCase()}`))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const m = MACHINES.find(x => x.id === form.machineId) || MACHINES.find(x => x.factoryId === factoryId)!
    const id = `wo-${Date.now()}`
    addOrder({
      id, code: `PO-${2500 + Math.floor(Math.random() * 400)}`,
      product: form.product || 'منتج جديد', productEn: form.productEn || form.product || 'New product',
      factoryId, line: m.line, machineId: m.id, qty: Number(form.qty) || 1000, done: 0,
      status: 'planned', due: form.due, priority: form.priority as WorkOrder['priority'], createdAt: Date.now(),
    })
    setOpen(false); setForm({ ...form, product: '', productEn: '', qty: '1000' })
    toast(tr('اتضاف أمر إنتاج جديد', 'New work order created'))
  }

  const exportCsv = () => download('factory-iq-orders.csv', toCsv([
    [tr('الأمر', 'Order'), tr('المنتج', 'Product'), tr('الماكينة', 'Machine'), tr('الخط', 'Line'), tr('الكمية', 'Qty'), tr('المنجز', 'Done'), tr('الحالة', 'Status'), tr('التسليم', 'Due'), tr('الأولوية', 'Priority')],
    ...rows.map(o => [o.code, lang === 'ar' ? o.product : o.productEn, MACHINES.find(m => m.id === o.machineId)?.code || '', lang === 'ar' ? o.line : lineEn(o.line), o.qty, o.done, stLabel[o.status][lang === 'ar' ? 0 : 1], o.due, o.priority]),
  ]))

  return (
    <div>
      <PageHead
        eyebrow={tr('التشغيل', 'Operations')}
        title={tr('أوامر الإنتاج', 'Work orders')}
        sub={tr('ابدأ ووقّف وأكمل الأوامر — التقدم بيتحفظ ويتحدّث في لوحة التحكم والتقارير على طول.', 'Start, pause and complete orders — progress persists and updates the dashboard and reports instantly.')}
        action={
          <>
            <button className="btn btn-sm" onClick={exportCsv}><Download size={14} /> {tr('تصدير', 'Export')}</button>
            <button className="btn btn-primary btn-sm" disabled={!edit} onClick={() => setOpen(true)}><Plus size={14} /> {tr('أمر جديد', 'New order')}</button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat label={tr('أوامر مفتوحة', 'Open orders')} value={String(fOrders.filter(o => o.status !== 'done').length)} icon={<Boxes size={16} />} />
        <Stat label={tr('المنتج', 'Produced')} value={nf(produced)} unit={tr('وحدة', 'units')} icon={<TrendingUp size={16} />} tone="cyan" />
        <Stat label={tr('المستهدف', 'Target')} value={nf(target)} unit={tr('وحدة', 'units')} icon={<Boxes size={16} />} tone="warn" />
        <Stat label={tr('نسبة الإنجاز', 'Attainment')} value={String(adherence)} unit="%" icon={<CheckCircle2 size={16} />} tone={adherence > 70 ? 'ok' : 'warn'} />
      </div>

      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <SearchBox value={q} onChange={setQ} placeholder={tr('ابحث برقم الأمر أو المنتج…', 'Search order or product…')} />
          <Select value={status} onChange={setStatus} className="w-[150px]" options={[{ value: 'all', label: tr('كل الحالات', 'All statuses') }, ...(['planned', 'running', 'paused', 'done'] as OrderStatus[]).map(s => ({ value: s, label: tr(stLabel[s][0], stLabel[s][1]) }))]} />
          <span className="ms-auto text-[13px] text-faint num">{rows.length} {tr('أمر', 'orders')}</span>
        </div>

        {rows.length === 0 && <EmptyState icon={<Filter size={18} />} title={tr('مفيش أوامر مطابقة', 'No matching orders')} />}

        {rows.length > 0 && (
          <div className="overflow-x-auto -mx-1">
            <table className="tbl">
              <thead>
                <tr>
                  <th>{tr('الأمر', 'Order')}</th>
                  <th>{tr('المنتج', 'Product')}</th>
                  <th className="hidden md:table-cell">{tr('الماكينة', 'Machine')}</th>
                  <th>{tr('التقدم', 'Progress')}</th>
                  <th className="hidden sm:table-cell">{tr('التسليم', 'Due')}</th>
                  <th>{tr('الحالة', 'Status')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(o => {
                  const p = Math.round((o.done / o.qty) * 100)
                  const m = MACHINES.find(x => x.id === o.machineId)
                  return (
                    <tr key={o.id}>
                      <td>
                        <div className="num text-[13px] font-semibold">{o.code}</div>
                        <div className="text-[11.5px] text-faint mt-0.5">{lang === 'ar' ? o.line : lineEn(o.line)}</div>
                      </td>
                      <td className="text-[13.5px] font-medium">{lang === 'ar' ? o.product : o.productEn}</td>
                      <td className="hidden md:table-cell text-[13px] text-muted"><span className="num">{m?.code}</span></td>
                      <td>
                        <div className="min-w-[120px]">
                          <div className="flex items-center gap-2">
                            <Progress value={p} tone={p === 100 ? 'ok' : p > 40 ? 'brand' : 'warn'} height={5} />
                            <span className="num text-[12.5px] font-semibold whitespace-nowrap">{p}%</span>
                          </div>
                          <div className="num text-[11.5px] text-faint mt-1">{nf(o.done)} / {nf(o.qty)}</div>
                        </div>
                      </td>
                      <td className="hidden sm:table-cell num text-[13px] text-muted">{o.due}</td>
                      <td><Pill tone={stTone[o.status]}>{tr(stLabel[o.status][0], stLabel[o.status][1])}</Pill></td>
                      <td>
                        <div className="flex items-center gap-1 justify-end">
                          {edit && o.status !== 'running' && o.status !== 'done' && <button className="btn btn-icon btn-ghost !w-7 !h-7" title={tr('ابدأ', 'Start')} onClick={() => advance(o, 'running')}><Play size={13} /></button>}
                          {edit && o.status === 'running' && <button className="btn btn-icon btn-ghost !w-7 !h-7" title={tr('وقّف', 'Pause')} onClick={() => advance(o, 'paused')}><Pause size={13} /></button>}
                          {edit && o.status !== 'done' && <button className="btn btn-icon btn-ghost !w-7 !h-7 text-ok" title={tr('أكمل', 'Complete')} onClick={() => advance(o, 'done')}><CheckCircle2 size={13} /></button>}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Modal open={open} onClose={() => setOpen(false)} title={tr('أمر إنتاج جديد', 'New work order')}>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">{tr('اسم المنتج', 'Product name')}</label>
            <input className="input" required value={form.product} onChange={e => setForm({ ...form, product: e.target.value })} placeholder={tr('مثال: عبوات PET ٥٠٠مل', 'e.g. PET bottle 500ml')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{tr('الكمية', 'Quantity')}</label>
              <input className="input" type="number" min={100} step={100} value={form.qty} onChange={e => setForm({ ...form, qty: e.target.value })} />
            </div>
            <div>
              <label className="label">{tr('تاريخ التسليم', 'Due date')}</label>
              <input className="input" type="date" value={form.due} onChange={e => setForm({ ...form, due: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{tr('الماكينة', 'Machine')}</label>
              <Select value={form.machineId || MACHINES.find(m => m.factoryId === factoryId)!.id} onChange={v => setForm({ ...form, machineId: v })}
                options={MACHINES.filter(m => m.factoryId === factoryId).map(m => ({ value: m.id, label: `${m.code} — ${lang === 'ar' ? m.name : m.nameEn}` }))} />
            </div>
            <div>
              <label className="label">{tr('الأولوية', 'Priority')}</label>
              <Select value={form.priority} onChange={v => setForm({ ...form, priority: v })} options={[{ value: 'high', label: tr('عالية', 'High') }, { value: 'medium', label: tr('متوسطة', 'Medium') }, { value: 'low', label: tr('منخفضة', 'Low') }]} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-sm" onClick={() => setOpen(false)}>{tr('إلغاء', 'Cancel')}</button>
            <button type="submit" className="btn btn-primary btn-sm">{tr('أضف الأمر', 'Create order')}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
