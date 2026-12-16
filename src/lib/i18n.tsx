import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Lang } from '../types'

type Ctx = { lang: Lang; setLang: (l: Lang) => void; tr: (ar: string, en: string) => string; dir: 'rtl' | 'ltr' }

const I18nCtx = createContext<Ctx>(null as unknown as Ctx)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('fiq.lang') as Lang) || 'ar')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('fiq.lang', lang)
  }, [lang])

  const setLang = useCallback((l: Lang) => setLangState(l), [])
  const tr = useCallback((ar: string, en: string) => (lang === 'ar' ? ar : en), [lang])

  const value = useMemo(() => ({ lang, setLang, tr, dir: lang === 'ar' ? ('rtl' as const) : ('ltr' as const) }), [lang, setLang, tr])
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>
}

export const useI18n = () => useContext(I18nCtx)
