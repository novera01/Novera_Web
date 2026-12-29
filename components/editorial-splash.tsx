'use client'

import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'

const SPLASH_KEY = 'novera_splash_seen_v1'

export default function EditorialSplash() {
  const { siteContent } = useStore()
  const [stage, setStage] = useState<'idle' | 'show' | 'exit' | 'done'>('idle')

  useEffect(() => {
    try {
      if (
        typeof window === 'undefined' ||
        window.location.pathname.startsWith('/admin') ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        sessionStorage.getItem(SPLASH_KEY)
      ) {
        setStage('done')
        return
      }
      sessionStorage.setItem(SPLASH_KEY, '1')
      setStage('show')

      const t1 = setTimeout(() => setStage('exit'), 700)
      const t2 = setTimeout(() => setStage('done'), 1250)
      return () => {
        clearTimeout(t1)
        clearTimeout(t2)
      }
    } catch {
      setStage('done')
    }
  }, [])

  if (stage === 'idle' || stage === 'done') return null

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        stage === 'exit'
          ? '-translate-y-full opacity-0 pointer-events-none'
          : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-3.5 px-6 text-center">
        <div className="h-16 w-16 rounded-full overflow-hidden border border-primary/50 shadow-lg shadow-primary/15 bg-card">
          <img
            src="/images/novera-logo.jpg"
            alt={siteContent.brand.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="font-serif text-3xl sm:text-4xl font-semibold tracking-[0.28em] text-foreground pl-[0.28em]">
          {siteContent.brand.name}
        </div>
        <div className="h-[1.5px] w-24 bg-gradient-to-r from-transparent via-primary to-transparent animate-splash-line" />
        <div className="text-[10px] uppercase tracking-[0.34em] text-primary font-semibold">
          {siteContent.brand.tagline}
        </div>
      </div>
    </div>
  )
}
