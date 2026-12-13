import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MANIFESTO_TOKENS } from '../../data/sections'

gsap.registerPlugin(ScrollTrigger)

function Manifesto() {
  const sectionRef = useRef(null)
  const tokenRefs = useRef([])
  const barRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const total = MANIFESTO_TOKENS.length

    function applyProgress(progress) {
      const clamped = Math.min(Math.max(progress, 0), 1)
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${clamped.toFixed(4)})`
      }

      tokenRefs.current.forEach((node, idx) => {
        if (!node) return
        const token = MANIFESTO_TOKENS[idx]
        const start = (idx / total) * 0.86
        const end = start + 0.14
        const local = Math.min(Math.max((clamped - start) / (end - start), 0), 1)

        if (token.type === 'shoe') {
          const scale = 0.65 + local * 0.35
          node.style.opacity = local.toFixed(3)
          node.style.transform = `scale(${scale.toFixed(3)}) rotate(-6deg)`
        } else {
          node.style.setProperty('--lit', local.toFixed(3))
        }
      })
    }

    applyProgress(0.06)

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => applyProgress(self.progress),
    })

    return () => trigger.kill()
  }, [])

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative h-[300svh] bg-[#F2F2F2] text-[#171717]"
    >
      <div className="sticky top-0 flex h-svh w-full flex-col justify-between overflow-hidden bg-[#F2F2F2] px-5 pt-[84px] pb-8 sm:px-8">
        {/* Top eyebrows */}
        <div className="flex items-center justify-between">
          <span className="mono text-[#333333]">03 · BUILT FOR THE GAME</span>
          <span className="mono text-[#595959]">INSPIRE MATCHDAY PRO</span>
        </div>

        {/* Kinetic scroll-illuminated statement with 4 inline shoes */}
        <div className="mx-auto my-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-x-[0.22em] gap-y-[0.14em] py-4 text-center display text-[min(10.5vw,56px)] leading-[0.94] sm:text-[min(6.2vw,96px)]">
          {MANIFESTO_TOKENS.map((token, idx) => {
            if (token.type === 'shoe') {
              return (
                <span
                  key={`shoe-${idx}`}
                  ref={(el) => {
                    tokenRefs.current[idx] = el
                  }}
                  className="inline-flex h-[0.78em] w-[1.22em] items-center justify-center align-middle transition-[opacity,transform] duration-150 will-change-transform"
                  style={{ opacity: 0, transform: 'scale(0.65) rotate(-6deg)' }}
                >
                  <img
                    src={token.src}
                    alt={token.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain drop-shadow-[0_12px_16px_rgba(23,23,23,0.18)]"
                  />
                </span>
              )
            }

            const variantClass =
              token.variant === 'grad'
                ? 'kr-grad'
                : token.variant === 'hot'
                  ? 'kr-hot'
                  : token.variant === 'lime'
                    ? 'kr-lime'
                    : 'kr-word'

            return (
              <span
                key={`word-${idx}`}
                ref={(el) => {
                  tokenRefs.current[idx] = el
                }}
                className={variantClass}
                style={{ '--lit': 0 }}
              >
                {token.text}
              </span>
            )
          })}
        </div>

        {/* Bottom hairline scroll progress bar */}
        <div className="relative h-[1px] w-full overflow-hidden bg-[#E0E0E0]">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-[#171717]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </section>
  )
}

export default Manifesto
