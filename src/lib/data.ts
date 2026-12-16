import { mulberry32, pick, between, round } from './rng'
import type { Alert, Employee, Factory, Machine, MaintRequest, Part, ReportRecord, WorkOrder } from '../types'

export const FACTORIES: Factory[] = [
  { id: 'f1', name: 'مصنع العبور للبلاستيك', nameEn: 'Obour Plastics Plant', city: 'العبور — القليوبية', cityEn: 'Obour — Qalyubia', lines: ['بثق', 'حقن', 'تغليف'] },
  { id: 'f2', name: 'مصنع ٦ أكتوبر للتغليف', nameEn: '6th of October Packaging', city: '٦ أكتوبر — الجيزة', cityEn: '6th of October — Giza', lines: ['تغليف', 'طباعة', 'تعبئة'] },
  { id: 'f3', name: 'مصنع الإسكندرية المعدني', nameEn: 'Alexandria Metal Works', city: 'العامرية — الإسكندرية', cityEn: 'Amreya — Alexandria', lines: ['تجميع', 'طباعة', 'حقن'] },
]

const LINE_AR: Record<string, string> = { 'بثق': 'بثق', 'حقن': 'حقن', 'تغليف': 'تغليف', 'طباعة': 'طباعة', 'تعبئة': 'تعبئة', 'تجميع': 'تجميع' }
const LINE_EN: Record<string, string> = { 'بثق': 'Extrusion', 'حقن': 'Injection', 'تغليف': 'Packaging', 'طباعة': 'Printing', 'تعبئة': 'Filling', 'تجميع': 'Assembly' }
export const lineEn = (l: string) => LINE_EN[l] || l
export const lineAr = (l: string) => LINE_AR[l] || l

const NAME: Record<string, [string, string]> = {
  'بثق': ['باثق أفقي', 'Horizontal Extruder'],
  'حقن': ['ماكينة حقن', 'Injection Moulder'],
  'تغليف': ['خط تغليف', 'Packaging Line'],
  'طباعة': ['ماكينة طباعة', 'Printing Press'],
  'تعبئة': ['ماكينة تعبئة', 'Filling Machine'],
  'تجميع': ['خط تجميع', 'Assembly Line'],
}

const CODE: Record<string, string> = { 'بثق': 'EXT', 'حقن': 'INJ', 'تغليف': 'PKG', 'طباعة': 'PRT', 'تعبئة': 'FIL', 'تجميع': 'ASM' }

const now = Date.now()

function makeMachines(): Machine[] {
  const r = mulberry32(20241214)
  const out: Machine[] = []
  FACTORIES.forEach((f, fi) => {
    for (let i = 0; i < 12; i++) {
      const line = f.lines[i % f.lines.length]
      const idx = Math.floor(i / f.lines.length) + 1
      const status = pick(r, ['running', 'running', 'running', 'running', 'idle', 'maintenance', 'fault'] as const)
      const availability = round(status === 'fault' ? between(r, 52, 68) : status === 'maintenance' ? between(r, 64, 80) : between(r, 84, 97))
      const performance = round(status === 'fault' ? between(r, 48, 66) : status === 'maintenance' ? between(r, 62, 80) : between(r, 80, 96))
      const quality = round(status === 'fault' ? between(r, 84, 93) : between(r, 94, 99.5))
      const oee = round((availability * performance * quality) / 10000)
      const trend = Array.from({ length: 24 }, (_, k) => round(Math.max(32, Math.min(98, oee + Math.sin(k / 2.4 + i) * 5 + between(r, -3, 3)))))
      out.push({
        id: `${f.id}-m${i + 1}`,
        code: `${CODE[line]}-${String(i + 1).padStart(2, '0')}`,
        name: `${NAME[line][0]} ${idx}`,
        nameEn: `${NAME[line][1]} ${idx}`,
        factoryId: f.id,
        line,
        status,
        criticality: pick(r, ['high', 'medium', 'medium', 'low'] as const),
        oee, availability, performance, quality,
        temp: round(between(r, 46, status === 'fault' ? 96 : 78)),
        vibration: round(between(r, 0.8, status === 'fault' ? 9 : 5.4), 1),
        power: round(between(r, 8, 44)),
        installedAt: `${2016 + Math.floor(r() * 8)}-0${1 + Math.floor(r() * 9)}-1${Math.floor(r() * 9)}`,
        nextService: new Date(now + Math.floor(between(r, -6, 40)) * 864e5).toISOString().slice(0, 10),
        hours: Math.floor(between(r, 1200, 31000)),
        trend,
        _fi: fi,
      } as Machine & { _fi: number })
    }
  })
  return out
}

export const MACHINES: Machine[] = makeMachines()
export const machineById = (id: string) => MACHINES.find(m => m.id === id)

const PRODUCTS: [string, string][] = [
  ['عبوات PET ٥٠٠مل', 'PET bottle 500ml'], ['أغطية بلاستيك ٢٨مم', 'Plastic cap 28mm'],
  ['فيلم تغليف مرن', 'Flexible film roll'], ['كرتون مطبوع ٥ طبقات', '5-ply printed carton'],
  ['برطمان زجاجي ٣٧٠مل', 'Glass jar 370ml'], ['أنابيب ألمنيوم', 'Aluminium tubes'],
  ['عبوات مستحضرات تجميل', 'Cosmetic packs'], ['صناديق شحن', 'Shipping crates'],
]

function makeOrders(): WorkOrder[] {
  const r = mulberry32(7781)
  const out: WorkOrder[] = []
  for (let i = 0; i < 30; i++) {
    const f = FACTORIES[i % FACTORIES.length]
    const pool = MACHINES.filter(m => m.factoryId === f.id)
    const m = pick(r, pool)
    const [product, productEn] = pick(r, PRODUCTS)
    const status = pick(r, ['planned', 'running', 'running', 'paused', 'done', 'done'] as const)
    const qty = Math.floor(between(r, 500, 24000) / 100) * 100
    const done = status === 'done' ? qty : status === 'planned' ? 0 : Math.floor(qty * between(r, .15, .85))
    out.push({
      id: `wo-${1000 + i}`, code: `PO-${2400 + i}`, product, productEn,
      factoryId: f.id, line: m.line, machineId: m.id, qty, done, status,
      due: new Date(now + Math.floor(between(r, -3, 21)) * 864e5).toISOString().slice(0, 10),
      priority: pick(r, ['high', 'medium', 'medium', 'low'] as const),
      createdAt: now - Math.floor(between(r, 1, 20)) * 864e5,
    })
  }
  return out
}

const ISSUES: [string, string, string][] = [
  ['اهتزاز غير طبيعي في عمود الدوران', 'Abnormal vibration in drive shaft', 'vibration'],
  ['ارتفاع حرارة الأسطوانة عن الحد', 'Barrel temperature above limit', 'temp'],
  ['تسريب زيت من مانع التسرب', 'Oil leak at seal', 'temp'],
  ['توقف مفاجئ في منتصف الوردية', 'Sudden stop mid-shift', 'stop'],
  ['نسبة عيوب أعلى من الحد المسموح', 'Defect rate above tolerance', 'quality'],
  ['صيانة وقائية دورية ٥٠٠ ساعة', 'Scheduled 500-hour service', 'maintenance'],
  ['تلف حساس الضغط', 'Pressure sensor failure', 'vibration'],
  ['انحراف في مقاس المنتج', 'Product dimension drift', 'quality'],
]

function makeRequests(): MaintRequest[] {
  const r = mulberry32(9931)
  return Array.from({ length: 20 }, (_, i) => {
    const m = pick(r, MACHINES)
    const [issue, issueEn] = pick(r, ISSUES)
    return {
      id: `mr-${200 + i}`, code: `MR-${300 + i}`, machineId: m.id, factoryId: m.factoryId,
      issue, issueEn,
      severity: pick(r, ['critical', 'high', 'medium', 'low'] as const),
      status: pick(r, ['open', 'open', 'progress', 'progress', 'done'] as const),
      raisedAt: now - Math.floor(between(r, 1, 220)) * 36e5,
      assignee: pick(r, ['م. كريم سعيد', 'م. هشام فتحي', 'م. نور الدين', 'م. أحمد صبري']),
      type: pick(r, ['corrective', 'preventive'] as const),
    }
  })
}

function makeAlerts(): Alert[] {
  const r = mulberry32(4451)
  return Array.from({ length: 24 }, (_, i) => {
    const m = pick(r, MACHINES)
    const [message, messageEn, kind] = pick(r, ISSUES)
    return {
      id: `al-${500 + i}`, machineId: m.id, factoryId: m.factoryId,
      kind: kind as Alert['kind'],
      severity: pick(r, ['critical', 'high', 'high', 'medium', 'medium', 'low'] as const),
      status: pick(r, ['active', 'active', 'active', 'ack', 'resolved', 'resolved'] as const),
      message, messageEn, ts: now - Math.floor(between(r, 1, 420)) * 6e4,
    }
  })
}

const EMP: [string, string][] = [
  ['أحمد محمود', 'Ahmed Mahmoud'], ['منى عبد الله', 'Mona Abdullah'], ['كريم سعيد', 'Karim Said'],
  ['هشام فتحي', 'Hesham Fathy'], ['سارة إبراهيم', 'Sara Ibrahim'], ['مصطفى عادل', 'Mostafa Adel'],
  ['نورهان سمير', 'Nourhan Samir'], ['يوسف الشريف', 'Youssef ElSherif'], ['دينا فؤاد', 'Dina Fouad'],
  ['عمر خالد', 'Omar Khaled'], ['ريم حسن', 'Reem Hassan'], ['طارق منصور', 'Tarek Mansour'],
  ['إسلام رفعت', 'Islam Refaat'], ['مي جمال', 'Mai Gamal'], ['حسام الدين', 'Hossam Eldin'],
  ['فاطمة الزهراء', 'Fatma Elzahraa'], ['أيمن رشاد', 'Ayman Rashad'], ['شيماء علي', 'Shaimaa Ali'],
]

const EMP_ROLE: [string, string][] = [
  ['مشغّل ماكينة', 'Machine operator'], ['فني كهرباء', 'Electrical technician'],
  ['فني ميكانيكا', 'Mechanical technician'], ['مشرف خط', 'Line supervisor'],
  ['مراقب جودة', 'Quality inspector'], ['فني أتمتة', 'Automation technician'],
]

function makeEmployees(): Employee[] {
  const r = mulberry32(3312)
  return Array.from({ length: 30 }, (_, i) => {
    const f = FACTORIES[i % FACTORIES.length]
    const [name, nameEn] = EMP[i % EMP.length]
    const [role, roleEn] = pick(r, EMP_ROLE)
    return {
      id: `em-${i + 1}`, name: nameEn === EMP[i % EMP.length][1] ? name : name, nameEn,
      factoryId: f.id, role, roleEn,
      shift: pick(r, ['A', 'B', 'C'] as const), line: pick(r, f.lines),
      present: r() > .22, phone: `+2010${Math.floor(between(r, 10000000, 99999999))}`,
      rating: round(between(r, 3.2, 5), 1),
    }
  })
}

const PART_NAMES: [string, string][] = [
  ['سير ناقل PVC', 'PVC conveyor belt'], ['فلتر هواء صناعي', 'Industrial air filter'],
  ['حساس حرارة PT100', 'PT100 temperature probe'], ['بليّة أسطوانية 6204', 'Bearing 6204'],
  ['زيت هيدروليكي ٤٦', 'Hydraulic oil 46'], ['منشار قطع ٣٠٠مم', 'Cutting blade 300mm'],
  ['كابل طاقة ٣×٤', 'Power cable 3x4'], ['بلف هواء ٥/٢', 'Pneumatic valve 5/2'],
  ['حزام سير مسنن', 'Toothed drive belt'], ['مانع تسرب مطاطي', 'Rubber seal kit'],
]

function makeParts(): Part[] {
  const r = mulberry32(6612)
  return Array.from({ length: 22 }, (_, i) => {
    const f = FACTORIES[i % FACTORIES.length]
    const [name, nameEn] = PART_NAMES[i % PART_NAMES.length]
    const min = Math.floor(between(r, 4, 20))
    return {
      id: `pt-${i + 1}`, sku: `SP-${1000 + i * 7}`, name, nameEn, factoryId: f.id,
      qty: Math.floor(between(r, 0, 60)), min, unit: pick(r, ['قطعة', 'متر', 'لتر', 'كرتونة']),
      cost: Math.floor(between(r, 120, 4800)), supplier: pick(r, ['السويدي للصناعة', 'تكنو سبيرز', 'مصر للمستلزمات', 'دلتا للهيدروليك']),
    }
  })
}

export const seedOrders = makeOrders()
export const seedRequests = makeRequests()
export const seedAlerts = makeAlerts()
export const seedEmployees = makeEmployees()
export const seedParts = makeParts()

export const seedReports: ReportRecord[] = [
  { id: 'rp-1', name: 'تقرير الإنتاج اليومي', nameEn: 'Daily production report', rows: 30, at: now - 36e5 * 5, kind: 'production' },
  { id: 'rp-2', name: 'تحليل OEE الأسبوعي', nameEn: 'Weekly OEE analysis', rows: 12, at: now - 36e5 * 26, kind: 'oee' },
  { id: 'rp-3', name: 'سجل الصيانة', nameEn: 'Maintenance log', rows: 20, at: now - 36e5 * 51, kind: 'maintenance' },
]

export const oeeSeries = (machines: Machine[]) => {
  const n = 24
  return Array.from({ length: n }, (_, k) => {
    const t = new Date(now - (n - 1 - k) * 36e5)
    const vals = machines.map(m => m.trend[k] ?? m.oee)
    const avg = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length)
    return { label: `${String(t.getHours()).padStart(2, '0')}:00`, value: round(avg) }
  })
}

export const hourlyOutput = (seed = 12) => {
  const r = mulberry32(seed)
  return Array.from({ length: 12 }, (_, i) => ({ label: `${String(i * 2).padStart(2, '0')}`, value: Math.floor(between(r, 420, 980)) }))
}

export const oeeOf = (m: Machine) => round((m.availability * m.performance * m.quality) / 10000)
