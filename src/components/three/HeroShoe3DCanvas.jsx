import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import ShoeModel from './ShoeModel'
import SoftwareShoe3DCanvas from './SoftwareShoe3DCanvas'

// Synchronously probe whether the browser allows creating a WebGL context
// so WebGL-disabled browsers render the real 3D GLB model cleanly via Software 3D
// without throwing uncaught WebGLRenderer console errors.
function detectWebGLSupport() {
  if (typeof document === 'undefined') return false
  if (
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('render') === 'software'
  ) {
    return false
  }
  try {
    const testCanvas = document.createElement('canvas')
    const attrs = {
      alpha: true,
      antialias: true,
      failIfMajorPerformanceCaveat: false,
    }
    const gl =
      testCanvas.getContext('webgl2', attrs) ||
      testCanvas.getContext('webgl', attrs) ||
      testCanvas.getContext('experimental-webgl', attrs)
    if (!gl) return false
    const loseExt = gl.getExtension('WEBGL_lose_context')
    if (loseExt) loseExt.loseContext()
    return true
  } catch {
    return false
  }
}

function createSoftShadowTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.5,
  )
  grad.addColorStop(0, 'rgba(23, 23, 23, 0.42)')
  grad.addColorStop(0.42, 'rgba(23, 23, 23, 0.22)')
  grad.addColorStop(0.75, 'rgba(23, 23, 23, 0.06)')
  grad.addColorStop(1, 'rgba(23, 23, 23, 0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

// Lightweight procedural 3D studio floor shadow (zero extra FBO render passes per frame)
function StudioFloorShadow() {
  const meshRef = useRef(null)
  const elapsedRef = useRef(0)
  const disposeTimerRef = useRef(null)

  const shadowTexture = useMemo(() => createSoftShadowTexture(), [])

  useEffect(() => {
    if (disposeTimerRef.current) {
      window.clearTimeout(disposeTimerRef.current)
      disposeTimerRef.current = null
    }
    return () => {
      disposeTimerRef.current = window.setTimeout(() => {
        shadowTexture?.dispose()
      }, 60)
    }
  }, [shadowTexture])

  useFrame((state, delta) => {
    const mesh = meshRef.current
    if (!mesh) return
    const dt = Math.min(delta, 0.05)
    elapsedRef.current += dt

    const width = state.size.width
    const targetX = width < 640 ? 0 : width < 1024 ? 0.24 : 0.44
    mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetX, dt * 6)

    const breathe = Math.sin(elapsedRef.current * 1.45)
    const scaleFactor = 1 - breathe * 0.045
    mesh.scale.set(2.35 * scaleFactor, 1.25 * scaleFactor, 1)
    if (mesh.material) {
      mesh.material.opacity = 0.86 - breathe * 0.08
    }
  })

  if (!shadowTexture) return null

  return (
    <mesh
      ref={meshRef}
      position={[0.44, -0.56, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[2.35, 1.25, 1]}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={shadowTexture}
        transparent
        depthWrite={false}
        opacity={0.86}
      />
    </mesh>
  )
}

// Isolates IBL Environment FBO so GPUs without half-float cube targets still render the 3D GLB
class SafeEnvironmentBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

function createResilientWebGLRenderer(defaults) {
  const canvas = defaults?.canvas
  try {
    return new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'default',
      failIfMajorPerformanceCaveat: false,
    })
  } catch {
    return new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
      failIfMajorPerformanceCaveat: false,
    })
  }
}

function HeroShoe3DCanvas({
  activeFinish,
  editionKey,
  autoSpin = true,
  resetSignal,
  onInteractChange,
  onAngleFrame,
}) {
  const [hasWebGL] = useState(detectWebGLSupport)
  const [isModelReady, setIsModelReady] = useState(false)
  const [contextLost, setContextLost] = useState(false)
  const [isPointerDragging, setIsPointerDragging] = useState(false)
  const canvasCleanupRef = useRef(null)

  const dragStateRef = useRef({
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
    return () => {
      if (canvasCleanupRef.current) {
        canvasCleanupRef.current()
        canvasCleanupRef.current = null
      }
    }
  }, [])

  const handleModelReady = useCallback(() => {
    setIsModelReady(true)
  }, [])

  const handleCanvasCreated = useCallback(({ gl }) => {
    const domEl = gl.domElement
    function onLost(event) {
      event.preventDefault()
      setContextLost(true)
    }
    function onRestored() {
      setContextLost(false)
    }
    domEl.addEventListener('webglcontextlost', onLost, false)
    domEl.addEventListener('webglcontextrestored', onRestored, false)
    canvasCleanupRef.current = () => {
      domEl.removeEventListener('webglcontextlost', onLost, false)
      domEl.removeEventListener('webglcontextrestored', onRestored, false)
    }
  }, [])

  const handlePointerDown = useCallback(
    (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return
      const drag = dragStateRef.current
      drag.active = true
      drag.pointerId = event.pointerId
      drag.lastX = event.clientX
      drag.lastY = event.clientY
      drag.velYaw = 0
      drag.velPitch = 0
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // Ignore capture failure on synthetic pointer events
      }
      setIsPointerDragging(true)
      onInteractChange?.(true)
    },
    [onInteractChange],
  )

  const handlePointerMove = useCallback((event) => {
    const drag = dragStateRef.current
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
      const drag = dragStateRef.current
      if (!drag.active || drag.pointerId !== event.pointerId) return
      drag.active = false
      drag.pointerId = null
      drag.resumeAt = performance.now() + 1800
      try {
        event.currentTarget.releasePointerCapture(event.pointerId)
      } catch {
        // Ignore release if capture was already dropped
      }
      setIsPointerDragging(false)
      onInteractChange?.(false)
    },
    [onInteractChange],
  )

  const software3D = (
    <SoftwareShoe3DCanvas
      activeFinish={activeFinish}
      editionKey={editionKey}
      autoSpin={autoSpin}
      resetSignal={resetSignal}
      onInteractChange={onInteractChange}
      onAngleFrame={onAngleFrame}
    />
  )

  if (!hasWebGL || contextLost) {
    return software3D
  }

  return (
    <WebGLErrorBoundary fallback={software3D}>
      <div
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
        {/* Smooth studio loader visible until the 3D GLB sneaker mounts */}
        <div
          aria-hidden={isModelReady}
          className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 transition-opacity duration-500 ${
            isModelReady ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E0E0E0] border-t-[#171717]" />
          <span className="mono text-[#777777]">LOADING 3D FOOTBALL BOOT...</span>
        </div>

        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.22, 3.85], fov: 34, near: 0.1, far: 100 }}
          gl={createResilientWebGLRenderer}
          onCreated={handleCanvasCreated}
          style={{ background: 'transparent' }}
        >
          {/* High-contrast photographic studio lighting calibrated for silver-white studio backdrop */}
          <ambientLight intensity={0.78} color="#F5F5F5" />
          <hemisphereLight args={['#FFFFFF', '#9E9E9E', 0.65]} />
          <directionalLight
            position={[-3.5, 6.2, 5.4]}
            intensity={2.95}
            color="#FFFFFF"
          />
          <directionalLight
            position={[5.4, 3.0, -3.2]}
            intensity={1.95}
            color="#D1D1D1"
          />
          <spotLight
            position={[-1.2, 6.4, -3.6]}
            angle={0.52}
            penumbra={0.9}
            intensity={2.45}
            color="#F5F5F5"
          />
          <pointLight
            position={[0, -2.5, 2.4]}
            intensity={1.15}
            color="#E5E5E5"
            distance={9}
          />

          {/* Procedural silver & white studio softboxes isolated so minimal GPUs still render 3D GLB */}
          <SafeEnvironmentBoundary>
            <Environment resolution={256} frames={1}>
              <Lightformer
                form="rect"
                intensity={3.2}
                position={[-1, 6.2, 2.2]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[10, 4.5, 1]}
                color="#FFFFFF"
              />
              <Lightformer
                form="rect"
                intensity={2.6}
                position={[-6, 2.2, 2.5]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[8, 4, 1]}
                color="#F5F5F5"
              />
              <Lightformer
                form="rect"
                intensity={1.9}
                position={[6, 1.8, 1]}
                rotation={[0, -Math.PI / 2, 0]}
                scale={[7, 3.5, 1]}
                color="#BDBDBD"
              />
              <Lightformer
                form="ring"
                intensity={1.7}
                position={[0, 1.2, -5.8]}
                scale={6.5}
                color="#F5F5F5"
              />
            </Environment>
          </SafeEnvironmentBoundary>

          <Suspense fallback={null}>
            <ShoeModel
              activeFinish={activeFinish}
              editionKey={editionKey}
              autoSpin={autoSpin}
              dragStateRef={dragStateRef}
              resetSignal={resetSignal}
              onModelReady={handleModelReady}
              onAngleFrame={onAngleFrame}
            />
          </Suspense>

          {/* Soft procedural studio floor shadow centered directly beneath the 3D sneaker */}
          <StudioFloorShadow />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  )
}

export default HeroShoe3DCanvas
