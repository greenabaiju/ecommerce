import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { STREET_FRAMES } from '../../data/sections'

gsap.registerPlugin(ScrollTrigger)

function StreetLookbook() {
  const sectionRef = useRef(null)
  const portalRef = useRef(null)
  const outRef = useRef(null)
  const thereRef = useRef(null)
  const slideRefs = useRef([])
  const captionRef = useRef(null)

  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    const portal = portalRef.current
    if (!section || !portal) return undefined

    let lastSlide = -1

    function applyProgress(progress) {
      const clamped = Math.min(Math.max(progress, 0), 1)
      const isMobile = window.innerWidth < 640

      // Phase A (0 -> 0.25): expand rounded portrait clip-path portal to full bleed
      const openT = Math.min(clamped / 0.25, 1)
      const easedOpen = 1 - Math.pow(1 - openT, 3)

      const startTopBottom = isMobile ? 23 : 14
      const startLeftRight = isMobile ? 12 : 33
      const tb = startTopBottom * (1 - easedOpen)
      const lr = startLeftRight * (1 - easedOpen)
      const radius = 18 * (1 - easedOpen)
      portal.style.clipPath = `inset(${tb.toFixed(2)}% ${lr.toFixed(2)}% ${tb.toFixed(2)}% ${lr.toFixed(2)}% round ${radius.toFixed(1)}px)`

      // OUT / THERE part outward & dissolve as portal opens
      const titleOpacity = Math.max(0, 1 - openT * 1.45)
      if (outRef.current) {
        outRef.current.style.opacity = titleOpacity.toFixed(3)
        outRef.current.style.transform = isMobile
          ? `translate3d(0, ${(-openT * 48).toFixed(1)}px, 0)`
          : `translate3d(${(-openT * 80).toFixed(1)}px, 0, 0)`
      }
      if (thereRef.current) {
        thereRef.current.style.opacity = titleOpacity.toFixed(3)
        thereRef.current.style.transform = isMobile
          ? `translate3d(0, ${(openT * 48).toFixed(1)}px, 0)`
          : `translate3d(${(openT * 80).toFixed(1)}px, 0, 0)`
      }

      // Phase B (0.22 -> 1.0): 4 editorial full-bleed street slides
      const slideT = Math.max(0, (clamped - 0.22) / 0.78)
      const totalSlides = STREET_FRAMES.length
      const scaled = slideT * totalSlides
      const currentIdx = Math.min(totalSlides - 1, Math.floor(scaled))
      const withinSlide = Math.min(Math.max(scaled - currentIdx, 0), 1)

      slideRefs.current.forEach((imgEl, idx) => {
        if (!imgEl) return
        const isVisible = idx === currentIdx
        imgEl.style.opacity = isVisible ? '1' : '0'
        const zoom = idx === 0 && openT < 1
          ? 1.22 - easedOpen * 0.1
          : 1.12 - withinSlide * 0.08
        imgEl.style.transform = `scale(${zoom.toFixed(4)})`
      })

      if (captionRef.current) {
        const capOpacity = Math.min(Math.max((clamped - 0.14) / 0.08, 0), 1)
        captionRef.current.style.opacity = capOpacity.toFixed(3)
        captionRef.current.style.transform = `translate3d(0, ${((1 - capOpacity) * 18).toFixed(1)}px, 0)`
      }

      if (currentIdx !== lastSlide) {
        lastSlide = currentIdx
        setActiveSlide(currentIdx)
      }
    }

    applyProgress(0)

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => applyProgress(self.progress),
    })

    return () => trigger.kill()
  }, [])

  const currentFrame = STREET_FRAMES[activeSlide]

  return (
    <section
      id="street"
      ref={sectionRef}
      className="relative h-[460svh] bg-[#171717] text-[#FFFFFF]"
    >
      <div className="kr-grain sticky top-0 h-svh w-full overflow-hidden bg-[#171717]">
        {/* Top Metadata */}
        <div className="pointer-events-none absolute top-[84px] right-5 left-5 z-30 flex items-center justify-between sm:right-8 sm:left-8">
          <span className="mono text-[#FFFFFF]">04 · OWN THE PITCH</span>
          <span className="mono hidden text-[#BDBDBD] sm:inline">
            TESTED ON REAL PITCHES · INSPIRE
          </span>
        </div>

        {/* Expanding clip-path street photography portal */}
        <div
          ref={portalRef}
          className="absolute inset-0 z-10 overflow-hidden will-change-[clip-path]"
        >
          {STREET_FRAMES.map((frame, idx) => (
            <img
              key={frame.img}
              ref={(el) => {
                slideRefs.current[idx] = el
              }}
              src={frame.img}
              alt={frame.meta}
              loading="lazy"
              decoding="async"
              style={{
                objectPosition: frame.objectPosition,
                opacity: idx === 0 ? 1 : 0,
                transform: 'scale(1.22)',
              }}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out will-change-transform"
            />
          ))}

          {/* Atmospheric dark scrim for caption contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(23,23,23,0.52) 0%, rgba(51,51,51,0.18) 42%, rgba(23,23,23,0.68) 72%, rgba(23,23,23,0.95) 100%)',
            }}
          />
        </div>

        {/* Entry Portal Split Typography: OWN [portal] PITCH */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 grid grid-rows-[1fr_48vh_1fr] items-center px-5 pt-16 pb-4 select-none sm:grid-cols-[1fr_34vw_1fr] sm:grid-rows-1 sm:px-8 sm:pt-0 sm:pb-0"
        >
          <div
            ref={outRef}
            className="display self-end pb-4 text-center text-[18vw] text-[#FFFFFF] sm:self-center sm:pr-6 sm:pb-0 sm:text-right sm:text-[9.5vw]"
          >
            OWN
          </div>
          <div />
          <div
            ref={thereRef}
            className="display kr-stroke self-start pt-4 text-center text-[18vw] sm:self-center sm:pt-0 sm:pl-6 sm:text-left sm:text-[9.5vw]"
          >
            PITCH
          </div>
        </div>

        {/* Bottom Centered Editorial Caption + Bottom-Right Scroll Cue */}
        <div
          ref={captionRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-5 bottom-[9vh] z-30 flex flex-col items-center text-center sm:inset-x-8"
        >
          <p className="mono text-[#BDBDBD]">
            {currentFrame.index} — {currentFrame.meta}
          </p>
          <h2
            key={currentFrame.index}
            className="kr-fadein display mx-auto mt-3 mb-0 max-w-[16ch] text-[10vw] text-[#FFFFFF] drop-shadow-[0_12px_28px_rgba(0,0,0,0.6)] sm:text-[min(5.4vw,88px)]"
          >
            {currentFrame.heading}
          </h2>
        </div>

        <span className="mono pointer-events-none absolute right-8 bottom-6 z-30 hidden text-[#BDBDBD] sm:inline">
          SCROLL &darr;
        </span>
      </div>
    </section>
  )
}

export default StreetLookbook
