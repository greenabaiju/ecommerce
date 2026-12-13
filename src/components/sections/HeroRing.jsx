import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react'
import { useStore } from '../../context/useStore'
import { getShoeById } from '../../data/shoes'
import { formatPrice } from '../../utils/cartHelpers'

const HeroShoe3DCanvas = lazy(() => import('../three/HeroShoe3DCanvas'))

// Curated Black Leather, Charcoal Knit Mesh, Silver & Crisp White Midsole Editions
const HERO_EDITIONS = [
  {
    shoeId: 'phantom-x',
    titleTop: 'PHANTOM',
    titleBottom: 'X',
    watermark: 'PHANTOM',
    editionLabel: 'BLACK / CHARCOAL / WHITE',
    specs: { weight: '215g', drop: '6mm', stack: '24mm' },
    swatchBg: '#1C1C1C',
    finish: {
      upperColor: '#666666',
      heelColor: '#2B2B2B',
      soleColor: '#FFFFFF',
      roughness: 0.66,
      metalness: 0.16,
      clearcoat: 0.56,
      envIntensity: 2.0,
      emissive: '#0B0B0B',
      soleEmissive: '#424242',
    },
  },
  {
    shoeId: 'velocity-pro',
    titleTop: 'VELOCITY',
    titleBottom: 'PRO',
    watermark: 'VELOCITY',
    editionLabel: 'GRAPHITE KNIT / WHITE',
    specs: { weight: '198g', drop: '5mm', stack: '22mm' },
    swatchBg: '#2C2C2C',
    finish: {
      upperColor: '#7D7D7D',
      heelColor: '#242424',
      soleColor: '#F5F5F5',
      roughness: 0.58,
      metalness: 0.24,
      clearcoat: 0.48,
      envIntensity: 2.2,
      emissive: '#0D0D0D',
      soleEmissive: '#3C3C3C',
    },
  },
  {
    shoeId: 'striker-elite',
    titleTop: 'STRIKER',
    titleBottom: 'ELITE',
    watermark: 'STRIKER',
    editionLabel: 'CARBON / SILVER SOLE',
    specs: { weight: '228g', drop: '7mm', stack: '25mm' },
    swatchBg: '#3D3D3D',
    finish: {
      upperColor: '#5C5C5C',
      heelColor: '#363636',
      soleColor: '#E8E8E8',
      roughness: 0.46,
      metalness: 0.36,
      clearcoat: 0.52,
      envIntensity: 2.35,
      emissive: '#0B0B0B',
      soleEmissive: '#343434',
    },
  },
  {
    shoeId: 'street-suede',
    titleTop: 'STREET',
    titleBottom: 'SUEDE',
    watermark: 'SUEDE',
    editionLabel: 'ASH GREY / WHITE',
    specs: { weight: '310g', drop: '8mm', stack: '27mm' },
    swatchBg: '#666666',
    finish: {
      upperColor: '#969696',
      heelColor: '#4A4A4A',
      soleColor: '#FFFFFF',
      roughness: 0.78,
      metalness: 0.1,
      clearcoat: 0.16,
      envIntensity: 1.85,
      emissive: '#101010',
      soleEmissive: '#444444',
    },
  },
  {
    shoeId: 'urban-knit',
    titleTop: 'URBAN',
    titleBottom: 'KNIT',
    watermark: 'URBAN',
    editionLabel: 'SILVER MIST / ONYX',
    specs: { weight: '265g', drop: '7mm', stack: '28mm' },
    swatchBg: '#8E8E8E',
    finish: {
      upperColor: '#BDBDBD',
      heelColor: '#3A3A3A',
      soleColor: '#F5F5F5',
      roughness: 0.56,
      metalness: 0.28,
      clearcoat: 0.34,
      envIntensity: 2.25,
      emissive: '#141414',
      soleEmissive: '#3C3C3C',
    },
  },
  {
    shoeId: 'phantom-pro',
    titleTop: 'PHANTOM',
    titleBottom: 'PRO',
    watermark: 'PHANTOM',
    editionLabel: 'CARBON KNIT / TITANIUM',
    specs: { weight: '192g', drop: '5mm', stack: '21mm' },
    swatchBg: '#111111',
    finish: {
      upperColor: '#484848',
      heelColor: '#1E1E1E',
      soleColor: '#EFEFEF',
      roughness: 0.3,
      metalness: 0.38,
      clearcoat: 0.74,
      envIntensity: 2.55,
      emissive: '#080808',
      soleEmissive: '#383838',
    },
  },
]

function HeroRing() {
  const { openProduct } = useStore()
  const sectionRef = useRef(null)
  const angleTextRef = useRef(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [isInspecting, setIsInspecting] = useState(false)
  const [autoSpin, setAutoSpin] = useState(true)
  const [resetSignal, setResetSignal] = useState(0)

  const activeEdition = HERO_EDITIONS[activeIndex]
  const activeShoe = getShoeById(activeEdition.shoeId)

  // Notify Header when Hero studio is behind the fixed navbar
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    let rafId = 0

    function syncHeaderTone() {
      const rect = section.getBoundingClientRect()
      const tone = rect.bottom > 84 ? 'studio' : 'solid'
      if (document.documentElement.dataset.heroHeaderTone !== tone) {
        document.documentElement.dataset.heroHeaderTone = tone
        window.dispatchEvent(
          new CustomEvent('inspire-hero-tone', { detail: tone }),
        )
      }
    }

    function onScroll() {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        syncHeaderTone()
      })
    }

    syncHeaderTone()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
      document.documentElement.dataset.heroHeaderTone = 'solid'
      window.dispatchEvent(
        new CustomEvent('inspire-hero-tone', { detail: 'solid' }),
      )
    }
  }, [])

  const handleInteractChange = useCallback((dragging) => {
    setIsInspecting(dragging)
  }, [])

  const handleAngleFrame = useCallback((deg) => {
    if (angleTextRef.current) {
      angleTextRef.current.textContent = `${String(deg).padStart(3, '0')}°`
    }
  }, [])

  function handleSelectEdition(nextIndex) {
    const wrapped = (nextIndex + HERO_EDITIONS.length) % HERO_EDITIONS.length
    setActiveIndex(wrapped)
  }

  return (
    <section
      id="collection"
      ref={sectionRef}
      className="relative min-h-svh w-full overflow-hidden border-b border-[#E0E0E0] bg-[#F2F2F2] text-[#171717] lg:h-svh lg:min-h-[700px] lg:max-h-[960px]"
    >
      {/* Premium Silver-White Studio Gradient (#FFFFFF -> #F2F2F2 -> #BDBDBD -> #777777) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 64% at 44% 46%, #FFFFFF 0%, #F2F2F2 38%, #BDBDBD 76%, #777777 100%)',
        }}
      />

      {/* Subtle Architectural Background Watermark Behind the 3D Sneaker */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden select-none"
      >
        <span
          key={activeEdition.watermark}
          className="display text-[25vw] leading-none tracking-[-0.02em] text-[#171717]/[0.055] transition-opacity duration-500 lg:text-[21vw]"
        >
          {activeEdition.watermark}
        </span>
      </div>

      {/* Foreground Responsive Layout with Single Shared 3D WebGL Canvas */}
      <div className="relative z-20 mx-auto flex min-h-svh w-full max-w-[1440px] flex-col justify-between px-5 pt-24 pb-8 sm:px-8 lg:pointer-events-none lg:h-full lg:min-h-0 lg:px-10 lg:pt-24 lg:pb-7">
        {/* Single Interactive 3D Canvas: Inline Stage on Mobile/Tablet, Full-Bleed Center on Desktop */}
        <div className="pointer-events-auto order-2 relative z-10 my-2 h-[42vh] min-h-[290px] w-full lg:absolute lg:inset-0 lg:order-none lg:my-0 lg:h-full">
          <Suspense
            fallback={
              <div className="pointer-events-none flex h-full w-full flex-col items-center justify-center gap-3">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E0E0E0] border-t-[#171717]" />
                <span className="mono text-[#777777]">LOADING 3D STUDIO...</span>
              </div>
            }
          >
            <HeroShoe3DCanvas
              activeFinish={activeEdition.finish}
              editionKey={activeEdition.shoeId}
              autoSpin={autoSpin}
              resetSignal={resetSignal}
              onInteractChange={handleInteractChange}
              onAngleFrame={handleAngleFrame}
            />
          </Suspense>
        </div>

        {/* Left Editorial Spec Column */}
        <div className="contents lg:relative lg:z-20 lg:flex lg:flex-1 lg:flex-row lg:items-center lg:justify-between">
          <div className="pointer-events-auto order-1 relative z-20 w-full max-w-[360px] lg:order-none lg:w-[300px] xl:w-[336px]">
            <p className="mono m-0 text-[10px] font-medium text-[#595959]">
              01 · {activeShoe.categoryLabel} · 0{activeIndex + 1} / 0
              {HERO_EDITIONS.length}
            </p>

            <h1 className="display mt-2.5 mb-0 flex flex-col text-[54px] leading-[0.86] text-[#171717] sm:text-[64px] lg:text-[68px] xl:text-[78px]">
              <span>{activeEdition.titleTop}</span>
              <span className="text-[#333333]">{activeEdition.titleBottom}</span>
            </h1>

            <p className="mono mt-3 mb-0 text-[10px] font-medium text-[#333333]">
              {activeEdition.editionLabel}
            </p>

            <p className="mt-3 mb-0 max-w-[30ch] text-[13px] leading-relaxed text-[#333333]">
              {activeShoe.note}
            </p>

            {/* 3 Inline Technical Specs (Weight / Drop / Stack) */}
            <div className="mt-5 flex items-center gap-5 border-y border-[#171717]/15 py-3">
              <div>
                <p className="m-0 text-[15px] font-semibold tracking-[-0.02em] text-[#171717]">
                  {activeEdition.specs.weight}
                </p>
                <p className="mono m-0 text-[9px] text-[#595959]">WEIGHT</p>
              </div>
              <span className="h-6 w-px bg-[#171717]/15" aria-hidden="true" />
              <div>
                <p className="m-0 text-[15px] font-semibold tracking-[-0.02em] text-[#171717]">
                  {activeEdition.specs.drop}
                </p>
                <p className="mono m-0 text-[9px] text-[#595959]">DROP</p>
              </div>
              <span className="h-6 w-px bg-[#171717]/15" aria-hidden="true" />
              <div>
                <p className="m-0 text-[15px] font-semibold tracking-[-0.02em] text-[#171717]">
                  {activeEdition.specs.stack}
                </p>
                <p className="mono m-0 text-[9px] text-[#595959]">STACK</p>
              </div>
            </div>

            {/* Prominent INR Price + Solid Black SHOP NOW CTA */}
            <div className="mt-5 flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2">
                <span className="mono text-[10px] text-[#595959]">MRP</span>
                <span className="text-[30px] font-bold tracking-[-0.03em] text-[#171717] sm:text-[32px]">
                  {formatPrice(activeShoe.price)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => openProduct(activeShoe, null)}
                className="kr-shine mono inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#171717] px-5 text-[11px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#333333]"
              >
                <span>SHOP NOW</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM-CENTER INTERACTIVE 6-EDITION CIRCULAR SWITCHER & DRAG HINT */}
        <div className="pointer-events-auto order-3 relative z-20 mt-3 flex max-w-full flex-col items-center gap-2.5 self-center lg:order-none lg:mt-0">
          <div className="flex max-w-full items-center gap-1 rounded-full border border-[#E0E0E0] bg-[#FFFFFF]/90 px-1.5 py-1.5 shadow-sm backdrop-blur-md sm:gap-2 sm:px-2.5">
            <button
              type="button"
              onClick={() => handleSelectEdition(activeIndex - 1)}
              aria-label="Previous footwear edition"
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-transparent text-[#333333] transition-colors hover:border-[#E0E0E0] hover:bg-[#F2F2F2] hover:text-[#171717] sm:h-8 sm:w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {HERO_EDITIONS.map((edition, idx) => {
                const shoe = getShoeById(edition.shoeId)
                const isActive = idx === activeIndex
                return (
                  <button
                    key={edition.shoeId}
                    type="button"
                    onClick={() => handleSelectEdition(idx)}
                    aria-label={`Select ${shoe.name}`}
                    aria-pressed={isActive}
                    title={`${shoe.name} — ${edition.editionLabel}`}
                    className={`relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border p-1 transition-all duration-200 sm:h-10 sm:w-10 ${
                      isActive
                        ? 'scale-105 border-[#171717] bg-[#FFFFFF] ring-2 ring-[#171717] ring-offset-2 ring-offset-[#FFFFFF] sm:scale-110'
                        : 'border-[#E0E0E0] bg-[#F2F2F2] opacity-80 hover:scale-105 hover:border-[#777777] hover:opacity-100'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 opacity-12"
                      style={{ backgroundColor: edition.swatchBg }}
                    />
                    <img
                      src={shoe.sideImg}
                      alt=""
                      decoding="async"
                      draggable="false"
                      className="relative z-10 h-full w-full object-contain"
                    />
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => handleSelectEdition(activeIndex + 1)}
              aria-label="Next footwear edition"
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-transparent text-[#333333] transition-colors hover:border-[#E0E0E0] hover:bg-[#F2F2F2] hover:text-[#171717] sm:h-8 sm:w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Interactive 360° Live Angle, Auto-Spin Toggle & Reset View Pill */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-[#E0E0E0]/80 bg-[#FFFFFF]/85 px-3.5 py-1 backdrop-blur-sm sm:gap-3">
            <span className="mono inline-flex items-center gap-1.5 text-[10px] text-[#333333]">
              <span>{isInspecting ? 'DRAGGING 360°' : '360° VIEW'}</span>
              <span
                ref={angleTextRef}
                className="font-semibold text-[#171717] tabular-nums"
              >
                000°
              </span>
            </span>
            <span className="h-3 w-px bg-[#BDBDBD]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setAutoSpin((prev) => !prev)}
              aria-pressed={autoSpin}
              className="mono inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[10px] text-[#171717] transition-colors hover:text-[#777777]"
            >
              {autoSpin ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>PAUSE</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  <span>ROTATE 360°</span>
                </>
              )}
            </button>
            <span className="h-3 w-px bg-[#BDBDBD]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => {
                setAutoSpin(true)
                setResetSignal((s) => s + 1)
              }}
              className="mono inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[10px] text-[#171717] transition-colors hover:text-[#777777]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>RESET</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroRing
