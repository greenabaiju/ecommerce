import { useEffect, useRef } from 'react'

function CursorGlow() {
  const glowRef = useRef(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (prefersReduced || !isFinePointer) return undefined

    let targetX = window.innerWidth * 0.5
    let targetY = window.innerHeight * 0.4
    let currentX = targetX
    let currentY = targetY
    let visible = false
    let rafId = 0

    function onPointerMove(event) {
      targetX = event.clientX
      targetY = event.clientY
      if (!visible && glowRef.current) {
        visible = true
        glowRef.current.style.opacity = '1'
      }
    }

    function onPointerLeave() {
      if (glowRef.current) {
        visible = false
        glowRef.current.style.opacity = '0'
      }
    }

    function animate() {
      currentX += (targetX - currentX) * 0.12
      currentY += (targetY - currentY) * 0.12
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentX - 300}px, ${currentY - 300}px, 0)`
      }
      rafId = window.requestAnimationFrame(animate)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave,
      )
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[400] hidden h-[520px] w-[520px] rounded-full opacity-0 transition-opacity duration-500 lg:block"
      style={{
        background:
          'radial-gradient(closest-side, rgba(119, 119, 119, 0.06), rgba(189, 189, 189, 0.02) 45%, transparent)',
        willChange: 'transform',
      }}
    />
  )
}

export default CursorGlow
