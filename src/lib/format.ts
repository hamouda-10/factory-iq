export const nf = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
export const pct = (n: number) => `${n.toFixed(1)}%`
export const money = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 })

export function relTime(ts: number, lang: 'ar' | 'en') {
  const diff = Math.max(1, Math.round((Date.now() - ts) / 1000))
  const m = Math.round(diff / 60)
  if (lang === 'ar') {
    if (diff < 60) return `منذ ${diff} ث`
    if (m < 60) return `منذ ${m} د`
    const h = Math.round(m / 60)
    if (h < 24) return `منذ ${h} س`
    return `منذ ${Math.round(h / 24)} ي`
  }
  if (diff < 60) return `${diff}s ago`
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}

export function dayLabel(ts: number, lang: 'ar' | 'en') {
  const d = new Date(ts)
  return d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: '2-digit', month: 'short' })
}

export function clock(ts: number) {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function download(name: string, content: string, type = 'text/csv;charset=utf-8') {
  const blob = new Blob(['\uFEFF' + content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function toCsv(rows: (string | number)[][]) {
  return rows.map(r => r.map(c => {
    const s = String(c ?? '')
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }).join(',')).join('\n')
}
