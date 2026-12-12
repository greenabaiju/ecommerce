import { useEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { BOOT_MODEL_PATH, prepareWebGLBootScene } from './footballBootBuilder'

// Default monochrome finish calibration for the authentic CC0 3D football boot GLB
const DEFAULT_FINISH = {
  upperColor: '#666666',
  heelColor: '#2B2B2B',
  soleColor: '#FFFFFF',
  roughness: 0.66,
  metalness: 0.16,
  clearcoat: 0.56,
  envIntensity: 2.0,
  emissive: '#0B0B0B',
  soleEmissive: '#424242',
}

function ShoeModel({
  activeFinish = DEFAULT_FINISH,
  editionKey,
  autoSpin = true,
  dragStateRef,
  resetSignal,
  onModelReady,
  onAngleFrame,
}) {
  const { scene } = useGLTF(BOOT_MODEL_PATH)
  const { size: viewport } = useThree()

  const rootGroupRef = useRef(null)
  const materialsRef = useRef([])
  const introRef = useRef({ scale: 0.72, spinBoost: 0, liftY: 0 })
  const rotRef = useRef({
    yaw: -0.38,
    pitch: 0.12,
    roll: -0.04,
    autoFactor: 1,
  })
  const hasMountedRef = useRef(false)
  const disposeTimerRef = useRef(null)
  const elapsedRef = useRef(0)
  const lastReportedDegRef = useRef(-1)

  const targetUpperColor = useMemo(
    () => new THREE.Color(activeFinish.upperColor),
    [activeFinish.upperColor],
  )
  const targetEmissive = useMemo(
    () => new THREE.Color(activeFinish.emissive || '#0B0B0B'),
    [activeFinish.emissive],
  )

  const { bootGroup, materials, dispose } = useMemo(
    () => prepareWebGLBootScene(scene),
    [scene],
  )

  // StrictMode-safe disposal of cloned materials only (never disposes shared useGLTF textures)
  useEffect(() => {
    if (disposeTimerRef.current) {
      window.clearTimeout(disposeTimerRef.current)
      disposeTimerRef.current = null
    }
    materialsRef.current = materials
    onModelReady?.()

    return () => {
      materialsRef.current = []
      disposeTimerRef.current = window.setTimeout(() => {
        dispose()
      }, 60)
    }
  }, [dispose, materials, onModelReady])

  // GSAP zoom-in entrance & edition switch flourish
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

  // Shortest-path reset back to hero 3/4 football boot angle
  useEffect(() => {
    if (resetSignal > 0) {
      const baseYaw = -0.38
      const turns = Math.round((rotRef.current.yaw - baseYaw) / (Math.PI * 2))
      rotRef.current.yaw = baseYaw + turns * Math.PI * 2
      rotRef.current.pitch = 0.12
      rotRef.current.roll = -0.04
      if (dragStateRef.current) {
        dragStateRef.current.velYaw = 0
        dragStateRef.current.velPitch = 0
        dragStateRef.current.resumeAt = 0
      }
    }
  }, [dragStateRef, resetSignal])

  useFrame((state, delta) => {
    const root = rootGroupRef.current
    if (!root) return

    const dt = Math.min(delta, 0.05)
    elapsedRef.current += dt
    const elapsed = elapsedRef.current
    const now = performance.now()
    const isMobile = viewport.width < 640
    const isTablet = viewport.width >= 640 && viewport.width < 1024
    const drag = dragStateRef.current
    const rot = rotRef.current

    // Gently modulate surface sheen & tone across the 6 hero editions while preserving
    // the GLB's authentic black leather upper, dark laces, and crisp white studded soleplate
    const matLerp = Math.min(1, dt * 6)
    const editionGain = 0.9 + targetUpperColor.r * 0.22
    const targetRoughness = THREE.MathUtils.clamp(
      0.58 + (activeFinish.roughness ?? 0.66) * 0.45,
      0.52,
      1.0,
    )
    const targetEnv = (activeFinish.envIntensity ?? 2.0) * 0.85

    const activeMaterials = materialsRef.current
    for (let i = 0; i < activeMaterials.length; i++) {
      const mat = activeMaterials[i]
      if (!mat) continue
      if (mat.color) {
        const nextC = THREE.MathUtils.lerp(mat.color.r, editionGain, matLerp)
        mat.color.setRGB(nextC, nextC, nextC)
      }
      if (typeof mat.roughness === 'number') {
        mat.roughness = THREE.MathUtils.lerp(mat.roughness, targetRoughness, matLerp)
      }
      if (typeof mat.envMapIntensity === 'number') {
        mat.envMapIntensity = THREE.MathUtils.lerp(
          mat.envMapIntensity,
          targetEnv,
          matLerp,
        )
      }
      if (mat.emissive) {
        mat.emissive.lerp(targetEmissive, matLerp)
      }
    }

    const responsiveScale = isMobile ? 0.72 : isTablet ? 0.8 : 0.86
    const targetScale = responsiveScale * introRef.current.scale
    const targetX = isMobile ? 0 : isTablet ? 0.24 : 0.44

    const isDragging = Boolean(drag?.active)
    const floatAmp = isDragging ? 0.012 : 0.048
    const baseY = isMobile ? 0.12 : 0.16
    const targetY =
      baseY + introRef.current.liftY + Math.sin(elapsed * 1.45) * floatAmp

    root.position.x = THREE.MathUtils.lerp(root.position.x, targetX, dt * 6)
    root.position.y = THREE.MathUtils.lerp(root.position.y, targetY, dt * 6)
    root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, targetScale, dt * 7))

    if (isDragging && drag) {
      rot.yaw += drag.deltaYaw
      rot.pitch = THREE.MathUtils.clamp(rot.pitch + drag.deltaPitch, -1.35, 1.35)
      drag.deltaYaw = 0
      drag.deltaPitch = 0
      rot.autoFactor = 0
    } else {
      if (drag) {
        if (Math.abs(drag.velYaw) > 0.0002 || Math.abs(drag.velPitch) > 0.0002) {
          rot.yaw += drag.velYaw * dt * 60
          rot.pitch = THREE.MathUtils.clamp(
            rot.pitch + drag.velPitch * dt * 60,
            -1.35,
            1.35,
          )
          const decay = Math.pow(0.92, dt * 60)
          drag.velYaw *= decay
          drag.velPitch *= decay
        } else {
          drag.velYaw = 0
          drag.velPitch = 0
        }
      }

      const canAutoRotate = autoSpin && (!drag || now >= drag.resumeAt)
      rot.autoFactor = THREE.MathUtils.lerp(
        rot.autoFactor,
        canAutoRotate ? 1 : 0,
        dt * 3,
      )

      if (rot.autoFactor > 0.002) {
        rot.yaw += dt * 0.52 * rot.autoFactor
        // Subtle pitch wave showcases upper laces & white molded FG studs through each 360deg turn
        const showcasePitch = 0.12 + Math.sin(elapsed * 0.55) * 0.12
        const showcaseRoll = -0.04 + Math.cos(elapsed * 0.65) * 0.04
        rot.pitch = THREE.MathUtils.lerp(
          rot.pitch,
          showcasePitch,
          dt * 2.2 * rot.autoFactor,
        )
        rot.roll = THREE.MathUtils.lerp(
          rot.roll,
          showcaseRoll,
          dt * 2.2 * rot.autoFactor,
        )
      }
    }

    const desiredYaw = rot.yaw + introRef.current.spinBoost
    root.rotation.y = THREE.MathUtils.lerp(
      root.rotation.y,
      desiredYaw,
      isDragging ? Math.min(1, dt * 18) : Math.min(1, dt * 10),
    )
    root.rotation.x = THREE.MathUtils.lerp(
      root.rotation.x,
      rot.pitch,
      isDragging ? Math.min(1, dt * 18) : Math.min(1, dt * 8),
    )
    root.rotation.z = THREE.MathUtils.lerp(
      root.rotation.z,
      rot.roll,
      Math.min(1, dt * 6),
    )

    const desiredZ = isMobile ? 4.35 : isTablet ? 4.05 : 3.92
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, 0, dt * 4)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, 0.22, dt * 4)
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, desiredZ, dt * 4)

    if (onAngleFrame) {
      const deg =
        (((Math.round(((root.rotation.y + 0.38) * 180) / Math.PI) % 360) + 360) %
          360)
      if (deg !== lastReportedDegRef.current) {
        lastReportedDegRef.current = deg
        onAngleFrame(deg)
      }
    }
  })

  return (
    <group ref={rootGroupRef}>
      <primitive object={bootGroup} />
    </group>
  )
}

useGLTF.preload(BOOT_MODEL_PATH)

export default ShoeModel
