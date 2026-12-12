import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight } from 'lucide-react'
import { useStore } from '../../context/useStore'
import { ANATOMY_PARTS } from '../../data/sections'
import { getShoeById } from '../../data/shoes'
import { formatPrice } from '../../utils/cartHelpers'

gsap.registerPlugin(ScrollTrigger)

function clamp01(value) {
  return Math.min(Math.max(value, 0), 1)
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function ExplodedShoe() {
  const { openProduct } = useStore()
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const wholeRef = useRef(null)
  const partRefs = useRef([])
  const partImgRefs = useRef([])
  const labelRefs = useRef([])
  const mobileLegendRef = useRef(null)
  const ctaRef = useRef(null)

  const featuredBoot = getShoeById('phantom-pro')

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return undefined

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let scrollProgress = 0
    let rafId = 0
    let isVisible = false
    let stageSize = stage.offsetWidth || 440
    const startTime = performance.now()

    const resizeObserver = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width
      if (width) stageSize = width
    })
    resizeObserver.observe(stage)

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        scrollProgress = self.progress
      },
    })

    function renderFrame(now) {
      rafId = 0
      if (!isVisible || document.hidden) return

      const elapsed = (now - startTime) / 1000
      const p = scrollProgress

      // Explode envelope: rises cleanly 0.14->0.44, holds peak 0.44->0.76, reassembles 0.76->0.92
      const explodeIn = smoothstep(0.14, 0.44, p)
      const reassembleOut = 1 - smoothstep(0.75, 0.92, p)
      const explode = explodeIn * reassembleOut

      // Crossfade between whole shoe and 5 separated layers
      const layersIn = smoothstep(0.12, 0.22, p)
      const layersOut = 1 - smoothstep(0.86, 0.94, p)
      const layersOpacity = layersIn * layersOut
      const wholeOpacity = 1 - layersOpacity

      // Callout annotations visible during peak explosion (0.40 -> 0.78)
      const labelsIn = smoothstep(0.38, 0.5, p)
      const labelsOut = 1 - smoothstep(0.72, 0.81, p)
      const labelOpacity = labelsIn * labelsOut

      // Final CTA reveals once Grade 10 reassembles at 90% -> 100%
      const ctaIn = smoothstep(0.88, 0.96, p)

      const bobY = prefersReduced ? 0 : Math.sin(elapsed * 1.8) * 6

      if (wholeRef.current) {
        wholeRef.current.style.opacity = wholeOpacity.toFixed(3)
        wholeRef.current.style.transform = `translate3d(0, ${bobY.toFixed(2)}px, 0)`
      }

      ANATOMY_PARTS.forEach((part, idx) => {
        const layerEl = partRefs.current[idx]
        const imgEl = partImgRefs.current[idx]
        const labelEl = labelRefs.current[idx]
        if (!layerEl) return

        const floatPhase = elapsed * 1.55 + idx * 0.95
        const floatY = prefersReduced ? 0 : Math.sin(floatPhase) * 4.5 * explode
        const rockDeg = prefersReduced
          ? 0
          : Math.cos(floatPhase * 0.85) * 1.8 * explode

        const tx = part.x * stageSize * explode
        const ty = part.y * stageSize * explode + floatY
        const rot = part.r * explode + rockDeg
        const scale = 1 + (part.s - 1) * explode

        // Apply translation & rocking to the layer wrapper; apply scale ONLY to the image
        // so all 5 callout labels stay at uniform 100% typography size
        layerEl.style.opacity = layersOpacity.toFixed(3)
        layerEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`

        if (imgEl) {
          imgEl.style.transform = `scale(${scale.toFixed(3)})`
        }

        if (labelEl) {
          labelEl.style.opacity = labelOpacity.toFixed(3)
          labelEl.style.transform = `translateY(-50%) rotate(${(-rot).toFixed(2)}deg) translateX(${((1 - labelOpacity) * (part.side === 'left' ? -14 : 14)).toFixed(1)}px)`
        }
      })

      if (mobileLegendRef.current) {
        mobileLegendRef.current.style.opacity = labelOpacity.toFixed(3)
        mobileLegendRef.current.style.transform = `translate3d(0, ${((1 - labelOpacity) * 12).toFixed(1)}px, 0)`
      }

      if (ctaRef.current) {
        ctaRef.current.style.opacity = ctaIn.toFixed(3)
        ctaRef.current.style.transform = `translate3d(0, ${((1 - ctaIn) * 14).toFixed(1)}px, 0)`
        ctaRef.current.style.pointerEvents = ctaIn > 0.5 ? 'auto' : 'none'
      }

      if (isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    function wakeLoop() {
      if (isVisible && !document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    function handleVisibility() {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      } else {
        wakeLoop()
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible) {
          wakeLoop()
        } else if (rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { rootMargin: '160px 0px' },
    )
    io.observe(section)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      trigger.kill()
      io.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <section
      id="anatomy"
      ref={sectionRef}
      className="relative h-[400svh] bg-[#F2F2F2] text-[#171717]"
    >
      <div className="sticky top-0 flex h-svh w-full items-center justify-center overflow-hidden bg-[#F2F2F2]">
        {/* Soft pure-white studio spotlight center over silver-grey backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[78vh] w-[78vw] max-w-[920px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.9), rgba(242, 242, 242, 0.4) 50%, transparent 74%)',
          }}
        />

        {/* Top eyebrows */}
        <div className="pointer-events-none absolute top-[84px] right-5 left-5 z-20 flex items-center justify-between border-b border-[#E0E0E0] pb-3 sm:right-8 sm:left-8">
          <span className="mono text-[#171717]">
            05 · THE GAME CHANGERS · ANATOMY
          </span>
          <span className="mono hidden text-[#595959] sm:inline">
            PHANTOM PRO · 5 LAYERS
          </span>
        </div>

        {/* Upper-left display title + subtitle (compact enough to clear callouts at 1024px+) */}
        <div className="pointer-events-none absolute top-[124px] left-5 z-20 sm:top-[130px] sm:left-8 lg:top-[132px]">
          <h2 className="display m-0 flex flex-col text-[13vw] sm:text-[min(6vw,84px)] xl:text-[min(6.4vw,104px)]">
            <span className="text-[#171717]">BUILT</span>
            <span className="kr-stroke-light">TO WIN.</span>
          </h2>
          <p className="mt-3.5 hidden max-w-[215px] text-[13.5px] leading-relaxed text-[#333333] lg:block xl:max-w-[240px] xl:text-[14.5px]">
            Engineered for speed. Designed for control. Built to make every move
            count.
          </p>
        </div>

        {/* Centered 6-layer Square Stage (height-clamped & nudged right on lg+ to clear left title & callouts) */}
        <div
          ref={stageRef}
          className="relative z-10 aspect-square w-[min(76vw,38svh,300px)] translate-y-3 sm:w-[min(36vw,42svh,348px)] sm:translate-y-0 lg:w-[min(32vw,46svh,440px)] lg:translate-x-[8vw] xl:translate-x-[5vw] xl:w-[min(34vw,48svh,480px)]"
        >
          {/* Assembled flagship boot base state (0% and 100%) */}
          <img
            ref={wholeRef}
            src="/img/parts/parts-0-whole.webp"
            alt="STRIVO Phantom Pro assembled football boot"
            loading="lazy"
            decoding="async"
            draggable="false"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_28px_28px_rgba(23,23,23,0.2)] will-change-transform"
          />

          {/* 5 Separated Exploded Layers — explicit descending z-index so Upper paints above Outsole */}
          {ANATOMY_PARTS.map((part, idx) => {
            const isLeft = part.side === 'left'

            return (
              <div
                key={part.num}
                ref={(el) => {
                  partRefs.current[idx] = el
                }}
                style={{ opacity: 0, zIndex: ANATOMY_PARTS.length - idx }}
                className="pointer-events-none absolute inset-0 will-change-transform"
              >
                <img
                  ref={(el) => {
                    partImgRefs.current[idx] = el
                  }}
                  src={part.src}
                  alt={part.name}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="h-full w-full object-contain drop-shadow-[0_18px_20px_rgba(23,23,23,0.18)] will-change-transform"
                />

                {/* Desktop & Tablet Alternating Leader Callout */}
                <div
                  ref={(el) => {
                    labelRefs.current[idx] = el
                  }}
                  style={{ opacity: 0 }}
                  className={`absolute top-1/2 hidden w-[156px] items-center gap-2.5 sm:flex lg:w-[192px] lg:gap-3 xl:w-[215px] ${
                    isLeft
                      ? 'right-[90%] flex-row text-right lg:right-[95%]'
                      : 'left-[90%] flex-row-reverse text-left lg:left-[95%]'
                  }`}
                >
                  <div className="flex-1">
                    <span className="mono block text-[#595959]">{part.num}</span>
                    <p className="mt-0.5 text-[14px] font-semibold leading-tight text-[#171717] lg:text-[15px]">
                      {part.name}
                    </p>
                    <p className="mt-1 hidden text-[12px] leading-snug text-[#595959] lg:block">
                      {part.note}
                    </p>
                  </div>

                  {/* Horizontal technical grey divider + black target dot */}
                  <div
                    className={`flex shrink-0 items-center ${
                      isLeft ? 'flex-row' : 'flex-row-reverse'
                    }`}
                  >
                    <span className="h-[1px] w-6 bg-[#BDBDBD] lg:w-10" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#171717]" />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Mobile 2-Column Mono Legend (<640px) */}
        <div
          ref={mobileLegendRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute right-5 bottom-6 left-5 z-20 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#E0E0E0] pt-3 sm:hidden"
        >
          {ANATOMY_PARTS.map((part) => (
            <div key={part.num} className="mono flex items-baseline gap-1.5">
              <span className="text-[#595959]">{part.num}</span>
              <span className="truncate text-[#171717]">{part.name}</span>
            </div>
          ))}
        </div>

        {/* Final Reassembled CTA Pill (centered bottom on mobile, bottom-right on tablet/desktop) */}
        <button
          ref={ctaRef}
          type="button"
          onClick={() => openProduct(featuredBoot, stageRef.current)}
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="kr-shine absolute bottom-6 left-1/2 z-30 inline-flex h-11 -translate-x-1/2 cursor-pointer items-center gap-3 whitespace-nowrap rounded-full bg-[#171717] pr-1.5 pl-5 text-[13px] font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#333333] sm:right-8 sm:bottom-[7vh] sm:left-auto sm:translate-x-0 sm:text-[14px]"
        >
          <span>
            Shop {featuredBoot.name} · {formatPrice(featuredBoot.price)}
          </span>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
          </span>
        </button>
      </div>
    </section>
  )
}

export default ExplodedShoe
