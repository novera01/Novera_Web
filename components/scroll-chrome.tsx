'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

export default function ScrollChrome() {
  const [progress, setProgress] = useState(0)
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    let rafId = 0

    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0
      setProgress(pct)
      setShowTop(scrollTop > 420)
    }

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      {/* 2px Gold Scroll Progress Line */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-primary via-[#D8B26E] to-burgundy transition-[width] duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Back-to-Top Floating Pill (centered at bottom so it never overlaps Zalo/Hotline buttons) */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Cuộn lên đầu trang"
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-30 h-9 px-3.5 rounded-full bg-card/88 backdrop-blur-md border border-primary/40 text-primary shadow-md shadow-primary/10 flex items-center gap-1.5 text-[11px] font-semibold hover:bg-primary hover:text-primary-foreground transition-all duration-300 cursor-pointer whitespace-nowrap ${
          showTop
            ? 'opacity-90 hover:opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ArrowUp className="h-3.5 w-3.5" />
        <span>Lên đầu trang</span>
      </button>
    </>
  )
}
