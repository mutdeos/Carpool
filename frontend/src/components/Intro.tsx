import { useEffect, useRef, type CSSProperties } from 'react'

const WORDS: { word: string; line: string }[] = [
  { word: 'Networking', line: 'Meet the people already going your way.' },
  { word: 'Friendships', line: 'A road trip is the oldest way to make a friend.' },
  { word: 'Easy rides', line: 'No bus park. No crowds. Just a seat in a car.' },
  { word: 'Fast', line: 'Find a ride in seconds, call the driver, go.' },
  { word: 'Safe', line: 'Real names, real numbers, a community that looks out.' },
]

// Portion of the intro's scroll range used by the words; the rest is the final reveal.
const WORDS_START = 0.04
const WORDS_END = 0.82

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export function Intro({ onSkip }: { onSkip: () => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wordRefs = useRef<(HTMLDivElement | null)[]>([])
  const finaleRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current!
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0
    let h = 0
    let dpr = 1
    type Star = { x: number; y: number; z: number; px: number; py: number; hue: number }
    let stars: Star[] = []

    const spawn = (s: Partial<Star> = {}): Star => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: s.z ?? Math.random(),
      px: NaN,
      py: NaN,
      // mostly white, some violet / magenta / blue like distant nebulae
      hue: Math.random() < 0.72 ? -1 : [276, 292, 312, 222][Math.floor(Math.random() * 4)],
    })

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(clamp((w * h) / 900, 500, 2200))
      stars = Array.from({ length: count }, () => spawn())
    }
    resize()
    window.addEventListener('resize', resize)

    let progress = 0
    let lastScroll = window.scrollY
    let velocity = 0
    let raf = 0

    const readProgress = () => {
      const r = section.getBoundingClientRect()
      const total = r.height - window.innerHeight
      progress = clamp(-r.top / total)
    }

    const frame = () => {
      readProgress()
      const dy = window.scrollY - lastScroll
      lastScroll = window.scrollY
      velocity += (Math.abs(dy) * 0.00012 - velocity) * 0.08
      const speed = reduced ? 0 : 0.0016 + velocity + progress * 0.004

      // --- starfield -------------------------------------------------------
      const cx = w / 2
      const cy = h / 2
      const f = Math.max(w, h) * 0.55
      ctx.fillStyle = 'rgba(4, 3, 10, 0.42)'
      ctx.fillRect(0, 0, w, h)

      // nebula glow at the vanishing point, grows as you dive
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * (0.25 + progress * 0.5))
      g.addColorStop(0, `rgba(168, 60, 255, ${0.05 + progress * 0.09})`)
      g.addColorStop(0.5, `rgba(241, 61, 232, ${0.02 + progress * 0.03})`)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      for (const s of stars) {
        s.z -= speed
        if (s.z <= 0.02) Object.assign(s, spawn({ z: 1 }))
        const sx = cx + (s.x / s.z) * f * 0.5
        const sy = cy + (s.y / s.z) * f * 0.5
        if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) {
          Object.assign(s, spawn({ z: 1 }))
          continue
        }
        const depth = 1 - s.z
        const size = 0.25 + depth * depth * 2.4
        const alpha = clamp(depth * 1.3)
        const color = s.hue < 0 ? `rgba(255,255,255,${alpha})` : `hsla(${s.hue},100%,75%,${alpha})`
        if (!Number.isNaN(s.px) && speed > 0.004) {
          ctx.strokeStyle = color
          ctx.lineWidth = size
          ctx.beginPath()
          ctx.moveTo(s.px, s.py)
          ctx.lineTo(sx, sy)
          ctx.stroke()
        } else {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.arc(sx, sy, size, 0, Math.PI * 2)
          ctx.fill()
        }
        s.px = sx
        s.py = sy
      }

      // --- words -----------------------------------------------------------
      const span = (WORDS_END - WORDS_START) / WORDS.length
      WORDS.forEach((_, i) => {
        const el = wordRefs.current[i]
        if (!el) return
        const t = (progress - WORDS_START - i * span) / span // 0..1 while this word is on stage
        const visible = t > -0.05 && t < 1.05
        if (!visible) {
          el.style.opacity = '0'
          el.classList.remove('is-on')
          return
        }
        // approaches from deep space, holds, then flies past the camera
        const scale = t < 0.55 ? 0.35 + (t / 0.55) * 0.75 : 1.1 + Math.pow((t - 0.55) / 0.45, 2.2) * 5
        const opacity = t < 0.15 ? t / 0.15 : t > 0.78 ? clamp(1 - (t - 0.78) / 0.22) : 1
        const blur = t > 0.7 ? (t - 0.7) * 30 : t < 0.1 ? (0.1 - t) * 40 : 0
        el.style.opacity = String(clamp(opacity))
        el.style.transform = `translate(-50%, -50%) scale(${scale})`
        el.style.filter = blur ? `blur(${blur}px)` : 'none'
        el.classList.toggle('is-on', t > 0 && t < 1)
      })

      const fin = clamp((progress - WORDS_END - 0.02) / 0.12)
      if (finaleRef.current) {
        finaleRef.current.style.opacity = String(fin)
        finaleRef.current.style.transform = `translate(-50%, -50%) scale(${0.85 + fin * 0.15})`
      }
      if (hintRef.current) hintRef.current.style.opacity = String(clamp(1 - progress * 12))

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <section ref={sectionRef} className="intro" aria-label="Introduction">
      <div className="intro-stage">
        <canvas ref={canvasRef} className="intro-canvas" aria-hidden="true" />

        <div className="intro-brand">
          <span className="logo-mark" aria-hidden="true" />
          carpool<span className="dim">.rw</span>
        </div>
        <button className="intro-skip" onClick={onSkip}>
          Skip intro ↓
        </button>

        {WORDS.map(({ word, line }, i) => (
          <div key={word} ref={(el) => void (wordRefs.current[i] = el)} className="intro-word">
            <h2 aria-label={word}>
              {[...word].map((ch, j) => (
                <span key={j} style={{ '--i': j } as CSSProperties} aria-hidden="true">
                  {ch === ' ' ? '\u00a0' : ch}
                </span>
              ))}
            </h2>
            <p>{line}</p>
          </div>
        ))}

        <div ref={finaleRef} className="intro-finale">
          <p className="eyebrow">Kigali ⇄ every district</p>
          <h2>
            Tugende<span className="accent">.</span>
          </h2>
          <p className="intro-finale-sub">Let's go — together.</p>
        </div>

        <div ref={hintRef} className="intro-hint" aria-hidden="true">
          <span>Scroll to dive in</span>
          <span className="intro-hint-line" />
        </div>
      </div>
    </section>
  )
}
