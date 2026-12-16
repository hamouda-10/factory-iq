import React, { useMemo, useState } from 'react'
import { ArrowUpRight, Download, Gauge, TrendingDown, TrendingUp } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { FACTORIES, MACHINES, lineEn } from '../lib/data'
import { download, toCsv } from '../lib/format'
import { PageHead, Panel, Pill, Progress, SectionHead, Stat, Segmented } from '../components/ui'
import { Gauge as GaugeChart, Heatmap, LineChart, BarChart } from '../components/charts'

export default function Analytics() {
  const { tr, lang } = useI18n()
  const { factoryId } = useStore()
  const factory = FACTORIES.find(f => f.id === factoryId) || FACTORIES[0]
  const machines = useMemo(() => MACHINES.filter(m => m.factoryId === factoryId), [factoryId])
  const [metric, setMetric] = useState<'oee' | 'availability' | 'quality'>('oee')

  const avg = (k: 'oee' | 'availability' | 'performance' | 'quality') => Math.round((machines.reduce((a, m) => a + m[k], 0) / machines.length) * 10) / 10
  const sorted = [...machines].sort((a, b) => b[metric] - a[metric])
  const best = sorted.slice(0, 3)
  const worst = sorted.slice(-3).reverse()

  const trend = Array.from({ length: 24 }, (_, k) => ({
    label: `${String(k).padStart(2, '0')}`,
    value: Math.round((machines.reduce((a, m) => a + (m.trend[k] ?? m.oee), 0) / machines.length) * 10) / 10,
  }))

  const lines = factory.lines
  const heat = lines.map(l => machines.filter(m => m.line === l).map(m => m.oee).concat(Array(Math.max(0, 8 - machines.filter(m => m.line === l).length)).fill(0)).slice(0, 8))
  const lossData = lines.map(l => {
    const ms = machines.filter(m => m.line === l)
    const lost = ms.reduce((a, m) => a + (100 - m.oee), 0) / Math.max(1, ms.length)
    return { label: lang === 'ar' ? l : lineEn(l), value: Math.round(lost) }
  })

  const exportCsv = () => download('factory-iq-oee.csv', toCsv([
    [tr('الماكينة', 'Machine'), tr('الخط', 'Line'), 'OEE', tr('الجاهزية', 'Availability'), tr('الأداء', 'Performance'), tr('الجودة', 'Quality')],
    ...machines.map(m => [lang === 'ar' ? m.name : m.nameEn, lang === 'ar' ? m.line : lineEn(m.line), m.oee, m.availability, m.performance, m.quality]),
  ]))

  return (
    <div>
      <PageHead
        eyebrow={tr('التحليلات', 'Analytics')}
        title={tr('تحليلات OEE', 'OEE analytics')}
        sub={tr('تفكيك المؤشر لثلاثة أجزاء: الجاهزية × الأداء × الجودة — وأين الخسارة الحقيقية.', 'The index split three ways — availability × performance × quality — and where the real loss sits.')}
        action={<button className="btn btn-sm" onClick={exportCsv}><Download size={14} /> {tr('تصدير', 'Export')}</button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat label="OEE" value={String(avg('oee'))} unit="%" delta={3.1} icon={<Gauge size={16} />} />
        <Stat label={tr('الجاهزية', 'Availability')} value={String(avg('availability'))} unit="%" delta={1.2} icon={<TrendingUp size={16} />} tone="cyan" />
        <Stat label={tr('الأداء', 'Performance')} value={String(avg('performance'))} unit="%" delta={-1.4} icon={<TrendingDown size={16} />} tone="warn" />
        <Stat label={tr('الجودة', 'Quality')} value={String(avg('quality'))} unit="%" delta={0.7} icon={<TrendingUp size={16} />} tone="ok" />
      </div>

      <div className="grid xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3 mb-4">
        <Panel className="p-4 sm:p-5">
          <SectionHead
            title={tr('اتجاه ٢٤ ساعة', '24-hour trend')}
            sub={tr('متوسط المصنع', 'Plant average')}
            action={<Segmented size="sm" value={metric} onChange={setMetric} options={[{ value: 'oee', label: 'OEE' }, { value: 'availability', label: tr('جاهزية', 'Avail') }, { value: 'quality', label: tr('جودة', 'Quality') }]} />}
          />
          <LineChart data={trend} height={240} color="var(--brand)" suffix="%" />
        </Panel>

        <Panel className="p-4 sm:p-5 flex flex-col items-center justify-center">
          <SectionHead title={tr('مؤشر المصنع', 'Plant index')} sub={tr('متوسط كل الماكينات', 'Average of all machines')} />
          <GaugeChart value={avg('oee')} size={200} label={tr('OEE', 'OEE')} tone={avg('oee') > 75 ? 'var(--ok)' : 'var(--warn)'} />
          <div className="w-full space-y-2 mt-3">
            {[
              { l: tr('الجاهزية', 'Availability'), v: avg('availability'), c: 'cyan' },
              { l: tr('الأداء', 'Performance'), v: avg('performance'), c: 'warn' },
              { l: tr('الجودة', 'Quality'), v: avg('quality'), c: 'ok' },
            ].map(x => (
              <div key={x.l}>
                <div className="flex items-center justify-between text-[12.5px] mb-1"><span className="text-muted">{x.l}</span><span className="num font-semibold">{x.v}%</span></div>
                <Progress value={x.v} tone={x.c} height={4} />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid xl:grid-cols-3 gap-3 mb-4">
        <Panel className="p-4 sm:p-5">
          <SectionHead title={tr('أفضل الماكينات', 'Top performers')} action={<Pill tone="ok"><ArrowUpRight size={11} />{tr('أعلى', 'Best')}</Pill>} />
          <div className="space-y-2.5">
            {best.map((m, i) => (
              <div key={m.id} className="flex items-center gap-2.5">
                <span className="num text-[12px] text-faint w-4">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium truncate">{lang === 'ar' ? m.name : m.nameEn}</div>
                  <Progress value={m[metric]} tone="ok" height={4} />
                </div>
                <span className="num text-[13px] font-bold text-ok">{m[metric]}%</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-4 sm:p-5">
          <SectionHead title={tr('محتاجة تدخّل', 'Needs intervention')} action={<Pill tone="critical">{tr('أقل', 'Lowest')}</Pill>} />
          <div className="space-y-2.5">
            {worst.map((m, i) => (
              <div key={m.id} className="flex items-center gap-2.5">
                <span className="num text-[12px] text-faint w-4">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium truncate">{lang === 'ar' ? m.name : m.nameEn}</div>
                  <Progress value={m[metric]} tone="bad" height={4} />
                </div>
                <span className="num text-[13px] font-bold text-bad">{m[metric]}%</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-4 sm:p-5">
          <SectionHead title={tr('الفاقد لكل خط', 'Loss by line')} sub={tr('١٠٠ ناقص OEE', '100 minus OEE')} />
          <BarChart data={lossData} height={160} color="var(--bad)" />
        </Panel>
      </div>

      <Panel className="p-4 sm:p-5">
        <SectionHead title={tr('خريطة حرارية — OEE لكل ماكينة', 'Heatmap — OEE per machine')} sub={tr('الصفوف خطوط والعداد ٨ ماكينات', 'Rows are lines, columns are machines')} />
        <Heatmap rows={lines.map(l => (lang === 'ar' ? l : lineEn(l)))} cols={Array.from({ length: 8 }, (_, i) => `M${i + 1}`)} values={heat} />
      </Panel>
    </div>
  )
}
