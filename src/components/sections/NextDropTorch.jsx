import { useEffect, useRef, useState } from 'react'
import { useIndiaTime } from '../../hooks/useIndiaTime'

function NextDropTorch() {
  const { countdown } = useIndiaTime()
  const roomRef = useRef(null)
  const litRef = useRef(null)
  const reticleRef = useRef(null)
  const pointerActiveRef = useRef(false)
  const targetRef = useRef({ x: 50, y: 55 })
  const currentRef = useRef({ x: 50, y: 55 })
  const metricsRef = useRef({
    roomWidth: 1200,
    roomHeight: 800,
    litOffsetX: 270,
    litOffsetY: 160,
  })

  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const room = roomRef.current
    const lit = litRef.current
    if (!room || !lit) return undefined

    let rafId = 0
    let isVisible = false
    const start = performance.now()

    // Cache relative room/shoe geometry via ResizeObserver (avoids per-frame forced reflows)
    function measureMetrics() {
      const roomRect = room.getBoundingClientRect()
      const litRect = lit.getBoundingClientRect()
      if (!roomRect.width || !roomRect.height) return
      metricsRef.current = {
        roomWidth: roomRect.width,
        roomHeight: roomRect.height,
        litOffsetX: litRect.left - roomRect.left,
        litOffsetY: litRect.top - roomRect.top,
      }
    }

    measureMetrics()
    const resizeObserver = new ResizeObserver(measureMetrics)
    resizeObserver.observe(room)
    resizeObserver.observe(lit)
    window.addEventListener('resize', measureMetrics, { passive: true })

    function updateMaskPosition(pxPercent, pyPercent) {
      const m = metricsRef.current
      const rx = (pxPercent / 100) * m.roomWidth
      const ry = (pyPercent / 100) * m.roomHeight
      const localX = rx - m.litOffsetX
      const localY = ry - m.litOffsetY

      room.style.setProperty('--tx', `${pxPercent.toFixed(2)}%`)
      room.style.setProperty('--ty', `${pyPercent.toFixed(2)}%`)
      lit.style.setProperty('--sx', `${localX.toFixed(1)}px`)
      lit.style.setProperty('--sy', `${localY.toFixed(1)}px`)

      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`
      }
    }

    function animate(now) {
      rafId = 0
      if (!isVisible || document.hidden) return

      const t = (now - start) / 1000
      if (!pointerActiveRef.current) {
        // Gentle autonomous spotlight sweep across the classified boot while idle
        targetRef.current.x = 50 + Math.sin(t * 0.72) * 18
        targetRef.current.y = 54 + Math.cos(t * 1.05) * 11
      }

      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.14
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.14

      updateMaskPosition(currentRef.current.x, currentRef.current.y)

      if (isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(animate)
      }
    }

    function wakeLoop() {
      if (isVisible && !document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(animate)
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
          measureMetrics()
          wakeLoop()
        } else if (rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { rootMargin: '120px 0px' },
    )
    io.observe(room)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      io.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('resize', measureMetrics)
      document.removeEventListener('visibilitychange', handleVisibility)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  function handlePointerMove(event) {
    const room = roomRef.current
    if (!room) return
    const rect = room.getBoundingClientRect()
    const px = ((event.clientX - rect.left) / rect.width) * 100
    const py = ((event.clientY - rect.top) / rect.height) * 100
    pointerActiveRef.current = true
    targetRef.current = {
      x: Math.min(Math.max(px, 0), 100),
      y: Math.min(Math.max(py, 0), 100),
    }
    if (reticleRef.current) {
      reticleRef.current.style.opacity = '1'
    }
  }

  function handlePointerLeave() {
    pointerActiveRef.current = false
    if (reticleRef.current) {
      reticleRef.current.style.opacity = '0'
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
    setEmail('')
  }

  const countdownUnits = [
    { label: 'DAYS', value: countdown.days },
    { label: 'HRS', value: countdown.hrs },
    { label: 'MIN', value: countdown.min },
    { label: 'SEC', value: countdown.sec },
  ]

  return (
    <section
      id="next"
      ref={roomRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="kr-room-dark relative h-svh min-h-[680px] w-full overflow-hidden select-none sm:cursor-none"
      style={{ '--tx': '50%', '--ty': '56%' }}
    >
      {/* Custom circular reticle cursor (desktop) */}
      <div
        ref={reticleRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute top-0 left-0 z-30 hidden h-10 w-10 items-center justify-center rounded-full border border-[#BDBDBD]/60 transition-opacity duration-300 sm:flex"
      >
        <span className="h-1 w-1 rounded-full bg-[#BDBDBD]" />
      </div>

      {/* Top Metadata anchored below fixed Header (matches Sec 01-05) */}
      <div className="pointer-events-none absolute top-[84px] right-5 left-5 z-20 flex items-center justify-between sm:right-8 sm:left-8">
        <span className="mono text-[#FFFFFF]">06 · NEXT DROP</span>
        <span className="mono hidden text-[#BDBDBD] sm:inline">
          MATCHDAY EDITION · FRIDAY 10:00 IST
        </span>
      </div>

      {/* Upper Centered Headline cleanly below top eyebrow on every viewport height */}
      <div className="pointer-events-none absolute inset-x-5 top-[120px] z-20 text-center sm:inset-x-8 sm:top-[max(124px,14vh)]">
        <h2 className="display m-0 flex flex-col items-center justify-center gap-1 text-[min(14vw,64px)] sm:flex-row sm:gap-[0.22em] sm:text-[min(7.2vw,116px)]">
          <span className="text-[#FFFFFF]">NEXT DROP.</span>
          <span className="kr-stroke">CLASSIFIED.</span>
        </h2>
        <p className="mono mt-2.5 hidden text-[#BDBDBD] sm:mt-3 sm:block">
          MOVE YOUR LIGHT OVER IT
        </p>
        <p className="mono mt-2.5 text-[#BDBDBD] sm:hidden">
          DRAG YOUR LIGHT OVER IT
        </p>
      </div>

      {/* Interactive Flashlight Masked Matchday Boot Stage */}
      <div className="pointer-events-none absolute top-[54%] left-1/2 z-10 aspect-[1200/860] w-[min(86vw,54svh,640px)] -translate-x-1/2 -translate-y-1/2 sm:top-[57%]">
        {/* Dark silhouette underneath */}
        <img
          src="/img/shoes/09-three.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          draggable="false"
          className="h-full w-full object-contain brightness-0 opacity-90 drop-shadow-[0_0_2px_rgba(244,241,234,0.22)]"
        />

        {/* Lit reveal masked by 210px radial beam */}
        <img
          ref={litRef}
          src="/img/shoes/09-three.webp"
          alt="INSPIRE next matchday boot preview revealed under torch light"
          loading="lazy"
          decoding="async"
          draggable="false"
          className="kr-lit absolute inset-0 h-full w-full object-contain drop-shadow-[0_32px_40px_rgba(0,0,0,0.65)]"
        />
      </div>

      {/* Bottom Countdown + Notify Form */}
      <div className="absolute right-5 bottom-7 left-5 z-20 flex flex-col items-center gap-4 sm:right-8 sm:bottom-8 sm:left-8 sm:flex-row sm:items-end sm:justify-between">
        {/* Live Friday 10:00 IST Countdown */}
        <div
          aria-label="Countdown to Friday 10:00 IST matchday drop"
          className="flex items-center gap-2 sm:gap-2.5"
        >
          {countdownUnits.map((unit) => (
            <div
              key={unit.label}
              className="kr-corner-box flex w-[60px] flex-col items-center border border-[#383838] bg-[#333333]/80 py-2 backdrop-blur-sm sm:w-[78px] sm:py-2.5"
            >
              <span className="display text-[28px] text-[#FFFFFF] sm:text-[38px]">
                {unit.value}
              </span>
              <span className="mono mt-1 text-[#BDBDBD]">{unit.label}</span>
            </div>
          ))}
        </div>

        {/* Pill Email Notify Form */}
        <form
          onSubmit={handleSubmit}
          className="flex w-full max-w-[390px] cursor-auto items-center rounded-full border border-[#383838] bg-[#171717]/90 p-1 pl-4 backdrop-blur-md transition-colors focus-within:border-[#BDBDBD]"
        >
          {submitted ? (
            <div className="flex h-11 w-full items-center justify-between pr-3">
              <span className="mono text-[#FFFFFF]">YOU&apos;RE ON THE LIST</span>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mono cursor-pointer text-[#BDBDBD] hover:text-[#FFFFFF]"
              >
                ADD ANOTHER
              </button>
            </div>
          ) : (
            <>
              <label htmlFor="drop-notify-email" className="sr-only">
                Email address for Drop 08 alert
              </label>
              <input
                id="drop-notify-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-[#FFFFFF] placeholder:text-[#777777] focus:outline-none"
              />
              <button
                type="submit"
                className="kr-shine h-11 shrink-0 cursor-pointer rounded-full bg-[#FFFFFF] px-5 text-[14px] font-semibold text-[#171717] transition-colors hover:bg-[#F2F2F2]"
              >
                Notify me
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  )
}

export default NextDropTorch
