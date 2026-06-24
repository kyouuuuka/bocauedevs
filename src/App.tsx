import { useEffect, useState } from 'react'
import { GLSLHills } from '@/components/ui/glsl-hills'
import siteHtml from './site-content.html?raw'

export default function App() {
  // Theme is initialized from the <html> class set by the anti-flash script in index.html.
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('light')
      ? 'light'
      : 'dark',
  )

  // Sync the theme to the <html> class (which flips the CSS palette) and persist it.
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
    try {
      localStorage.setItem('boc-theme', theme)
    } catch {
      /* ignore storage failures (private mode, etc.) */
    }
  }, [theme])

  // Ported from the design's DCLogic: cinematic reveal, count-up metrics,
  // nav background on scroll, scroll-prompt fade, and contact form toggle.
  useEffect(() => {
    const nav = document.getElementById('nav')
    const prompt = document.getElementById('scrollPrompt')

    const primeReveals = () => {
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        const delay = el.dataset.delay || '0'
        el.style.transition = `opacity .7s ease ${delay}ms, transform .7s ease ${delay}ms`
        el.style.opacity = '0'
        el.style.transform = 'translateY(26px)'
      })
    }

    const runCount = (el: HTMLElement) => {
      if (el.dataset.counted === '1') return
      el.dataset.counted = '1'
      const raw = (el.textContent || '').trim()
      const m = raw.match(/^(\d+)(.*)$/)
      if (!m) return
      const target = parseInt(m[1], 10)
      const suffix = m[2] || ''
      const dur = 1300
      const start = performance.now()
      const tick = (now: number) => {
        const p = Math.min((now - start) / dur, 1)
        const e = 1 - Math.pow(1 - p, 3)
        el.textContent = Math.round(e * target) + suffix
        if (p < 1) requestAnimationFrame(tick)
      }
      el.textContent = '0' + suffix
      requestAnimationFrame(tick)
    }

    const revealPass = () => {
      const vh = window.innerHeight || 800
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        if (el.dataset.revealed === '1') return
        const r = el.getBoundingClientRect()
        if (r.top < vh * 0.9 && r.bottom > 0) {
          el.dataset.revealed = '1'
          el.style.opacity = '1'
          el.style.transform = 'none'
          if (el.hasAttribute('data-count')) runCount(el)
        }
      })
    }

    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0
      if (nav) nav.style.background = y > 40 ? 'var(--boc-bg)' : 'transparent'
      if (prompt) prompt.style.opacity = y > 140 ? '0' : '1'
      revealPass()
    }

    // light / dark theme toggle — drives React state, which flips the palette + hill color
    const themeToggle = document.getElementById('themeToggle')
    const onToggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'))
    themeToggle?.addEventListener('click', onToggleTheme)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', revealPass, { passive: true })

    primeReveals()
    onScroll()

    // contact form submit toggle (ported from the sc-if submitted/notSubmitted blocks)
    const form = document.getElementById('contactForm') as HTMLFormElement | null
    const success = document.getElementById('contactSuccess')
    const reset = document.getElementById('resetForm')

    const onSubmit = (e: Event) => {
      e.preventDefault()
      if (form) form.style.display = 'none'
      if (success) success.style.display = 'flex'
    }
    const onReset = () => {
      if (success) success.style.display = 'none'
      if (form) {
        form.style.display = 'flex'
        form.reset()
      }
    }

    form?.addEventListener('submit', onSubmit)
    reset?.addEventListener('click', onReset)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', revealPass)
      form?.removeEventListener('submit', onSubmit)
      reset?.removeEventListener('click', onReset)
      themeToggle?.removeEventListener('click', onToggleTheme)
    }
  }, [])

  return (
    <div
      className="boc-root"
      style={{
        position: 'relative',
        minHeight: '100vh',
        background: 'var(--boc-bg)',
        color: 'var(--boc-fg)',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        overflowX: 'hidden',
      }}
    >
      {/* GLSL hills as the hero background — fixed behind content, visible through the
          transparent hero; the .boc-rest wrapper is opaque so it covers the hills below. */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <GLSLHills width="100%" height="100%" color={theme === 'light' ? 0.28 : 0.6} />
      </div>

      <div
        style={{ position: 'relative', zIndex: 1 }}
        dangerouslySetInnerHTML={{ __html: siteHtml }}
      />
    </div>
  )
}
