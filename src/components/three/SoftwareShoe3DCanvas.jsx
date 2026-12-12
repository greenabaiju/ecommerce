import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import * as THREE from 'three'
import { loadFootballBootData } from './footballBootBuilder'

const IS_LITTLE_ENDIAN =
  new Uint8Array(new Uint32Array([0x01020304]).buffer)[0] === 4

const DEFAULT_FINISH = {
  upperColor: '#666666',
  heelColor: '#2B2B2B',
  soleColor: '#FFFFFF',
  roughness: 0.66,
  metalness: 0.16,
  clearcoat: 0.56,
}

function hexToLum(hex) {
  const c = new THREE.Color(hex || '#666666')
  return Math.min(1, Math.max(0.08, c.r * 0.299 + c.g * 0.587 + c.b * 0.114))
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0
}

function packRGBPixel(r, g, b) {
  const rb = clampByte(r)
  const gb = clampByte(g)
  const bb = clampByte(b)
  return IS_LITTLE_ENDIAN
    ? (255 << 24) | (bb << 16) | (gb << 8) | rb
    : (rb << 24) | (gb << 16) | (bb << 8) | 255
}

// Real-time Software 3D Football Boot Z-Buffer Canvas
// Renders the authentic CC0 football boot GLB (19,030 triangles + embedded 2K diffuse & ORM PBR
// textures: quilted matte-black upper, crisscross laces, white soleplate & molded FG studs)
// at 60fps whenever hardware WebGL is unavailable in the browser.
function SoftwareShoe3DCanvas({
  activeFinish = DEFAULT_FINISH,
  editionKey,
  autoSpin = true,
  resetSignal = 0,
  onInteractChange,
  onAngleFrame,
}) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)

  const [isReady, setIsReady] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [isPointerDragging, setIsPointerDragging] = useState(false)

  const finishRef = useRef(activeFinish)
  const autoSpinRef = useRef(autoSpin)
  const angleCbRef = useRef(onAngleFrame)

  const introRef = useRef({ scale: 0.72, spinBoost: 0, liftY: 0 })
  const hasMountedRef = useRef(false)
  const rotRef = useRef({
    yaw: -0.38,
    pitch: 0.12,
    roll: -0.04,
    autoFactor: 1,
    renderedYaw: -0.38,
    renderedPitch: 0.12,
    renderedRoll: -0.04,
  })
  const curFinishRef = useRef({
    upper: hexToLum(activeFinish.upperColor),
    sole: hexToLum(activeFinish.soleColor),
    clearcoat: activeFinish.clearcoat ?? 0.56,
  })
  const dragRef = useRef({
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    deltaYaw: 0,
    deltaPitch: 0,
    velYaw: 0,
    velPitch: 0,
    resumeAt: 0,
  })

  useEffect(() => {
    finishRef.current = activeFinish
  }, [activeFinish])

  useEffect(() => {
    autoSpinRef.current = autoSpin
  }, [autoSpin])

  useEffect(() => {
    angleCbRef.current = onAngleFrame
  }, [onAngleFrame])

  // Tactile GSAP zoom-in entrance & edition switch flourish
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReduced) {
      introRef.current.scale = 1
      introRef.current.spinBoost = 0
      introRef.current.liftY = 0
      hasMountedRef.current = true
      return undefined
    }

    const tl = gsap.timeline()
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      introRef.current.scale = 0.72
      introRef.current.liftY = -0.14
      introRef.current.spinBoost = -Math.PI

      tl.to(introRef.current, {
        scale: 1,
        liftY: 0,
        spinBoost: 0,
        duration: 1.4,
        ease: 'power3.out',
      })
    } else {
      introRef.current.scale = 0.88
      introRef.current.liftY = 0.08
      introRef.current.spinBoost = -Math.PI * 0.75

      tl.to(introRef.current, {
        scale: 1,
        liftY: 0,
        spinBoost: 0,
        duration: 0.9,
        ease: 'power3.out',
      })
    }

    return () => tl.kill()
  }, [editionKey, resetSignal])

  // Smooth shortest-path reset back to hero 3/4 football boot angle
  useEffect(() => {
    if (resetSignal > 0) {
      const baseYaw = -0.38
      const turns = Math.round((rotRef.current.yaw - baseYaw) / (Math.PI * 2))
      rotRef.current.yaw = baseYaw + turns * Math.PI * 2
      rotRef.current.pitch = 0.12
      rotRef.current.roll = -0.04
      dragRef.current.velYaw = 0
      dragRef.current.velPitch = 0
      dragRef.current.resumeAt = 0
    }
  }, [resetSignal])

  // Main real-time 60fps textured 3D football boot Z-buffer rasterizer loop
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return undefined

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return undefined

    let cancelled = false
    let rafId = 0
    let isVisible = true
    let mesh = null
    let lastTime = performance.now()
    let elapsed = 0
    let lastReportedDeg = -1

    const offscreen = document.createElement('canvas')
    const offCtx = offscreen.getContext('2d', { alpha: true })

    let bufW = 880
    let bufH = 480
    let displayW = 880
    let displayH = 480
    let cssW = 880
    let cssH = 480
    let imgData = offCtx.createImageData(bufW, bufH)
    let pixels32 = new Uint32Array(imgData.data.buffer)
    let zBuffer = new Float32Array(bufW * bufH)

    let projX = null
    let projY = null
    let projZ = null
    let vertDiff = null
    let vertSpec = null

    function resizeBuffers() {
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      cssW = rect.width
      cssH = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      displayW = Math.max(1, Math.round(cssW * dpr))
      displayH = Math.max(1, Math.round(cssH * dpr))
      canvas.width = displayW
      canvas.height = displayH

      const targetScale = Math.min(1.12, 1080 / Math.max(cssW, 1))
      const nextW = Math.max(360, Math.round(cssW * targetScale))
      const nextH = Math.max(260, Math.round(cssH * targetScale))

      if (nextW !== bufW || nextH !== bufH) {
        bufW = nextW
        bufH = nextH
        offscreen.width = bufW
        offscreen.height = bufH
        imgData = offCtx.createImageData(bufW, bufH)
        pixels32 = new Uint32Array(imgData.data.buffer)
        zBuffer = new Float32Array(bufW * bufH)
      }
    }

    resizeBuffers()
    const resizeObserver = new ResizeObserver(resizeBuffers)
    resizeObserver.observe(container)

    loadFootballBootData()
      .then((data) => {
        if (cancelled) return
        mesh = data
        projX = new Float32Array(data.vertCount)
        projY = new Float32Array(data.vertCount)
        projZ = new Float32Array(data.vertCount)
        vertDiff = new Float32Array(data.vertCount)
        vertSpec = new Float32Array(data.vertCount)
        setIsReady(true)
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true)
      })

    const euler = new THREE.Euler(0, 0, 0, 'XYZ')
    const rotMat = new THREE.Matrix4()

    // Studio key, rim, under-bounce (illuminates molded studs), and Blinn-Phong half vector
    const keyLen = Math.hypot(-0.44, 0.72, 0.54)
    const kx = -0.44 / keyLen
    const ky = 0.72 / keyLen
    const kz = 0.54 / keyLen

    const hLen = Math.hypot(kx, ky, kz + 1)
    const hx = kx / hLen
    const hy = ky / hLen
    const hz = (kz + 1) / hLen

    const rimLen = Math.hypot(0.62, 0.38, -0.68)
    const rx = 0.62 / rimLen
    const ry = 0.38 / rimLen
    const rz = -0.68 / rimLen

    const underLen = Math.hypot(0, -0.82, 0.57)
    const uy = -0.82 / underLen
    const uz = 0.57 / underLen

    const fovTan = Math.tan((34 * Math.PI) / 360)

    function renderFrame(now) {
      rafId = 0
      if (cancelled || !isVisible || document.hidden) return

      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      elapsed += dt

      if (mesh && projX && offCtx) {
        const isMobile = cssW < 640
        const isTablet = cssW >= 640 && cssW < 1024
        const drag = dragRef.current
        const rot = rotRef.current
        const targetFin = finishRef.current
        const curFin = curFinishRef.current

        const matLerp = Math.min(1, dt * 6)
        curFin.upper += (hexToLum(targetFin.upperColor) - curFin.upper) * matLerp
        curFin.sole += (hexToLum(targetFin.soleColor) - curFin.sole) * matLerp
        curFin.clearcoat +=
          ((targetFin.clearcoat ?? 0.56) - curFin.clearcoat) * matLerp

        // Update 360deg vertical Y-axis rotation + interactive drag & inertia
        if (drag.active) {
          rot.yaw += drag.deltaYaw
          rot.pitch = Math.min(1.35, Math.max(-1.35, rot.pitch + drag.deltaPitch))
          drag.deltaYaw = 0
          drag.deltaPitch = 0
          rot.autoFactor = 0
        } else {
          if (Math.abs(drag.velYaw) > 0.0002 || Math.abs(drag.velPitch) > 0.0002) {
            rot.yaw += drag.velYaw * dt * 60
            rot.pitch = Math.min(
              1.35,
              Math.max(-1.35, rot.pitch + drag.velPitch * dt * 60),
            )
            const decay = Math.pow(0.92, dt * 60)
            drag.velYaw *= decay
            drag.velPitch *= decay
          } else {
            drag.velYaw = 0
            drag.velPitch = 0
          }

          const canAuto = autoSpinRef.current && now >= drag.resumeAt
          rot.autoFactor += ((canAuto ? 1 : 0) - rot.autoFactor) * Math.min(1, dt * 3)

          if (rot.autoFactor > 0.002) {
            rot.yaw += dt * 0.52 * rot.autoFactor
            const showcasePitch = 0.12 + Math.sin(elapsed * 0.55) * 0.12
            const showcaseRoll = -0.04 + Math.cos(elapsed * 0.65) * 0.04
            const blend = Math.min(1, dt * 2.2 * rot.autoFactor)
            rot.pitch += (showcasePitch - rot.pitch) * blend
            rot.roll += (showcaseRoll - rot.roll) * blend
          }
        }

        const desiredYaw = rot.yaw + introRef.current.spinBoost
        const rotLerp = Math.min(1, dt * (drag.active ? 18 : 10))
        rot.renderedYaw += (desiredYaw - rot.renderedYaw) * rotLerp
        rot.renderedPitch += (rot.pitch - rot.renderedPitch) * Math.min(1, dt * 10)
        rot.renderedRoll += (rot.roll - rot.renderedRoll) * Math.min(1, dt * 8)

        if (angleCbRef.current) {
          const deg =
            ((Math.round(((rot.renderedYaw + 0.38) * 180) / Math.PI) % 360) +
              360) %
            360
          if (deg !== lastReportedDeg) {
            lastReportedDeg = deg
            angleCbRef.current(deg)
          }
        }

        euler.set(rot.renderedPitch, rot.renderedYaw, rot.renderedRoll, 'XYZ')
        rotMat.makeRotationFromEuler(euler)
        const m = rotMat.elements
        const m00 = m[0],
          m01 = m[4],
          m02 = m[8]
        const m10 = m[1],
          m11 = m[5],
          m12 = m[9]
        const m20 = m[2],
          m21 = m[6],
          m22 = m[10]

        const responsiveScale = isMobile ? 0.72 : isTablet ? 0.8 : 0.86
        const modelScale = responsiveScale * introRef.current.scale
        const targetX = isMobile ? 0 : isTablet ? 0.24 : 0.44
        const floatAmp = drag.active ? 0.012 : 0.048
        const floatWave = Math.sin(elapsed * 1.45)
        const baseY = isMobile ? 0.12 : 0.16
        const targetY = baseY + introRef.current.liftY + floatWave * floatAmp
        const camZ = isMobile ? 4.35 : isTablet ? 4.05 : 3.92
        const camY = 0.22

        const halfW = bufW * 0.5
        const halfH = bufH * 0.5
        const focal = halfH / fovTan

        const {
          vertCount,
          triCount,
          positions,
          normals,
          uvs,
          indices,
          diffuseTex,
          ormTex,
        } = mesh

        const diffData = diffuseTex?.data || null
        const diffW = diffuseTex?.width || 0
        const diffH = diffuseTex?.height || 0
        const diffMaxX = diffW - 1
        const diffMaxY = diffH - 1
        const diffFlipY = Boolean(diffuseTex?.flipY)

        const ormData = ormTex?.data || null
        const ormW = ormTex?.width || 0
        const ormH = ormTex?.height || 0
        const ormMaxX = ormW - 1
        const ormMaxY = ormH - 1
        const ormFlipY = Boolean(ormTex?.flipY)

        // Subtle monochrome upper-sheen gain across the 6 hero editions
        const editionGain = 0.92 + curFin.upper * 0.3
        const soleGain = 0.96 + curFin.sole * 0.06
        const specStrength = 34 + curFin.clearcoat * 32

        // 1. Transform vertices & compute studio key, rim, under-bounce & specular shading
        for (let i = 0; i < vertCount; i++) {
          const i3 = i * 3
          const px = positions[i3]
          const py = positions[i3 + 1]
          const pz = positions[i3 + 2]

          const wx = (m00 * px + m01 * py + m02 * pz) * modelScale + targetX
          const wy = (m10 * px + m11 * py + m12 * pz) * modelScale + targetY
          const wz = (m20 * px + m21 * py + m22 * pz) * modelScale

          const dz = camZ - wz
          const invZ = dz > 0.2 ? focal / dz : focal / 0.2
          projX[i] = halfW + wx * invZ
          projY[i] = halfH - (wy - camY) * invZ
          projZ[i] = wz

          const nx0 = normals[i3]
          const ny0 = normals[i3 + 1]
          const nz0 = normals[i3 + 2]
          const nx = m00 * nx0 + m01 * ny0 + m02 * nz0
          const ny = m10 * nx0 + m11 * ny0 + m12 * nz0
          const nz = m20 * nx0 + m21 * ny0 + m22 * nz0

          const keyDot = Math.max(0, nx * kx + ny * ky + nz * kz)
          const rimDot = Math.max(0, nx * rx + ny * ry + nz * rz)
          const underDot = Math.max(0, ny * uy + nz * uz)
          const hemi = 0.5 + 0.5 * ny
          const fresnel = Math.pow(Math.max(0, 1 - Math.abs(nz)), 2.5)
          const specBase = Math.max(0, nx * hx + ny * hy + nz * hz)

          vertDiff[i] =
            0.38 +
            hemi * 0.24 +
            keyDot * 0.68 +
            rimDot * 0.34 +
            underDot * 0.24
          vertSpec[i] = Math.pow(specBase, 26) * specStrength + fresnel * 24
        }

        // 2. Clear Z-buffer & RGBA frame buffer
        zBuffer.fill(-1e9)
        pixels32.fill(0)

        const maxXBound = bufW - 1
        const maxYBound = bufH - 1

        // 3. Textured per-pixel Z-buffer triangle rasterizer using the GLB's real PBR maps
        for (let t = 0; t < triCount; t++) {
          const t3 = t * 3
          const i0 = indices[t3]
          const i1 = indices[t3 + 1]
          const i2 = indices[t3 + 2]

          const x0 = projX[i0]
          const y0 = projY[i0]
          const x1 = projX[i1]
          const y1 = projY[i1]
          const x2 = projX[i2]
          const y2 = projY[i2]

          // Closed CCW mesh: screen-space area < 0 is front-facing (interior collar walls also face outward)
          const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0)
          if (area >= -0.01) continue

          const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)))
          const maxX = Math.min(maxXBound, Math.ceil(Math.max(x0, x1, x2)))
          const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)))
          const maxY = Math.min(maxYBound, Math.ceil(Math.max(y0, y1, y2)))
          if (minX > maxX || minY > maxY) continue

          const z0 = projZ[i0]
          const z1 = projZ[i1]
          const z2 = projZ[i2]
          const d0 = vertDiff[i0]
          const d1 = vertDiff[i1]
          const d2 = vertDiff[i2]
          const s0 = vertSpec[i0]
          const s1 = vertSpec[i1]
          const s2 = vertSpec[i2]

          const u0 = uvs[i0 * 2]
          const v0 = uvs[i0 * 2 + 1]
          const u1 = uvs[i1 * 2]
          const v1 = uvs[i1 * 2 + 1]
          const u2 = uvs[i2 * 2]
          const v2 = uvs[i2 * 2 + 1]

          const invArea = 1 / area
          const dx21 = x2 - x1
          const dy21 = y2 - y1
          const dx02 = x0 - x2
          const dy02 = y0 - y2

          for (let py = minY; py <= maxY; py++) {
            const sy = py + 0.5
            const rowOffset = py * bufW
            for (let px = minX; px <= maxX; px++) {
              const sx = px + 0.5
              const w0 = (dx21 * (sy - y1) - dy21 * (sx - x1)) * invArea
              if (w0 < -0.001) continue
              const w1 = (dx02 * (sy - y2) - dy02 * (sx - x2)) * invArea
              if (w1 < -0.001) continue
              const w2 = 1 - w0 - w1
              if (w2 < -0.001) continue

              const depth = w0 * z0 + w1 * z1 + w2 * z2
              const pIdx = rowOffset + px
              if (depth <= zBuffer[pIdx]) continue
              zBuffer[pIdx] = depth

              const diff = w0 * d0 + w1 * d1 + w2 * d2
              const spec = w0 * s0 + w1 * s1 + w2 * s2

              let ar = 48
              let ag = 49
              let ab = 52
              let ao = 1.0
              let glossMul = 0.85

              if (diffData) {
                let u = w0 * u0 + w1 * u1 + w2 * u2
                let v = w0 * v0 + w1 * v1 + w2 * v2
                if (u < 0) u = 0
                else if (u > 1) u = 1
                if (v < 0) v = 0
                else if (v > 1) v = 1

                const tx = (u * diffMaxX) | 0
                const ty = ((diffFlipY ? 1 - v : v) * diffMaxY) | 0
                const ti = (ty * diffW + tx) << 2
                ar = diffData[ti]
                ag = diffData[ti + 1]
                ab = diffData[ti + 2]

                if (ormData) {
                  const ox = (u * ormMaxX) | 0
                  const oy = ((ormFlipY ? 1 - v : v) * ormMaxY) | 0
                  const oi = (oy * ormW + ox) << 2
                  ao = 0.62 + (ormData[oi] / 255) * 0.38
                  glossMul = 1.25 - (ormData[oi + 1] / 255) * 0.65
                }
              }

              // Preserve pure crisp white soleplate & conical football studs while giving the
              // matte-black quilted upper rich studio depth and smooth edition sheen modulation
              if (ar + ag + ab > 460) {
                const soleLit = (0.72 + Math.min(0.42, diff * 0.32)) * ao * soleGain
                const sBoost = spec * 0.32 * glossMul
                pixels32[pIdx] = packRGBPixel(
                  ar * soleLit + sBoost,
                  ag * soleLit + sBoost,
                  ab * soleLit + sBoost,
                )
              } else {
                const upperLit = diff * ao * editionGain
                const sBoost = spec * glossMul
                pixels32[pIdx] = packRGBPixel(
                  ar * upperLit + sBoost,
                  ag * upperLit + sBoost,
                  ab * upperLit + sBoost,
                )
              }
            }
          }
        }

        offCtx.putImageData(imgData, 0, 0)

        // 4. Composite soft studio floor shadow + crisp bilinear-antialiased 3D football boot
        ctx.clearRect(0, 0, displayW, displayH)

        const displayFocal = (displayH * 0.5) / fovTan
        const shadowCenterX = displayW * 0.5 + (targetX * displayFocal) / camZ
        const shadowCenterY =
          displayH * 0.5 - ((-0.54 - camY) * displayFocal) / camZ
        const shadowRx =
          displayH * (isMobile ? 0.28 : 0.31) * (1 - floatWave * 0.045)
        const shadowRy = shadowRx * 0.2

        ctx.save()
        ctx.translate(shadowCenterX, shadowCenterY)
        ctx.scale(1, shadowRy / Math.max(1, shadowRx))
        const shadowGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, shadowRx)
        const shadowAlpha = 0.27 - floatWave * 0.04
        shadowGrad.addColorStop(0, `rgba(23, 23, 23, ${shadowAlpha.toFixed(3)})`)
        shadowGrad.addColorStop(
          0.48,
          `rgba(23, 23, 23, ${(shadowAlpha * 0.48).toFixed(3)})`,
        )
        shadowGrad.addColorStop(1, 'rgba(23, 23, 23, 0)')
        ctx.fillStyle = shadowGrad
        ctx.beginPath()
        ctx.arc(0, 0, shadowRx, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(offscreen, 0, 0, displayW, displayH)
      }

      if (!cancelled && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    function wakeLoop() {
      if (!cancelled && isVisible && !document.hidden && !rafId) {
        lastTime = performance.now()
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
      { rootMargin: '120px 0px' },
    )
    io.observe(container)
    document.addEventListener('visibilitychange', handleVisibility)

    wakeLoop()

    return () => {
      cancelled = true
      io.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  const handlePointerDown = useCallback(
    (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return
      const drag = dragRef.current
      drag.active = true
      drag.pointerId = event.pointerId
      drag.lastX = event.clientX
      drag.lastY = event.clientY
      drag.velYaw = 0
      drag.velPitch = 0
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // Ignore synthetic event capture errors
      }
      setIsPointerDragging(true)
      onInteractChange?.(true)
    },
    [onInteractChange],
  )

  const handlePointerMove = useCallback((event) => {
    const drag = dragRef.current
    if (!drag.active || drag.pointerId !== event.pointerId) return
    const dx = event.clientX - drag.lastX
    const dy = event.clientY - drag.lastY
    drag.lastX = event.clientX
    drag.lastY = event.clientY

    const yawStep = dx * 0.0115
    const pitchStep = dy * 0.0085
    drag.deltaYaw += yawStep
    drag.deltaPitch += pitchStep
    drag.velYaw = yawStep * 0.65
    drag.velPitch = pitchStep * 0.55
  }, [])

  const handlePointerEnd = useCallback(
    (event) => {
      const drag = dragRef.current
      if (!drag.active || drag.pointerId !== event.pointerId) return
      drag.active = false
      drag.pointerId = null
      drag.resumeAt = performance.now() + 1800
      try {
        event.currentTarget.releasePointerCapture(event.pointerId)
      } catch {
        // Ignore already released pointer capture
      }
      setIsPointerDragging(false)
      onInteractChange?.(false)
    },
    [onInteractChange],
  )

  if (loadFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center px-6">
        <span className="mono text-[#777777]">UNABLE TO LOAD 3D MODEL</span>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      role="application"
      tabIndex={0}
      aria-label="Interactive 360-degree 3D football boot viewer"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className={`relative h-full w-full touch-pan-y select-none ${
        isPointerDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Loading spinner until 3D football boot geometry & PBR textures load */}
      <div
        aria-hidden={isReady}
        className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 transition-opacity duration-500 ${
          isReady ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E0E0E0] border-t-[#171717]" />
        <span className="mono text-[#777777]">LOADING 3D FOOTBALL BOOT...</span>
      </div>

      <canvas
        ref={canvasRef}
        aria-label="Interactive 360-degree 3D football boot model"
        className="block h-full w-full"
      />
    </div>
  )
}

export default SoftwareShoe3DCanvas
