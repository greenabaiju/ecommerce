import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useStore } from '../../context/useStore'
import { STARDUST_SPECKS } from '../../data/sections'
import { getShoeById, RING_ITEMS } from '../../data/shoes'
import { formatPrice } from '../../utils/cartHelpers'

const TOTAL_CARDS = RING_ITEMS.length
const ANGLE_STEP = 360 / TOTAL_CARDS // 45deg per card

function wrapDegrees(deg) {
  return ((((deg + 180) % 360) + 360) % 360) - 180
}

function computeRingMetrics() {
  if (typeof window === 'undefined') {
    return { panelWidth: 248, radius: 336 }
  }
  const vw = window.innerWidth
  const vh = window.innerHeight

  // Keep panel + floor reflection safely inside the open studio band
  // between the top HUD (~126px) and bottom H2 + CTA pill (~208px)
  const reservedVertical = vw < 640 ? 316 : 344
  const availableHeight = Math.max(210, vh - reservedVertical)
  const maxPanelWidthByHeight = availableHeight * 0.69

  let maxPanelWidthByWidth
  if (vw < 640) {
    maxPanelWidthByWidth = Math.min(vw * 0.48, 196)
  } else if (vw < 1024) {
    maxPanelWidthByWidth = Math.min(vw * 0.27, 232)
  } else {
    maxPanelWidthByWidth = Math.min(vw * 0.185, 260)
  }

  const panelWidth = Math.round(
    Math.max(136, Math.min(maxPanelWidthByWidth, maxPanelWidthByHeight)),
  )
  const radius = Math.round(panelWidth * 1.36)
  return { panelWidth, radius }
}

function ShoeRingCarousel() {
  const { openProduct } = useStore()

  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const ringRef = useRef(null)
  const panelRefs = useRef([])
  const shoeImgRefs = useRef([])
  const percentRef = useRef(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [metrics, setMetrics] = useState(computeRingMetrics)
  const [isDragging, setIsDragging] = useState(false)

  // Live animation state kept in refs for smooth 60fps manual rotation without re-renders
  const animRef = useRef({
    dragOffset: 0,
    dragVelocity: 0,
    currentAngle: 0,
    pointerTiltX: -6,
    targetTiltX: -6,
    activeIdx: 0,
    isPointerDown: false,
    pointerId: null,
    lastX: 0,
    moved: false,
    suppressClick: false,
    radius: computeRingMetrics().radius,
  })

  const ringShoes = useMemo(
    () =>
      RING_ITEMS.map((entry, idx) => ({
        ...entry,
        ringIndex: idx,
        shoe: getShoeById(entry.shoeId),
      })),
    [],
  )

  // Responsive cylinder radius & card width locked to both viewport width and height
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined

    function updateMetrics() {
      const next = computeRingMetrics()
      animRef.current.radius = next.radius
      setMetrics(next)
    }

    const observer = new ResizeObserver(updateMetrics)
    observer.observe(stage)
    window.addEventListener('resize', updateMetrics, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateMetrics)
    }
  }, [])

  // 60fps pure CSS 3D cylinder animation loop driven solely by manual drag/rotation (no scroll rotation)
  useEffect(() => {
    const section = sectionRef.current
    const ring = ringRef.current
    if (!section || !ring) return undefined

    const anim = animRef.current
    let rafId = 0
    let isVisible = true

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
      },
      { rootMargin: '120px 0px' },
    )
    io.observe(section)

    function renderLoop() {
      if (isVisible) {
        if (!anim.isPointerDown) {
          if (Math.abs(anim.dragVelocity) > 0.04) {
            anim.dragOffset += anim.dragVelocity
            anim.dragVelocity *= 0.92
          } else {
            anim.dragVelocity = 0
            // Gently settle onto the nearest boot card after manual drag momentum finishes
            const snapped = Math.round(anim.dragOffset / ANGLE_STEP) * ANGLE_STEP
            if (Math.abs(snapped - anim.dragOffset) > 0.02) {
              anim.dragOffset += (snapped - anim.dragOffset) * 0.1
            } else {
              anim.dragOffset = snapped
            }
          }
        }

        const targetAngle = anim.dragOffset

        // Smooth interpolation for responsive manual drag rotation
        anim.currentAngle += (targetAngle - anim.currentAngle) * 0.16
        anim.pointerTiltX += (anim.targetTiltX - anim.pointerTiltX) * 0.1

        ring.style.transform = `translateZ(${-anim.radius}px) rotateX(${anim.pointerTiltX.toFixed(2)}deg) rotateY(${anim.currentAngle.toFixed(2)}deg)`

        // Update dynamic diagonal sheen, depth fade & disable occluded back-facing touch targets
        for (let i = 0; i < TOTAL_CARDS; i++) {
          const panel = panelRefs.current[i]
          if (!panel) continue
          const worldDeg = wrapDegrees(i * ANGLE_STEP + anim.currentAngle)
          const rad = (worldDeg * Math.PI) / 180
          const facing = Math.cos(rad) // 1 at front, -1 at back
          const sheenPct = 50 + Math.sin(rad) * 48
          const opacity = 0.34 + ((facing + 1) / 2) * 0.66
          const isOccluded = facing < 0.25
          panel.style.setProperty('--sheen', `${sheenPct.toFixed(1)}%`)
          panel.style.opacity = opacity.toFixed(3)
          panel.style.pointerEvents = isOccluded ? 'none' : 'auto'
          panel.tabIndex = isOccluded ? -1 : 0
          panel.setAttribute('aria-hidden', isOccluded ? 'true' : 'false')
        }

        // Sync active front card index
        const frontIdx =
          ((Math.round(-anim.currentAngle / ANGLE_STEP) % TOTAL_CARDS) +
            TOTAL_CARDS) %
            TOTAL_CARDS || 0
        if (frontIdx !== anim.activeIdx) {
          anim.activeIdx = frontIdx
          setActiveIndex(frontIdx)
        }

        // Sync live manual rotation angle HUD (000deg..359deg)
        if (percentRef.current) {
          const deg = ((Math.round(-anim.currentAngle) % 360) + 360) % 360
          percentRef.current.textContent = `${String(deg).padStart(3, '0')}°`
        }
      }

      rafId = window.requestAnimationFrame(renderLoop)
    }

    rafId = window.requestAnimationFrame(renderLoop)

    return () => {
      io.disconnect()
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  function handlePointerDown(event) {
    if (event.button !== 0) return
    const anim = animRef.current
    anim.isPointerDown = true
    anim.pointerId = event.pointerId
    anim.lastX = event.clientX
    anim.moved = false
    anim.suppressClick = false
    anim.dragVelocity = 0
  }

  function handlePointerMove(event) {
    const anim = animRef.current
    if (event.pointerType === 'mouse' && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect()
      const normY = ((event.clientY - rect.top) / rect.height) * 2 - 1
      anim.targetTiltX = -6 - normY * 4.5
    }

    if (!anim.isPointerDown || anim.pointerId !== event.pointerId) return
    const dx = event.clientX - anim.lastX
    if (!anim.moved && Math.abs(dx) < 5) return
    if (!anim.moved) {
      anim.moved = true
      setIsDragging(true)
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // Ignore synthetic pointer capture failure
      }
    }
    anim.lastX = event.clientX
    const degDelta = dx * 0.32
    anim.dragOffset += degDelta
    anim.dragVelocity = degDelta
  }

  function handlePointerUp(event) {
    const anim = animRef.current
    if (!anim.isPointerDown || anim.pointerId !== event.pointerId) return
    anim.isPointerDown = false
    anim.pointerId = null
    if (anim.moved) {
      anim.suppressClick = true
      setIsDragging(false)
      try {
        event.currentTarget.releasePointerCapture(event.pointerId)
      } catch {
        // Ignore already released pointer capture
      }
    }
  }

  function handleKeyDown(event) {
    const anim = animRef.current
    if (event.key === 'ArrowRight') {
      anim.dragVelocity = 0
      anim.dragOffset =
        Math.round(anim.dragOffset / ANGLE_STEP) * ANGLE_STEP - ANGLE_STEP
      event.preventDefault()
    } else if (event.key === 'ArrowLeft') {
      anim.dragVelocity = 0
      anim.dragOffset =
        Math.round(anim.dragOffset / ANGLE_STEP) * ANGLE_STEP + ANGLE_STEP
      event.preventDefault()
    }
  }

  function handlePointerLeave() {
    const anim = animRef.current
    anim.targetTiltX = -6
    if (anim.isPointerDown) {
      anim.isPointerDown = false
      anim.pointerId = null
      setIsDragging(false)
    }
  }

  function handleCardClick(shoe, idx) {
    const anim = animRef.current
    if (anim.suppressClick) {
      anim.suppressClick = false
      return
    }
    openProduct(shoe, shoeImgRefs.current[idx])
  }

  const activeEntry = ringShoes[activeIndex] || ringShoes[0]
  const activeShoe = activeEntry.shoe

  return (
    <section
      id="ring-showcase"
      ref={sectionRef}
      className="relative h-svh min-h-[680px] border-b border-[#E0E0E0] bg-[#FFFFFF] text-[#171717]"
    >
      <div
        ref={stageRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className={`kr-grain relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#FFFFFF] select-none touch-pan-y focus:outline-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Subtle Center Studio Spotlight Halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[110vh] w-[140vw] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(ellipse 56% 50% at 50% 45%, #F2F2F2 0%, rgba(242, 242, 242, 0.55) 48%, transparent 74%)',
          }}
        />

        {/* 22 Floating Monochrome Stardust Specks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {STARDUST_SPECKS.map((speck, idx) => (
            <span
              key={idx}
              className="kr-speck"
              style={{
                left: speck.left,
                top: speck.top,
                width: `${speck.size}px`,
                height: `${speck.size}px`,
                '--dur': speck.dur,
                '--delay': speck.delay,
                '--dx': speck.dx,
                '--speck-o': speck.o,
              }}
            />
          ))}
        </div>

        {/* Giant Faint INSPIRE Background Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden"
        >
          <span className="display text-[22vw] tracking-[0.06em] text-[#171717]/[0.045]">
            INSPIRE
          </span>
        </div>

        {/* Top HUD Metadata (KERB Layout) */}
        <div className="pointer-events-none absolute top-[84px] right-5 left-5 z-20 flex items-start justify-between sm:right-8 sm:left-8">
          <div>
            <p className="mono m-0 font-medium text-[#171717]">
              02 · THE INSPIRE COLLECTION
            </p>
            <p className="mono mt-0.5 mb-0 text-[#595959]">
              8 PAIRS · ONE RING
            </p>
          </div>
          <div className="hidden text-right sm:block">
            <p className="mono m-0 text-[#595959]">360° GALLERY · PRO 26</p>
            <p className="mono mt-0.5 mb-0 text-[#171717]">
              DRAG TO ROTATE 360°
            </p>
          </div>
        </div>

        {/* Pure CSS 3D 8-Panel Circular Cylinder Stage centered in safe vertical studio band */}
        <div className="kr-stage relative z-10 flex h-full w-full items-center justify-center pt-[116px] pb-[184px] sm:pt-[122px] sm:pb-[200px]">
          <div
            ref={ringRef}
            className="kr-ring relative h-0 w-0"
            style={{
              transform: `translateZ(${-metrics.radius}px) rotateX(-6deg) rotateY(0deg)`,
            }}
          >
            {ringShoes.map((entry, idx) => {
              const { shoe } = entry
              const cardAngle = idx * ANGLE_STEP
              const isFront = idx === activeIndex

              return (
                <button
                  key={shoe.id}
                  ref={(el) => {
                    panelRefs.current[idx] = el
                  }}
                  type="button"
                  onClick={() => handleCardClick(shoe, idx)}
                  style={{
                    width: `${metrics.panelWidth}px`,
                    transform: `translate(-50%, -50%) rotateY(${cardAngle}deg) translateZ(${metrics.radius}px)`,
                    '--sheen': '30%',
                  }}
                  className={`kr-panel group absolute top-0 left-0 flex aspect-[3/4] cursor-pointer flex-col justify-between border-0 bg-gradient-to-b from-[#FFFFFF] via-[#F2F2F2] to-[#E6E6E6] p-3.5 text-left transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717] sm:p-4 lg:p-5 ${
                    isFront ? 'z-20' : 'z-10'
                  }`}
                >
                  {/* Top Card Meta */}
                  <div className="relative z-10 flex w-full items-center justify-between">
                    <span className="mono text-[10px] text-[#595959]">
                      0{idx + 1}
                    </span>
                    <span className="mono text-[10px] text-[#595959]">
                      {shoe.category}
                    </span>
                  </div>

                  {/* Centered Real INSPIRE Footwear Silhouette */}
                  <div className="relative z-10 my-auto flex w-full flex-1 items-center justify-center py-3">
                    <img
                      ref={(el) => {
                        shoeImgRefs.current[idx] = el
                      }}
                      src={shoe.sideImg}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                      className="max-h-full w-full object-contain drop-shadow-[0_20px_18px_rgba(23,23,23,0.22)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:-rotate-3 group-hover:scale-105"
                    />
                  </div>

                  {/* Bottom Card Meta */}
                  <div className="relative z-10 flex w-full items-baseline justify-between gap-2 border-t border-[#E0E0E0] pt-2.5">
                    <span className="truncate text-[13px] font-semibold text-[#171717]">
                      {shoe.name}
                    </span>
                    <span className="mono shrink-0 text-[10px] text-[#333333]">
                      {formatPrice(shoe.price)}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Bottom-Center Active Pair Overlay & Shop CTA Pill */}
        <div className="pointer-events-none absolute inset-x-5 bottom-6 z-20 flex flex-col items-center text-center sm:inset-x-8 sm:bottom-8">
          <p className="mono m-0 text-[#595959]">
            0{activeIndex + 1} / 0{TOTAL_CARDS} ·{' '}
            {activeShoe.categoryLabel || activeShoe.category}
          </p>

          <h2
            key={activeShoe.id}
            className="kr-fadein display mt-2 mb-0 text-[10.5vw] text-[#171717] sm:text-[min(4.8vw,68px)]"
          >
            {activeShoe.name}
          </h2>

          <button
            type="button"
            onClick={() => openProduct(activeShoe, shoeImgRefs.current[activeIndex])}
            className="kr-shine pointer-events-auto mt-3.5 inline-flex h-11 cursor-pointer items-center gap-3 rounded-full bg-[#171717] pr-1.5 pl-5 text-[13px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#333333]"
          >
            <span>
              {formatPrice(activeShoe.price)} · SHOP THIS PAIR
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF] text-[#171717]">
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </span>
          </button>
        </div>

        {/* Bottom Corner Labels (KERB Framing) */}
        <span className="mono pointer-events-none absolute bottom-8 left-8 z-20 hidden text-[#595959] sm:inline">
          OWN THE PITCH
        </span>
        <span
          ref={percentRef}
          className="mono pointer-events-none absolute right-8 bottom-8 z-20 hidden text-[#595959] sm:inline"
        >
          000°
        </span>
      </div>
    </section>
  )
}

export default ShoeRingCarousel
