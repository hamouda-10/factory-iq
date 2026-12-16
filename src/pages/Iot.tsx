import React, { useEffect, useRef, useState } from 'react'
import { Activity, Pause, Play, Radio, Thermometer, Waves, Zap, Gauge as GaugeIcon, SlidersHorizontal, AlertTriangle } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useStore } from '../lib/store'
import { FACTORIES, MACHINES } from '../lib/data'
import { relTime } from '../lib/format'
import { PageHead, Panel, Pill, Progress, SectionHead, Toggle, EmptyState } from '../components/ui'
import { Sparkline } from '../components/charts'

export default function Iot() {
  const { tr, lang } = useI18n()
  const { factoryId, sensors, stream, setStream, settings, updateSettings, alerts, toast } = useStore()
  const factory = FACTORIES.find(f => f.id === factoryId) || FACTORIES[0]
  const machines = MACHINES.filter(m => m.factoryId === factoryId)
  const history = useRef<Record<string, number[]>>({})
  const [, force] = useState(0)

  useEffect(() => {
    machines.forEach(m => {
      const s = sensors[m.id]
      if (!s) return
      const arr = history.current[m.id] || (history.current[m.id] = m.trend.slice(-22))
      arr.push(s.temp)
      if (arr.length > 40) arr.shift()
    })
    force(v => v + 1)
  }, [sensors, machines])

  const breaches = machines.filter(m => {
    const s = sensors[m.id]
    return s && (s.temp > settings.thresholds.temp || s.vibration > settings.thresholds.vibration)
  })
  const liveAlerts = alerts.filter(a => a.factoryId === factoryId).slice(0, 6)

  return (
    <div>
      <PageHead
        eyebrow={tr('حساسات', 'Telemetry')}
        title={tr('IoT لحظي', 'Live IoT')}
        sub={tr('قراءات جديدة كل ثانيتين من كل ماكينة — اضبط الحدود وشوف التنبيهات بتتولد لوحدها.', 'Fresh readings every two seconds from every machine — set thresholds and watch alerts raise themselves.')}
        action={
          <>
            <button className={`btn btn-sm ${stream ? '' : 'btn-primary'}`} onClick={() => { setStream(!stream); toast(stream ? tr('تم إيقاف البث', 'Stream paused') : tr('تم تشغيل البث', 'Stream resumed'), 'info') }}>
              {stream ? <><Pause size={14} /> {tr('إيقاف مؤقت', 'Pause')}</> : <><Play size={14} /> {tr('تشغيل', 'Resume')}</>}
            </button>
            <span className="chip !py-2"><span className={`w-1.5 h-1.5 rounded-full ${stream ? 'pulse-dot' : ''}`} style={{ background: stream ? 'var(--ok)' : 'var(--ink3)' }} />{stream ? tr('بث مباشر', 'Live') : tr('موقوف', 'Paused')}</span>
          </>
        }
      />

      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-3">
        <div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 stagger">
            {machines.map(m => {
              const s = sensors[m.id]
              const hist = history.current[m.id] || m.trend.slice(-20)
              const hot = s && s.temp > settings.thresholds.temp
              const vib = s && s.vibration > settings.thresholds.vibration
              return (
                <Panel key={m.id} className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="min-w-0">
                      <div className="num text-[11.5px] text-faint">{m.code}</div>
                      <div className="text-[13.5px] font-bold truncate">{lang === 'ar' ? m.name : m.nameEn}</div>
                    </div>
                    {(hot || vib) ? <Pill tone="critical"><AlertTriangle size={10} /> {tr('تجاوز', 'Breach')}</Pill> : <Pill tone="ok">{tr('طبيعي', 'Normal')}</Pill>}
                  </div>

                  <div className="flex items-end justify-between gap-2 my-2">
                    <div>
                      <div className="num text-[24px] font-bold leading-none" dir="ltr" style={{ color: hot ? 'var(--bad)' : 'var(--ink)' }}>{s?.temp ?? m.temp}<span className="text-[14px] text-faint">°C</span></div>
                      <div className="text-[11.5px] text-faint mt-1">{tr('حرارة', 'Temp')}</div>
                    </div>
                    <Sparkline data={hist} width={92} height={34} color={hot ? 'var(--bad)' : 'var(--brand)'} />
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[12px]">
                    {[
                      { i: <Waves size={11} />, v: `${s?.vibration ?? m.vibration}`, l: tr('اهتزاز', 'Vib'), bad: vib },
                      { i: <Zap size={11} />, v: `${s?.power ?? m.power}`, l: 'kW', bad: false },
                      { i: <GaugeIcon size={11} />, v: `${s?.rpm ?? 1400}`, l: 'rpm', bad: false },
                    ].map((k, idx) => (
                      <div key={idx} className="rounded-lg border border-line/70 bg-bg2/50 px-2 py-1.5">
                        <div className="flex items-center gap-1 text-faint">{k.i}<span>{k.l}</span></div>
                        <div className={`num font-semibold mt-0.5 ${k.bad ? 'text-bad' : ''}`} dir="ltr">{k.v}</div>
                      </div>
                    ))}
                  </div>
                </Panel>
              )
            })}
          </div>
        </div>

        <div className="space-y-3">
          <Panel className="p-4">
            <SectionHead title={tr('حدود التنبيه', 'Alert thresholds')} sub={tr('أي قراءة تعدّيها بتولّد تنبيه', 'Readings above these raise alerts')} action={<SlidersHorizontal size={14} className="text-faint" />} />
            {[
              { k: 'temp' as const, l: tr('الحرارة', 'Temperature'), unit: '°C', min: 60, max: 100, step: 1 },
              { k: 'vibration' as const, l: tr('الاهتزاز', 'Vibration'), unit: 'mm/s', min: 2, max: 10, step: 0.1 },
              { k: 'pressure' as const, l: tr('الضغط', 'Pressure'), unit: 'bar', min: 3, max: 12, step: 0.1 },
            ].map(t => (
              <div key={t.k} className="mb-4 last:mb-0">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[13px] text-muted">{t.l}</span>
                  <span className="num text-[13px] font-semibold" dir="ltr">{settings.thresholds[t.k]} {t.unit}</span>
                </div>
                <input type="range" min={t.min} max={t.max} step={t.step} value={settings.thresholds[t.k]}
                  onChange={e => updateSettings({ thresholds: { ...settings.thresholds, [t.k]: Number(e.target.value) } })}
                  className="w-full accent-[var(--brand)] cursor-pointer" />
              </div>
            ))}
            <div className="pt-3 border-t border-line/70 flex items-center justify-between">
              <Toggle on={settings.sound} onChange={v => updateSettings({ sound: v })} label={tr('تنبيهات تلقائية', 'Auto alerts')} />
            </div>
          </Panel>

          <Panel className="p-4">
            <SectionHead title={tr('تجاوزات دلوقتي', 'Live breaches')} sub={`${breaches.length} ${tr('ماكينة', 'machines')}`} action={<Radio size={14} className="text-brand" />} />
            {breaches.slice(0, 5).map(m => {
              const s = sensors[m.id]
              return (
                <div key={m.id} className="flex items-center gap-2 py-2 border-b border-line/50 last:border-0">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--bad)' }} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium truncate">{lang === 'ar' ? m.name : m.nameEn}</div>
                    <div className="text-[11.5px] text-faint num" dir="ltr">{s?.temp}°C · {s?.vibration} mm/s</div>
                  </div>
                </div>
              )
            })}
            {breaches.length === 0 && <EmptyState icon={<Activity size={16} />} title={tr('كله في الحدود', 'All within limits')} />}
          </Panel>

          <Panel className="p-4">
            <SectionHead title={tr('آخر التنبيهات', 'Recent alerts')} />
            <div className="space-y-1.5">
              {liveAlerts.map(a => (
                <div key={a.id} className="text-[12.5px] flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full shrink-0" style={{ background: a.severity === 'critical' ? 'var(--bad)' : 'var(--warn)' }} />
                  <span className="truncate flex-1 text-muted">{lang === 'ar' ? a.message : a.messageEn}</span>
                  <span className="text-[11px] text-faint whitespace-nowrap">{relTime(a.ts, lang)}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
