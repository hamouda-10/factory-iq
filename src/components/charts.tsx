import React, { useId } from 'react'

type Pt = { label: string; value: number }

function smooth(pts: [number, number][]) {
  if (pts.length < 2) return ''
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[i + 1]
    const cx = (x0 + x1) / 2
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`
  }
  return d
}

export function Sparkline({ data, color = 'var(--brand)', width = 96, height = 30 }: { data: number[]; color?: string; width?: number; height?: number }) {
  const max = Math.max(...data, 1), min = Math.min(...data, 0)
  const span = max - min || 1
  const pts = data.map((v, i) => [(i / Math.max(1, data.length - 1)) * width, height - ((v - min) / span) * (height - 4) - 2] as [number, number])
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <path d={smooth(pts)} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity=".9" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2" fill={color} />
    </svg>
  )
}

export function LineChart({ data, height = 220, color = 'var(--brand)', color2, second, suffix = '', yTicks = 4, showArea = true, format }: {
  data: Pt[]; height?: number; color?: string; color2?: string; second?: Pt[]; suffix?: string; yTicks?: number; showArea?: boolean; format?: (n: number) => string
}) {
  const id = useId().replace(/:/g, '')
  const W = 720, H = height, pad = { t: 14, r: 8, b: 24, l: 34 }
  const all = [...data.map(d => d.value), ...(second || []).map(d => d.value)]
  const rawMax = Math.max(...all, 1)
  const rawMin = Math.min(...all, 0)
  const max = Math.ceil(rawMax / 10) * 10
  const min = Math.max(0, Math.floor(rawMin / 10) * 10)
  const span = max - min || 1
  const x = (i: number, len: number) => pad.l + (i / Math.max(1, len - 1)) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - (v - min) / span) * (H - pad.t - pad.b)
  const pts = data.map((d, i) => [x(i, data.length), y(d.value)] as [number, number])
  const pts2 = (second || []).map((d, i) => [x(i, second!.length), y(d.value)] as [number, number])
  const line = smooth(pts)
  const area = `${line} L ${pts[pts.length - 1][0]} ${H - pad.b} L ${pts[0][0]} ${H - pad.b} Z`
  const fmt = format || ((n: number) => `${Math.round(n)}`)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".32" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: yTicks + 1 }, (_, i) => {
        const v = min + (span / yTicks) * i
        const yy = y(v)
        return (
          <g key={i}>
            <line x1={pad.l} x2={W - pad.r} y1={yy} y2={yy} stroke="var(--line)" strokeDasharray="3 5" />
            <text x={pad.l - 8} y={yy + 3.5} textAnchor="end" fontSize="11.5" fill="var(--ink3)" fontFamily="Inter">{fmt(v)}{suffix}</text>
          </g>
        )
      })}
      {showArea && <path d={area} fill={`url(#g-${id})`} />}
      <path d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      {second && pts2.length > 0 && <path d={smooth(pts2)} fill="none" stroke={color2 || 'var(--cyan)'} strokeWidth="1.8" strokeDasharray="5 4" strokeLinecap="round" opacity=".9" />}
      {data.map((d, i) => (
        (i % Math.ceil(data.length / 6) === 0 || i === data.length - 1) && (
          <text key={i} x={x(i, data.length)} y={H - 6} textAnchor="middle" fontSize="11.5" fill="var(--ink3)" fontFamily="Inter">{d.label}</text>
        )
      ))}
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.4" fill={color} stroke="var(--bg)" strokeWidth="2" />
    </svg>
  )
}

export function BarChart({ data, height = 180, color = 'var(--brand)', suffix = '', compare, format }: { data: Pt[]; height?: number; color?: string; suffix?: string; compare?: number[]; format?: (n: number) => string }) {
  const W = 720, H = height, pad = { t: 18, r: 6, b: 28, l: 34 }
  const max = Math.max(...data.map(d => d.value), ...(compare || []), 1)
  const bw = (W - pad.l - pad.r) / data.length
  const barW = Math.min(44, bw * 0.5)
  const fmt = format || ((n: number) => `${Math.round(n)}`)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
      {[0, .5, 1].map(f => (
        <line key={f} x1={pad.l} x2={W - pad.r} y1={pad.t + f * (H - pad.t - pad.b)} y2={pad.t + f * (H - pad.t - pad.b)} stroke="var(--line)" strokeDasharray="3 5" />
      ))}
      {data.map((d, i) => {
        const h = Math.max(2, (d.value / max) * (H - pad.t - pad.b))
        const xx = pad.l + i * bw + (bw - barW) / 2
        return (
          <g key={i}>
            <rect x={xx} y={H - pad.b - h} width={barW} height={h} rx="5" fill={color} opacity={.9} />
            <text x={xx + barW / 2} y={H - pad.b - h - 5} textAnchor="middle" fontSize="11.5" fill="var(--ink2)" fontFamily="Inter">{fmt(d.value)}{suffix}</text>
            {compare && compare[i] !== undefined && (
              <rect x={xx} y={H - pad.b - (compare[i] / max) * (H - pad.t - pad.b)} width={barW} height={2} fill="var(--cyan)" rx="1" />
            )}
            <text x={xx + barW / 2} y={H - 9} textAnchor="middle" fontSize="11.5" fill="var(--ink3)" fontFamily="Inter">{d.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function Donut({ segments, size = 168, thickness = 16, center, sub }: { segments: { label: string; value: number; color: string }[]; size?: number; thickness?: number; center?: string; sub?: string }) {
  const total = segments.reduce((a, b) => a + b.value, 0) || 1
  const R = size / 2 - thickness / 2 - 2
  const C = 2 * Math.PI * R
  let offset = 0
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke="var(--line)" strokeWidth={thickness} />
        {segments.map((s, i) => {
          const len = (s.value / total) * C
          const el = <circle key={i} cx={size / 2} cy={size / 2} r={R} fill="none" stroke={s.color} strokeWidth={thickness} strokeDasharray={`${Math.max(0, len - 3)} ${C}`} strokeDashoffset={-offset} strokeLinecap="round" />
          offset += len
          return el
        })}
      </svg>
      <div className="absolute text-center">
        <div className="num text-[22px] font-bold leading-none">{center}</div>
        {sub && <div className="text-[12px] text-faint mt-1">{sub}</div>}
      </div>
    </div>
  )
}

export function Gauge({ value, size = 150, label, tone = 'var(--brand)' }: { value: number; size?: number; label?: string; tone?: string }) {
  const r = size / 2 - 12
  const circ = Math.PI * r
  const pctv = Math.max(0, Math.min(100, value))
  return (
    <div className="inline-grid place-items-center" style={{ width: size, height: size / 1.75 }}>
      <svg width={size} height={size / 1.75} viewBox={`0 0 ${size} ${size / 1.75}`}>
        <path d={`M 12 ${size / 2 - 8} A ${r} ${r} 0 0 1 ${size - 12} ${size / 2 - 8}`} fill="none" stroke="var(--line)" strokeWidth="10" strokeLinecap="round" />
        <path d={`M 12 ${size / 2 - 8} A ${r} ${r} 0 0 1 ${size - 12} ${size / 2 - 8}`} fill="none" stroke={tone} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${(pctv / 100) * circ} ${circ}`} />
        <text x={size / 2} y={size / 2 - 14} textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--ink)" fontFamily="Inter">{pctv.toFixed(1)}%</text>
        {label && <text x={size / 2} y={size / 2 - 1} textAnchor="middle" fontSize="11.5" fill="var(--ink3)">{label}</text>}
      </svg>
    </div>
  )
}

export function Heatmap({ rows, cols, values }: { rows: string[]; cols: string[]; values: number[][] }) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[520px]">
        <div className="grid gap-1" style={{ gridTemplateColumns: `64px repeat(${cols.length}, minmax(0,1fr))` }}>
          <div />
          {cols.map(c => <div key={c} className="text-[11.5px] text-faint text-center pb-1">{c}</div>)}
          {rows.map((r, ri) => (
            <React.Fragment key={r}>
              <div className="text-[12.5px] text-muted pe-2 flex items-center">{r}</div>
              {cols.map((_, ci) => {
                const v = values[ri]?.[ci] ?? 0
                const op = 0.12 + (v / 100) * 0.85
                return (
                  <div key={ci} title={`${r} · ${cols[ci]} · ${v}%`} className="h-7 rounded-[5px] grid place-items-center text-[11px] num transition-transform hover:scale-[1.06]"
                    style={{ background: `color-mix(in srgb, var(--brand) ${Math.round(op * 100)}%, transparent)`, color: op > .55 ? '#150d02' : 'var(--ink2)' }}>
                    {Math.round(v)}
                  </div>
                )
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  )
}
