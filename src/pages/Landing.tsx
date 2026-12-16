import React from 'react'
import { Link } from 'react-router-dom'
import {
  Activity, ArrowLeft, ArrowUpRight, BarChart3, Bell, Boxes, CheckCircle2, Cpu, Factory, FileSpreadsheet,
  Gauge, Github, Globe2, LayoutDashboard, LineChart as LineIcon, Lock, Moon, Radio, ShieldCheck, Sparkles, Sun, Users, Wrench, Zap
} from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useTheme } from '../lib/theme'
import { FACTORIES, MACHINES, oeeOf } from '../lib/data'
import { LineChart, Sparkline } from '../components/charts'
import { Logo, LogoMark } from '../components/Logo'
import { Pill } from '../components/ui'

export default function Landing() {
  const { tr, lang, setLang } = useI18n()
  const { theme, toggle } = useTheme()

  const avgOee = (MACHINES.reduce((a, m) => a + m.oee, 0) / MACHINES.length).toFixed(1)
  const running = MACHINES.filter(m => m.status === 'running').length
  const f1 = MACHINES.filter(m => m.factoryId === 'f1')
  const series = Array.from({ length: 24 }, (_, k) => ({
    label: `${String(k).padStart(2, '0')}`,
    value: Math.round(f1.reduce((a, m) => a + (m.trend[k] ?? m.oee), 0) / f1.length * 10) / 10,
  }))

  const features = [
    { icon: <LayoutDashboard size={19} />, ar: 'لوحة تحكم لحظية', en: 'Live control room', dar: 'مؤشرات OEE والجاهزية والجودة، رسم ٢٤ ساعة، ونشاط لحظي في شاشة واحدة.', den: 'OEE, availability and quality KPIs with a 24-hour chart and live activity.' },
    { icon: <Factory size={19} />, ar: 'ماكينات وحساسات', en: 'Machines & sensors', dar: '٣٦ ماكينة على ٣ مصانع، حالة كل ماكينة وحرارة واهتزاز وصفحة تفاصيل كاملة.', den: '36 machines across 3 plants with live temperature, vibration and detail pages.' },
    { icon: <Boxes size={19} />, ar: 'أوامر إنتاج فعلية', en: 'Real work orders', dar: 'ابدأ وأوقف وأكمل الأمر، والتقدم بيتحفظ ويتحدّث على طول في كل الشاشات.', den: 'Start, pause and complete orders; progress persists across every screen.' },
    { icon: <Wrench size={19} />, ar: 'صيانة وقائية وتصحيحية', en: 'Preventive maintenance', dar: 'طلبات صيانة بأولويات، مسار حالة كامل، وMTTR وMTBF محسوبين من البيانات.', den: 'Prioritised requests with a full status flow plus calculated MTTR and MTBF.' },
    { icon: <Users size={19} />, ar: 'ورديات وفريق', en: 'Shifts & people', dar: '٣ ورديات، حضور وانصراف، توزيع على الخطوط وتقييم أداء لكل فرد.', den: 'Three shifts, attendance, line assignment and performance for every person.' },
    { icon: <Radio size={19} />, ar: 'IoT بمحاكاة حقيقية', en: 'Simulated IoT', dar: 'قراءات جديدة كل ثانيتين، حدود قابلة للضبط، وتنبيه تلقائي أول ما حد يتخطى.', den: 'New readings every two seconds, editable thresholds and automatic alerts.' },
    { icon: <Bell size={19} />, ar: 'مركز تنبيهات', en: 'Alert center', dar: 'اطّلع أو حل أي تنبيه، سجل كامل بالوقت، وشارة غير مقروء في كل صفحة.', den: 'Acknowledge or resolve alerts with a full timestamped log and unread badge.' },
    { icon: <BarChart3 size={19} />, ar: 'تحليلات OEE', en: 'OEE analytics', dar: 'تفكيك Availability × Performance × Quality، أفضل وأسوأ الماكينات، وخريطة حرارية بالوردية.', den: 'A × P × Q breakdown, best and worst machines, and a shift heatmap.' },
    { icon: <FileSpreadsheet size={19} />, ar: 'تقارير CSV جاهزة', en: 'CSV reports', dar: 'صدّر الإنتاج والصيانة وOEE والتنبيهات بضغطة، مع سجل للتقارير اللي عملتها.', den: 'Export production, maintenance, OEE and alerts in one click with a report history.' },
  ]

  const screens = [
    { ar: 'لوحة التحكم', en: 'Dashboard' }, { ar: 'الماكينات', en: 'Machines' }, { ar: 'تفاصيل الماكينة', en: 'Machine detail' },
    { ar: 'الإنتاج', en: 'Production' }, { ar: 'الصيانة', en: 'Maintenance' }, { ar: 'الموظفين والورديات', en: 'People & shifts' },
    { ar: 'IoT لحظي', en: 'Live IoT' }, { ar: 'التنبيهات', en: 'Alerts' }, { ar: 'تحليلات OEE', en: 'OEE analytics' },
    { ar: 'التقارير', en: 'Reports' }, { ar: 'المخزون', en: 'Inventory' }, { ar: 'الإعدادات', en: 'Settings' },
  ]

  const roles = [
    { ar: 'مدير النظام', en: 'System Admin', d: 'كل المصانع والإعدادات' },
    { ar: 'مدير المصنع', en: 'Plant Manager', d: 'كل الوحدات والتقارير' },
    { ar: 'مدير الإنتاج', en: 'Production Manager', d: 'أوامر الإنتاج والورديات' },
    { ar: 'مهندس صيانة', en: 'Maintenance Engineer', d: 'الصيانة والماكينات' },
    { ar: 'مراقب جودة', en: 'Quality Inspector', d: 'الجودة والتحليلات' },
    { ar: 'مشغّل', en: 'Operator', d: 'تشغيل الماكينات فقط' },
  ]

  return (
    <div className="min-h-screen bg-bg text-ink overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-xl">
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          <Link to="/" aria-label="FACTORY IQ" className="shrink-0">
            <span className="sm:hidden"><LogoMark size={34} /></span>
            <span className="hidden sm:block"><Logo size={40} /></span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 ms-8 text-[13.5px] font-medium text-muted">
            <a href="#features" className="link-underline hover:text-ink transition-colors">{tr('المميزات', 'Features')}</a>
            <a href="#screens" className="link-underline hover:text-ink transition-colors">{tr('الشاشات', 'Screens')}</a>
            <a href="#roles" className="link-underline hover:text-ink transition-colors">{tr('الأدوار', 'Roles')}</a>
            <a href="#stack" className="link-underline hover:text-ink transition-colors">{tr('التقنية', 'Stack')}</a>
          </nav>

          <div className="ms-auto flex items-center gap-1.5">
            <button className="btn btn-icon btn-ghost" onClick={toggle} title={tr('الوضع', 'Theme')}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <button className="btn btn-icon btn-ghost" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} title={tr('اللغة', 'Language')}>
              <span className="text-[13px] font-bold">{lang === 'ar' ? 'EN' : 'ع'}</span>
            </button>
            <Link to="/login" className="btn btn-primary btn-sm sm:!h-[42px] sm:!px-4">
              {tr('افتح الديمو', 'Open demo')} <ArrowLeft size={15} className="rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="relative aurora overflow-hidden">
        <div className="absolute inset-0">
          <img src="/img/factory-hero-ai.webp" alt={lang === 'ar' ? 'تصوّر لمصنع ذكي: أذرع روبوتية وشاشات بيانات معلّقة في الهواء' : 'An imagined smart factory: robotic arms and floating data screens'}
            className="w-full h-full object-cover" style={{ objectPosition: lang === 'ar' ? '38% 45%' : '62% 45%', filter: 'brightness(1.12) saturate(1.05)' }} />
          <div className={`absolute inset-0 ${lang === 'ar' ? 'hero-scrim-ar' : 'hero-scrim-en'}`} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, var(--bg) 1%, transparent 42%)' }} />
        </div>
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
        <div className="relative max-w-[1560px] mx-auto px-4 sm:px-6 pt-12 sm:pt-16 lg:pt-20 pb-10">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-10 lg:gap-14 items-center">
            <div className="anim-up">
              <div className="inline-flex items-center gap-2 chip !py-1.5 !px-3 mb-5">
                <Sparkles size={13} className="text-brand" />
                <span>{tr('منصة SaaS لإدارة المصانع', 'Industrial plant SaaS')}</span>
                <span className="w-px h-3 bg-line" />
                <span className="text-brand font-semibold">{tr('نسخة 2.0', 'v2.0')}</span>
              </div>

              <h1 className={`${lang === 'ar' ? 'display' : 'display-latin'} text-balance`} style={{ fontSize: 'clamp(34px, 5.2vw, 62px)' }}>
                {lang === 'ar' ? (
                  <>مصنعك كله<br /><span style={{ color: 'var(--brand)' }}>في شاشة واحدة</span></>
                ) : (
                  <>Your whole plant<br /><span style={{ color: 'var(--brand)' }}>on one screen</span></>
                )}
              </h1>

              <p className="mt-5 text-[14px] sm:text-[15px] text-muted leading-relaxed max-w-xl">
                {tr(
                  'إنتاج، ماكينات، صيانة، ورديات، حساسات لحظية وتحليلات OEE — نظام واحد بدل عشر ملفات إكسل. عربي RTL أول، وإنجليزي بمبدّل.',
                  'Production, machines, maintenance, shifts, live sensors and OEE analytics — one system instead of ten spreadsheets. Arabic-first RTL with an English toggle.'
                )}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/login" className="btn btn-primary h-12 px-6 text-[14px]">
                  {tr('افتح الديمو المباشر', 'Open the live demo')} <ArrowLeft size={17} className="rtl:rotate-180" />
                </Link>
                <a href="#features" className="btn h-12 px-5 text-[13.5px]">
                  {tr('استكشف المميزات', 'Explore features')} <ArrowUpRight size={15} />
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-faint">
                <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-ok" /> {tr('عربي RTL + إنجليزي', 'Arabic RTL + English')}</span>
                <span className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-ok" /> {tr('٦ أدوار صلاحيات', '6 permission roles')}</span>
                <span className="flex items-center gap-1.5"><Radio size={13} className="text-ok" /> {tr('IoT لحظي', 'Live IoT')}</span>
                <span className="flex items-center gap-1.5"><Lock size={13} className="text-ok" /> {tr('بيانات محاكاة', 'Simulated data')}</span>
              </div>
            </div>

            {/* product frame */}
            <div className="anim-up" style={{ animationDelay: '.12s' }}>
              <div className="p-0 overflow-hidden glow-ring rounded-[18px] border border-line lg:w-[90%] lg:ms-auto"
                style={{ background: 'linear-gradient(165deg, var(--bg2), color-mix(in srgb, var(--bg2) 86%, #000))', boxShadow: 'var(--shadow)', transform: 'perspective(1400px) rotateY(-3deg)', transformOrigin: lang === 'ar' ? 'right center' : 'left center' }}>
                <div className="flex items-center gap-2 px-4 h-10 border-b border-line bg-bg2/70">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                  <span className="ms-3 num text-[12px] text-faint">factory-iq / dashboard</span>
                  <span className="ms-auto flex items-center gap-1.5 text-[11.5px] text-ok"><span className="w-1.5 h-1.5 rounded-full pulse-dot bg-ok" /> LIVE</span>
                </div>
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="eyebrow">{tr('لوحة التحكم', 'Control room')}</div>
                      <div className="text-[14px] font-bold mt-1">{lang === 'ar' ? FACTORIES[0].name : FACTORIES[0].nameEn}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Pill tone="ok">{running} {tr('شغال', 'running')}</Pill>
                      <Pill tone="neutral">{MACHINES.length} {tr('ماكينة', 'machines')}</Pill>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                    {[
                      { l: tr('OEE', 'OEE'), v: `${avgOee}%`, c: 'var(--brand)' },
                      { l: tr('الجاهزية', 'Availability'), v: '91.6%', c: 'var(--cyan)' },
                      { l: tr('الجودة', 'Quality'), v: '97.4%', c: 'var(--ok)' },
                      { l: tr('الأداء', 'Performance'), v: '88.9%', c: 'var(--warn)' },
                    ].map(k => (
                      <div key={k.l} className="panel-flat p-2.5">
                        <div className="text-[11.5px] text-faint">{k.l}</div>
                        <div className="num text-[15px] font-bold mt-1" style={{ color: k.c }}>{k.v}</div>
                      </div>
                    ))}
                  </div>

                  <div className="panel-flat p-3 mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[13px] font-semibold">{tr('اتجاه OEE — آخر ٢٤ ساعة', 'OEE trend — last 24h')}</span>
                      <span className="chip !py-0.5 !text-[11.5px] text-ok">+6.4%</span>
                    </div>
                    <LineChart data={series} height={130} color="var(--brand)" />
                  </div>

                  <div className="space-y-1.5">
                    {f1.slice(0, 3).map(m => (
                      <div key={m.id} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg border border-line/70 bg-bg2/50">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: m.status === 'running' ? 'var(--ok)' : m.status === 'fault' ? 'var(--bad)' : 'var(--warn)' }} />
                        <span className="num text-[12px] text-faint">{m.code}</span>
                        <span className="text-[13px] font-medium truncate">{lang === 'ar' ? m.name : m.nameEn}</span>
                        <span className="ms-auto flex items-center gap-2">
                          <Sparkline data={m.trend.slice(-10)} width={52} height={16} color={m.oee > 75 ? 'var(--ok)' : 'var(--warn)'} />
                          <span className="num text-[12.5px] font-bold">{m.oee}%</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ticker */}
      <div className="border-y border-line bg-bg2/60 overflow-hidden">
        <div className="marquee-track py-3">
          {[0, 1].map(k => (
            <div key={k} className="flex items-center gap-8 pe-8">
              {[
                tr('٣ مصانع', '3 plants'), tr('٣٦ ماكينة', '36 machines'), `${avgOee}% ${tr('متوسط OEE', 'avg OEE')}`,
                tr('١٢ شاشة', '12 screens'), tr('٦ أدوار', '6 roles'), tr('تنبيهات لحظية', 'Live alerts'),
                tr('تصدير CSV', 'CSV export'), tr('عربي RTL', 'Arabic RTL'), tr('وضع نهاري وليلي', 'Dark & light'),
              ].map(t => (
                <span key={t} className="flex items-center gap-8 text-[13px] text-faint whitespace-nowrap">
                  <span className="flex items-center gap-2"><Zap size={12} className="text-brand" />{t}</span>
                  <span className="w-1 h-1 rounded-full bg-line" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* factory photo band */}
      <section className="max-w-[1560px] mx-auto px-4 sm:px-6 pt-10">
        <div className="relative overflow-hidden rounded-[26px] border border-line anim-up" style={{ boxShadow: 'var(--shadow)' }}>
          <img src="/img/factory-band-ai.webp" alt={lang === 'ar' ? 'تصوّر لمصنع ذكي: خطوط إنتاج مربوطة بلوحة بيانات واحدة' : 'An imagined smart factory: production lines wired to one data board'}
            className="w-full h-[300px] sm:h-[380px] lg:h-[440px] object-cover" style={{ objectPosition: '50% 55%' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(6,8,11,.95) 4%, rgba(6,8,11,.55) 45%, rgba(6,8,11,.05) 100%)' }} />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
            <div className="eyebrow mb-2" style={{ color: 'rgba(255,255,255,.66)' }}>{tr('من داخل المصنع', 'From the shop floor')}</div>
            <h2 className="text-[24px] sm:text-[38px] font-bold text-white max-w-2xl leading-[1.35]" style={{ textShadow: '0 2px 18px rgba(0,0,0,.6)' }}>
              {tr('أرض المصنع نفسها، متوصّلة بشاشة واحدة', 'The shop floor itself, wired to one screen')}
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3 max-w-2xl">
              {[
                { v: '36', l: tr('ماكينة متصلة', 'connected machines') },
                { v: '2s', l: tr('قراءة حساسات', 'sensor readings') },
                { v: `${avgOee}%`, l: tr('متوسط OEE', 'average OEE') },
              ].map(k => (
                <div key={k.l} className="rounded-xl px-3 py-2.5" style={{ background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.18)', backdropFilter: 'blur(8px)' }}>
                  <div className="num text-[21px] font-bold text-white leading-none" dir="ltr">{k.v}</div>
                  <div className="text-[12px] mt-1" style={{ color: 'rgba(255,255,255,.75)' }}>{k.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* stats band */}
      <section className="max-w-[1560px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { v: '36', l: tr('ماكينة متصلة', 'connected machines'), i: <Factory size={16} /> },
            { v: '3', l: tr('مصانع في حساب واحد', 'plants in one account'), i: <Globe2 size={16} /> },
            { v: '12', l: tr('شاشة تشغيلية', 'operational screens'), i: <LayoutDashboard size={16} /> },
            { v: '2s', l: tr('تحديث قراءات IoT', 'IoT refresh rate'), i: <Activity size={16} /> },
          ].map((s, i) => (
            <div key={i} className="panel panel-hover p-4 sm:p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl grid place-items-center bg-panel2 border border-line text-brand shrink-0">{s.i}</div>
              <div>
                <div className="num text-[24px] font-bold leading-none">{s.v}</div>
                <div className="text-[13px] text-faint mt-1.5">{s.l}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* features */}
      <section id="features" className="max-w-[1560px] mx-auto px-4 sm:px-6 py-10 scroll-mt-20">
        <div className="max-w-2xl mb-8">
          <div className="eyebrow mb-3">{tr('المميزات', 'Capabilities')}</div>
          <h2 className="text-[clamp(26px,3.2vw,40px)] font-bold leading-[1.3]">
            {tr('كل حاجة محتاجها لإدارة مصنع', 'Everything it takes to run a plant')}
          </h2>
          <p className="text-[13.5px] text-muted mt-3">
            {tr('مش شاشات ديكور — كل زرار بيشتغل وكل رقم جاي من نفس طبقة البيانات.', 'Not decorative screens: every button works and every number comes from the same data layer.')}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 stagger">
          {features.map((f, i) => (
            <div key={i} className="panel panel-hover p-5">
              <div className="w-10 h-10 rounded-xl grid place-items-center mb-4" style={{ background: 'color-mix(in srgb, var(--brand) 14%, transparent)', color: 'var(--brand)' }}>{f.icon}</div>
              <h3 className="text-[14.5px] font-bold mb-1.5">{lang === 'ar' ? f.ar : f.en}</h3>
              <p className="text-[13.5px] text-muted leading-relaxed">{lang === 'ar' ? f.dar : f.den}</p>
            </div>
          ))}
        </div>
      </section>

      {/* screens */}
      <section id="screens" className="max-w-[1560px] mx-auto px-4 sm:px-6 py-10 scroll-mt-20">
        <div className="panel p-5 sm:p-8">
          <div className="grid lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-8">
            <div>
              <div className="eyebrow mb-3">{tr('الشاشات', 'Screens')}</div>
              <h2 className="text-[24px] font-bold leading-snug">{tr('١٢ شاشة مبنية على نفس طبقة البيانات', '12 screens on one shared data layer')}</h2>
              <p className="text-[13.5px] text-muted mt-3 leading-relaxed">
                {tr('تعديل أمر إنتاج في شاشة بيظهر في لوحة التحكم والتقارير فورًا. التنبيه اللي بيتحل بيختفي من الشارة في كل حاجة.', 'Change a work order and the dashboard and reports follow instantly. Resolve an alert and the badge clears everywhere.')}
              </p>
              <div className="mt-5 flex items-center gap-2 text-[13px] text-faint"><Gauge size={13} /> {tr('كل الأرقام حقيقية من نفس البيانات', 'All numbers come from the same dataset')}</div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {screens.map((s, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-line bg-bg2/60 px-3 py-2.5">
                  <span className="num text-[12px] text-brand font-bold">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[13.5px] font-medium">{lang === 'ar' ? s.ar : s.en}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* roles */}
      <section id="roles" className="max-w-[1560px] mx-auto px-4 sm:px-6 py-10 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <div className="eyebrow mb-3">{tr('الصلاحيات', 'Permissions')}</div>
            <h2 className="text-[clamp(24px,3vw,36px)] font-bold">{tr('صلاحيات حقيقية لكل دور', 'Real permissions for every role')}</h2>
          </div>
          <p className="text-[13.5px] text-muted max-w-md">{tr('كل دور بيشوف القوائم المسموح له بيها بس، والأزرار اللي مش من حقه بتتقفل.', 'Each role sees only its own menu, and actions outside its scope are locked.')}</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {roles.map((r, i) => (
            <div key={i} className="panel p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-full grid place-items-center text-[12.5px] font-bold shrink-0" style={{ background: 'linear-gradient(135deg,var(--brand),var(--brand2))', color: '#140d02' }}>
                {['SA', 'PM', 'PR', 'ME', 'QI', 'OP'][i]}
              </div>
              <div>
                <div className="text-[14px] font-bold">{lang === 'ar' ? r.ar : r.en}</div>
                <div className="text-[13px] text-faint mt-0.5">{lang === 'ar' ? r.d : r.en}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* stack */}
      <section id="stack" className="max-w-[1560px] mx-auto px-4 sm:px-6 py-10 scroll-mt-20">
        <div className="panel p-6 sm:p-8 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <div className="eyebrow mb-3">{tr('التقنية', 'Stack')}</div>
            <h2 className="text-[22px] font-bold mb-3">{tr('مبني صح من الأساس', 'Built properly from the ground up')}</h2>
            <p className="text-[13.5px] text-muted leading-relaxed mb-5">
              {tr('React + TypeScript + Vite + Tailwind، وطبقة services منفصلة جاهزة للاستبدال بـ API حقيقي. مفيش باك إند ولا قاعدة بيانات ولا دفع في النسخة دي.', 'React + TypeScript + Vite + Tailwind with an isolated services layer ready to swap for a real API. No backend, database or payments in this build.')}
            </p>
            <div className="flex flex-wrap gap-2">
              {['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'React Router', 'Cloudflare Pages', 'SVG charts', 'localStorage'].map(t => (
                <span key={t} className="chip">{t}</span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { i: <ShieldCheck size={17} />, t: tr('صلاحيات على مستوى المسار', 'Route-level permissions') },
              { i: <LineIcon size={17} />, t: tr('رسوم SVG خفيفة', 'Lightweight SVG charts') },
              { i: <Cpu size={17} />, t: tr('محاكاة حساسات كل ثانيتين', 'Sensors every 2s') },
              { i: <FileSpreadsheet size={17} />, t: tr('تصدير CSV حقيقي', 'Real CSV export') },
            ].map((x, i) => (
              <div key={i} className="panel-flat p-3.5 flex items-center gap-2.5 text-[13px] font-medium">
                <span className="text-brand">{x.i}</span>{x.t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-[1560px] mx-auto px-4 sm:px-6 py-12">
        <div className="relative overflow-hidden rounded-[26px] border border-line p-8 sm:p-12 text-center" style={{ background: 'linear-gradient(135deg, color-mix(in srgb, var(--brand) 16%, var(--bg2)), var(--bg2) 60%)' }}>
          <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
          <div className="relative">
            <h2 className="text-[clamp(26px,3.4vw,42px)] font-bold mb-3 leading-[1.3]">{tr('جرّب النظام دلوقتي', 'Try the system now')}</h2>
            <p className="text-[14px] text-muted max-w-xl mx-auto mb-6">
              {tr('ادخل بأي دور من الستة وشوف الصلاحيات بتتغيّر فعليًا. مفيش تسجيل ولا إيميل ولا كارت.', 'Sign in with any of the six roles and watch permissions change for real. No signup, no email, no card.')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/login" className="btn btn-primary h-12 px-7 text-[14px]">{tr('افتح الديمو', 'Open the demo')} <ArrowLeft size={17} className="rtl:rotate-180" /></Link>
              <a href="https://github.com/hamouda-10/factory-iq" target="_blank" rel="noreferrer" className="btn h-12 px-5"><Github size={16} /> {tr('الكود على GitHub', 'Source on GitHub')}</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <LogoMark size={34} />
            <div>
              <div className="display-latin text-[14px] font-extrabold">FACTORY IQ</div>
              <div className="text-[11.5px] text-faint">{tr('نسخة تجريبية · بيانات محاكاة', 'Demo build · simulated data')}</div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-[13px] text-faint">
            <Link to="/login" className="hover:text-ink transition-colors">{tr('الدخول', 'Sign in')}</Link>
            <a href="https://github.com/hamouda-10/factory-iq" target="_blank" rel="noreferrer" className="hover:text-ink transition-colors flex items-center gap-1"><Github size={13} /> GitHub</a>
            <span className="num">© {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
