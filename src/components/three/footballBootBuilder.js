import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export const BOOT_MODEL_PATH = '/models/sneaker.glb'

// Canonical normalized framing shared identically by WebGL (ShoeModel) & Software 3D:
// - Raw GLB has Y-up, heel at -Z, toe at +Z (0.666 x 0.880 x 1.898 m).
// - Rotating +90deg around Y aligns heel to -X and toe to +X (classic right-facing hero profile).
export const BOOT_NORMALIZED_LENGTH = 2.68
export const BOOT_YAW_OFFSET = Math.PI / 2

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

// Compute canonical centering, +90deg Y-axis orientation & uniform scale for any loaded boot scene
function computeNormalizationTransform(sourceScene) {
  sourceScene.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(sourceScene)
  const center = new THREE.Vector3()
  const size = new THREE.Vector3()
  box.getCenter(center)
  box.getSize(size)

  const maxAxis = Math.max(size.x, size.y, size.z) || 1
  const scale = BOOT_NORMALIZED_LENGTH / maxAxis

  return { center, size, scale }
}

// Prepare an isolated, normalized WebGL scene clone directly from the real football boot GLB
// without mutating or disposing the shared useGLTF cache on React StrictMode remounts.
export function prepareWebGLBootScene(sourceScene) {
  const { center, scale } = computeNormalizationTransform(sourceScene)

  const clone = sourceScene.clone(true)
  const clonedMaterials = []

  clone.traverse((child) => {
    if (!child.isMesh) return
    child.castShadow = true
    child.receiveShadow = true

    const applyMatCalibration = (rawMat) => {
      if (!rawMat) return rawMat
      const mat = rawMat.clone()
      if (mat.map) {
        mat.map.colorSpace = THREE.SRGBColorSpace
        mat.map.anisotropy = 8
      }
      if (mat.normalMap) {
        mat.normalScale = new THREE.Vector2(1.15, 1.15)
        mat.normalMap.anisotropy = 4
      }
      if (mat.roughnessMap) {
        mat.roughnessMap.anisotropy = 4
      }
      // Calibrate PBR response for our bright silver-white studio softboxes
      mat.envMapIntensity = 1.65
      if (typeof mat.roughness === 'number') {
        mat.roughness = Math.min(1, mat.roughness * 0.92)
      }
      if (typeof mat.metalness === 'number') {
        mat.metalness = Math.min(0.45, mat.metalness * 0.35)
      }
      mat.emissive = new THREE.Color('#0B0B0B')
      mat.emissiveIntensity = 0.22
      mat.needsUpdate = true
      clonedMaterials.push(mat)
      return mat
    }

    if (Array.isArray(child.material)) {
      child.material = child.material.map(applyMatCalibration)
    } else {
      child.material = applyMatCalibration(child.material)
    }
  })

  // Center raw mesh inside a normalized pivot group oriented toe -> +X, heel -> -X
  clone.position.set(-center.x, -center.y, -center.z)

  const orientedGroup = new THREE.Group()
  orientedGroup.rotation.y = BOOT_YAW_OFFSET
  orientedGroup.scale.setScalar(scale)
  orientedGroup.add(clone)

  return {
    bootGroup: orientedGroup,
    materials: clonedMaterials,
    dispose() {
      for (const mat of clonedMaterials) {
        mat.dispose()
      }
    },
  }
}

// Downsample an embedded glTF texture (HTMLImageElement / ImageBitmap / Canvas) into a fast
// L1-cache-friendly RGBA Uint8ClampedArray for per-pixel 60fps Software 3D sampling.
function extractTexturePixels(texture, targetSize = 512) {
  const image = texture?.image
  if (!image || typeof document === 'undefined') return null

  const srcW = image.naturalWidth || image.width || 0
  const srcH = image.naturalHeight || image.height || 0
  if (!srcW || !srcH) return null

  const width = Math.min(targetSize, srcW)
  const height = Math.min(targetSize, srcH)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, width, height)
  const data = ctx.getImageData(0, 0, width, height).data

  return {
    data,
    width,
    height,
    flipY: Boolean(texture.flipY),
  }
}

// Extract normalized vertices, normals, UVs, indices & real embedded PBR textures from the
// football boot GLB so SoftwareShoe3DCanvas renders the exact same 3D model & textures as WebGL.
export function extractSoftwareBootData(sourceScene) {
  const { center, scale } = computeNormalizationTransform(sourceScene)

  // Match prepareWebGLBootScene transform exactly: scale * RotY(+90deg) * (v - center)
  const cosY = Math.cos(BOOT_YAW_OFFSET)
  const sinY = Math.sin(BOOT_YAW_OFFSET)

  const posOut = []
  const normOut = []
  const uvOut = []
  const idxOut = []

  let diffuseTex = null
  let ormTex = null

  const vPos = new THREE.Vector3()
  const vNorm = new THREE.Vector3()
  const normalMatrix = new THREE.Matrix3()

  sourceScene.traverse((child) => {
    if (!child.isMesh || !child.geometry?.attributes?.position) return

    const geo = child.geometry
    const posAttr = geo.attributes.position
    const normAttr = geo.attributes.normal
    const uvAttr = geo.attributes.uv
    const indexAttr = geo.index

    // Capture the GLB's real embedded diffuse (albedo) and ORM (occlusion/roughness/metal) maps
    const mat = Array.isArray(child.material) ? child.material[0] : child.material
    if (mat) {
      if (!diffuseTex && mat.map) {
        diffuseTex = extractTexturePixels(mat.map, 512)
      }
      if (!ormTex && (mat.roughnessMap || mat.metalnessMap)) {
        ormTex = extractTexturePixels(mat.roughnessMap || mat.metalnessMap, 512)
      }
    }

    child.updateWorldMatrix(true, false)
    const worldMat = child.matrixWorld
    normalMatrix.getNormalMatrix(worldMat)

    const baseVertex = posOut.length / 3
    const vertCount = posAttr.count

    for (let i = 0; i < vertCount; i++) {
      vPos.fromBufferAttribute(posAttr, i).applyMatrix4(worldMat)
      const cx = vPos.x - center.x
      const cy = vPos.y - center.y
      const cz = vPos.z - center.z

      // Rotate +90deg around Y and scale uniformly
      const rx = (cx * cosY + cz * sinY) * scale
      const ry = cy * scale
      const rz = (-cx * sinY + cz * cosY) * scale
      posOut.push(rx, ry, rz)

      if (normAttr) {
        vNorm.fromBufferAttribute(normAttr, i).applyMatrix3(normalMatrix).normalize()
        const nrx = vNorm.x * cosY + vNorm.z * sinY
        const nry = vNorm.y
        const nrz = -vNorm.x * sinY + vNorm.z * cosY
        const nLen = Math.hypot(nrx, nry, nrz) || 1
        normOut.push(nrx / nLen, nry / nLen, nrz / nLen)
      } else {
        normOut.push(0, 1, 0)
      }

      if (uvAttr) {
        const u = clamp01(uvAttr.getX(i))
        const v = clamp01(uvAttr.getY(i))
        uvOut.push(u, v)
      } else {
        uvOut.push(0.5, 0.5)
      }
    }

    if (indexAttr) {
      const idxCount = indexAttr.count
      for (let k = 0; k < idxCount; k++) {
        idxOut.push(baseVertex + indexAttr.getX(k))
      }
    } else {
      for (let k = 0; k < vertCount; k++) {
        idxOut.push(baseVertex + k)
      }
    }
  })

  if (posOut.length === 0) {
    throw new Error('No mesh geometry found in football boot GLB')
  }

  return {
    vertCount: posOut.length / 3,
    triCount: idxOut.length / 3,
    positions: new Float32Array(posOut),
    normals: new Float32Array(normOut),
    uvs: new Float32Array(uvOut),
    indices: new Uint32Array(idxOut),
    diffuseTex,
    ormTex,
  }
}

let cachedBootPromise = null

// Cached GLB loader shared across SoftwareShoe3DCanvas mounts
export function loadFootballBootData() {
  if (cachedBootPromise) return cachedBootPromise

  cachedBootPromise = new Promise((resolve, reject) => {
    const loader = new GLTFLoader()
    loader.load(
      BOOT_MODEL_PATH,
      (gltf) => {
        try {
          resolve(extractSoftwareBootData(gltf.scene))
        } catch (err) {
          cachedBootPromise = null
          reject(err)
        }
      },
      undefined,
      (err) => {
        cachedBootPromise = null
        reject(err)
      },
    )
  })

  return cachedBootPromise
}
