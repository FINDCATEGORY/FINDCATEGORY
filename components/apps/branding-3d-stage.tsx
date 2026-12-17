"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { Pause, Play, RotateCcw, Move3d } from "lucide-react"
import type { BrandingPortfolioItem } from "@/data/branding-portfolio"
import { BrandingCss3DStage } from "./branding-css-3d-stage"

interface Branding3DStageProps {
  item: BrandingPortfolioItem
}

/** Three.js WebGLRenderer 생성 전에 콘솔 에러 없이 WebGL 가능 여부를 안전하게 사전 확인 */
function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false
  try {
    const canvas = document.createElement("canvas")
    const attrs: WebGLContextAttributes = {
      antialias: true,
      alpha: true,
      failIfMajorPerformanceCaveat: false,
    }
    const gl =
      canvas.getContext("webgl2", attrs) ||
      canvas.getContext("webgl", attrs) ||
      canvas.getContext("experimental-webgl", attrs)
    if (!gl) return false
    const webgl = gl as WebGLRenderingContext
    if (webgl.isContextLost?.()) return false
    const loseExt = webgl.getExtension?.("WEBGL_lose_context")
    loseExt?.loseContext()
    return true
  } catch {
    return false
  }
}

/** 미세한 고급 지류 질감 노이즈 추가 */
function addPaperGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha = 0.028,
) {
  ctx.save()
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * width
    const y = Math.random() * height
    const bright = Math.random() > 0.5 ? 255 : 0
    ctx.fillStyle = `rgba(${bright},${bright},${bright},${alpha})`
    ctx.fillRect(x, y, 2, 2)
  }
  ctx.restore()
}

/** 텍스처 공통 설정 */
function configureTexture(
  tex: THREE.Texture,
  maxAnisotropy: number,
): THREE.Texture {
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = Math.min(maxAnisotropy, 8)
  tex.needsUpdate = true
  return tex
}

/** 단상자 정면 캔버스 텍스처 */
function createBoxFrontTexture(
  item: BrandingPortfolioItem,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 1024
  const h = 1536
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!

  const [bg, , cream, gold] = [
    item.palette[0] || "#1A211C",
    item.palette[1] || "#5B6E5F",
    item.palette[2] || "#EAE4D8",
    item.palette[3] || "#C8A97E",
  ]

  // 베이스 컬러 + 은은한 스튜디오 명암
  const grad = ctx.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, bg)
  grad.addColorStop(1, "#121814")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
  addPaperGrain(ctx, w, h, 0.032)

  // 미세한 상단 플랩 절취 음영
  ctx.strokeStyle = "rgba(255,255,255,0.06)"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, 14)
  ctx.lineTo(w, 14)
  ctx.stroke()

  // 좌상단 골드 호일 도트
  const dotGrad = ctx.createRadialGradient(132, 138, 6, 138, 144, 34)
  dotGrad.addColorStop(0, "#E7CFA4")
  dotGrad.addColorStop(0.65, gold)
  dotGrad.addColorStop(1, "#9B7B52")
  ctx.fillStyle = dotGrad
  ctx.beginPath()
  ctx.arc(138, 144, 28, 0, Math.PI * 2)
  ctx.fill()

  // 우상단 용량 표기
  ctx.fillStyle = "rgba(234,228,216,0.58)"
  ctx.font = "500 32px ui-monospace, SFMono-Regular, Menlo, monospace"
  ctx.textAlign = "right"
  ctx.fillText("50 ML", w - 104, 154)

  // 하단 워드마크 & 제품명
  ctx.textAlign = "left"
  ctx.fillStyle = cream
  ctx.font = "600 108px -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif"
  const brandText = item.brand.split("").join("  ")
  ctx.fillText(brandText, 108, 1090)

  // 헤어라인 디바이더
  ctx.fillStyle = "rgba(234,228,216,0.22)"
  ctx.fillRect(108, 1146, w - 216, 2)

  // 서브타이틀
  ctx.fillStyle = "rgba(234,228,216,0.72)"
  ctx.font = "500 30px -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif"
  ctx.fillText("B O T A N I C A L   S E R U M", 108, 1212)

  ctx.fillStyle = "rgba(200,169,126,0.78)"
  ctx.font = "500 24px ui-monospace, SFMono-Regular, Menlo, monospace"
  ctx.fillText("NO. 01  ·  COLD PRESSED EXTRACT", 108, 1266)

  // 바닥 원산지 마이크로 텍스트
  ctx.fillStyle = "rgba(234,228,216,0.38)"
  ctx.font = "500 22px ui-monospace, SFMono-Regular, Menlo, monospace"
  ctx.fillText("1.69 FL. OZ.  /  SEOUL", 108, h - 92)

  return configureTexture(new THREE.CanvasTexture(canvas), maxAnisotropy) as THREE.CanvasTexture
}

/** 단상자 후면 캔버스 텍스처 (360° 회전 시 뒷면까지 완성도 유지) */
function createBoxBackTexture(
  item: BrandingPortfolioItem,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 1024
  const h = 1536
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!

  const [bg, , cream, gold] = [
    item.palette[0] || "#1A211C",
    item.palette[1] || "#5B6E5F",
    item.palette[2] || "#EAE4D8",
    item.palette[3] || "#C8A97E",
  ]

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  addPaperGrain(ctx, w, h, 0.03)

  // 상단 브랜드명
  ctx.fillStyle = cream
  ctx.font = "600 54px -apple-system, BlinkMacSystemFont, sans-serif"
  ctx.fillText(item.brand.split("").join(" "), 110, 175)

  ctx.fillStyle = "rgba(200,169,126,0.75)"
  ctx.font = "500 24px ui-monospace, SFMono-Regular, monospace"
  ctx.fillText("BOTANICAL SERUM  ·  NO. 01", 110, 224)

  ctx.fillStyle = "rgba(234,228,216,0.18)"
  ctx.fillRect(110, 272, w - 220, 2)

  // 사용 설명 블록
  const writeBlock = (title: string, lines: string[], startY: number) => {
    ctx.fillStyle = gold
    ctx.font = "600 24px ui-monospace, SFMono-Regular, monospace"
    ctx.fillText(title, 110, startY)

    ctx.fillStyle = "rgba(234,228,216,0.68)"
    ctx.font = "400 26px -apple-system, BlinkMacSystemFont, sans-serif"
    lines.forEach((line, idx) => {
      ctx.fillText(line, 110, startY + 48 + idx * 40)
    })
  }

  writeBlock(
    "FORMULATION",
    [
      "A lightweight daily botanical concentrate formulated",
      "with cold-pressed camellia seed, centella asiatica,",
      "and plant-derived squalane to calm and restore.",
    ],
    360,
  )

  writeBlock(
    "DIRECTIONS",
    [
      "Apply 2–3 drops onto cleansed skin morning and",
      "evening. Gently press with fingertips until absorbed.",
    ],
    610,
  )

  writeBlock(
    "KEY INGREDIENTS",
    [
      "Camellia Japonica Seed Oil, Centella Asiatica",
      "Extract, Squalane, Niacinamide, Panthenol,",
      "Tocopherol, Rosmarinus Officinalis Leaf Oil.",
    ],
    810,
  )

  // 하단 바코드 & 아이콘 그래픽
  ctx.fillStyle = "rgba(234,228,216,0.18)"
  ctx.fillRect(110, 1140, w - 220, 2)

  // 미니멀 바코드
  ctx.fillStyle = "rgba(234,228,216,0.82)"
  const bars = [4, 2, 6, 3, 2, 5, 2, 4, 7, 2, 3, 5, 2, 4, 2, 6, 3, 2, 5, 4, 2, 6, 2, 3]
  let bx = 110
  bars.forEach((bw, idx) => {
    if (idx % 2 === 0) {
      ctx.fillRect(bx, 1200, bw * 3, 120)
    }
    bx += bw * 4.5
  })

  ctx.fillStyle = "rgba(234,228,216,0.52)"
  ctx.font = "500 22px ui-monospace, SFMono-Regular, monospace"
  ctx.fillText("8  809264  100501", 110, 1364)

  ctx.textAlign = "right"
  ctx.fillText("50 ML e 1.69 FL. OZ.", w - 110, 1255)
  ctx.fillText("CRUELTY FREE · VEGAN", w - 110, 1295)
  ctx.fillText("FSC CERTIFIED PAPER", w - 110, 1335)

  return configureTexture(new THREE.CanvasTexture(canvas), maxAnisotropy) as THREE.CanvasTexture
}

/** 단상자 측면 캔버스 텍스처 (세이지 포인트 우측면 / 다크 좌측면) */
function createBoxSideTexture(
  bgColor: string,
  textColor: string,
  label: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 512
  const h = 1536
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!

  ctx.fillStyle = bgColor
  ctx.fillRect(0, 0, w, h)
  addPaperGrain(ctx, w, h, 0.03)

  // 세로 회전 타이포그래피
  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.fillStyle = textColor
  ctx.font = "500 26px ui-monospace, SFMono-Regular, Menlo, monospace"
  ctx.textAlign = "center"
  ctx.fillText(label, 0, 10)
  ctx.restore()

  return configureTexture(new THREE.CanvasTexture(canvas), maxAnisotropy) as THREE.CanvasTexture
}

/** 단상자 상단 플랩 텍스처 */
function createBoxTopTexture(
  item: BrandingPortfolioItem,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 1024
  const h = 512
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!

  const bg = item.palette[0] || "#1A211C"
  const gold = item.palette[3] || "#C8A97E"

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  addPaperGrain(ctx, w, h, 0.03)

  // 턱인 플랩 미세 라인
  ctx.strokeStyle = "rgba(255,255,255,0.09)"
  ctx.lineWidth = 3
  ctx.strokeRect(24, 24, w - 48, h - 48)

  // 중앙 미니멀 엠블럼
  ctx.strokeStyle = gold
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 72, 0, Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = gold
  ctx.font = "600 66px -apple-system, BlinkMacSystemFont, sans-serif"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(item.brand[0] || "S", w / 2, h / 2 + 4)

  return configureTexture(new THREE.CanvasTexture(canvas), maxAnisotropy) as THREE.CanvasTexture
}

/** 보틀 랩어라운드 종이 라벨 텍스처 */
function createBottleLabelTexture(
  item: BrandingPortfolioItem,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 1536
  const h = 768
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!

  const [dark, sage, cream] = [
    item.palette[0] || "#1A211C",
    item.palette[1] || "#5B6E5F",
    item.palette[2] || "#EAE4D8",
  ]

  ctx.fillStyle = "#F6F3EC"
  ctx.fillRect(0, 0, w, h)
  addPaperGrain(ctx, w, h, 0.025)

  // 미세 보더
  ctx.strokeStyle = "rgba(26,33,28,0.12)"
  ctx.lineWidth = 3
  ctx.strokeRect(24, 24, w - 48, h - 48)

  // 정면 중앙 영역 (CylinderGeometry에서 +Z 방향은 u = 0.5 근처)
  const cx = w * 0.5
  ctx.textAlign = "center"
  ctx.fillStyle = dark
  ctx.font = "700 84px -apple-system, BlinkMacSystemFont, sans-serif"
  ctx.fillText(item.brand.split("").join(" "), cx, 265)

  ctx.fillStyle = sage
  ctx.fillRect(cx - 110, 315, 220, 3)

  ctx.fillStyle = "rgba(26,33,28,0.72)"
  ctx.font = "500 30px -apple-system, BlinkMacSystemFont, sans-serif"
  ctx.fillText("BOTANICAL SERUM", cx, 390)

  ctx.fillStyle = "rgba(26,33,28,0.48)"
  ctx.font = "500 26px ui-monospace, SFMono-Regular, monospace"
  ctx.fillText("NO. 01   ·   50 ML", cx, 456)

  ctx.fillStyle = "rgba(26,33,28,0.38)"
  ctx.font = "500 20px ui-monospace, SFMono-Regular, monospace"
  ctx.fillText("COLD PRESSED EXTRACT  /  SEOUL", cx, 610)

  // 측면/후면 보조 정보
  ctx.fillStyle = cream
  ctx.fillRect(90, 290, 220, 4)
  ctx.textAlign = "left"
  ctx.fillStyle = "rgba(26,33,28,0.46)"
  ctx.font = "500 20px ui-monospace, SFMono-Regular, monospace"
  ctx.fillText("DERMATOLOGICALLY TESTED", 90, 360)
  ctx.fillText("VEGAN · CRUELTY FREE", 90, 398)
  ctx.fillText("BATCH 26A · 1.69 FL.OZ", 90, 436)

  return configureTexture(new THREE.CanvasTexture(canvas), maxAnisotropy) as THREE.CanvasTexture
}

/** 부드러운 스튜디오 바닥 컨택트 그림자 텍스처 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")!

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.48,
  )
  grad.addColorStop(0, "rgba(22, 24, 20, 0.26)")
  grad.addColorStop(0.55, "rgba(22, 24, 20, 0.09)")
  grad.addColorStop(1, "rgba(22, 24, 20, 0)")

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(canvas)
}

export function Branding3DStage({ item }: Branding3DStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const resetAnimRef = useRef<number | null>(null)

  const [autoRotate, setAutoRotate] = useState(true)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [useCssFallback, setUseCssFallback] = useState<boolean>(() => !detectWebGLSupport())

  // 기본 히어로 카메라 각도 (약간 3/4 시점에서 입체감이 바로 느껴지도록)
  const defaultCamPos = useRef(new THREE.Vector3(1.55, 1.85, 5.15))
  const defaultTarget = useRef(new THREE.Vector3(0.05, 1.15, 0))

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate
    }
  }, [autoRotate])

  const handleResetView = useCallback(() => {
    const cam = cameraRef.current
    const controls = controlsRef.current
    if (!cam || !controls) return

    if (resetAnimRef.current) {
      cancelAnimationFrame(resetAnimRef.current)
    }

    const startPos = cam.position.clone()
    const startTarget = controls.target.clone()
    const endPos = defaultCamPos.current.clone()
    const endTarget = defaultTarget.current.clone()
    const startTime = performance.now()
    const duration = 550

    const animateReset = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1)
      const ease = 1 - Math.pow(1 - t, 3)
      cam.position.lerpVectors(startPos, endPos, ease)
      controls.target.lerpVectors(startTarget, endTarget, ease)
      controls.update()
      if (t < 1) {
        resetAnimRef.current = requestAnimationFrame(animateReset)
      } else {
        resetAnimRef.current = null
      }
    }
    resetAnimRef.current = requestAnimationFrame(animateReset)
  }, [])

  useEffect(() => {
    if (useCssFallback) return
    const container = mountRef.current
    if (!container) return

    if (!detectWebGLSupport()) {
      setUseCssFallback(true)
      return
    }

    let disposed = false
    let rafId = 0

    const width = container.clientWidth || 800
    const height = container.clientHeight || 500

    // 1. Scene & Camera
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100)
    camera.position.copy(defaultCamPos.current)
    cameraRef.current = camera

    // 2. Renderer (실패 시 CSS 3D 뷰어로 즉시 안전 폴백)
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        failIfMajorPerformanceCaveat: false,
      })
    } catch {
      setUseCssFallback(true)
      return
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault()
      setUseCssFallback(true)
    }
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost)
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.appendChild(renderer.domElement)

    const maxAniso = renderer.capabilities.getMaxAnisotropy()

    // 3. Studio Environment Lighting (외부 HDRI 없이 즉각적 소프트박스 반사)
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = envRT.texture
    pmremGenerator.dispose()

    const ambient = new THREE.AmbientLight(0xffffff, 0.45)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xfffcf5, 1.55)
    keyLight.position.set(4.2, 6.8, 5.2)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 20
    keyLight.shadow.camera.left = -4
    keyLight.shadow.camera.right = 4
    keyLight.shadow.camera.top = 4
    keyLight.shadow.camera.bottom = -4
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.radius = 4
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xeef4ff, 0.65)
    fillLight.position.set(-4.5, 3.2, 2.5)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.75)
    rimLight.position.set(-1.5, 4.5, -5.0)
    scene.add(rimLight)

    // 4. 스튜디오 바닥 그림자 플레인
    const shadowFloorGeo = new THREE.PlaneGeometry(14, 14)
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.14 })
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat)
    shadowFloor.rotation.x = -Math.PI / 2
    shadowFloor.position.y = 0
    shadowFloor.receiveShadow = true
    scene.add(shadowFloor)

    // 정리 대상 추적
    const disposableGeometries: THREE.BufferGeometry[] = [shadowFloorGeo]
    const disposableMaterials: THREE.Material[] = [shadowFloorMat]
    const disposableTextures: THREE.Texture[] = []

    const showcaseGroup = new THREE.Group()
    scene.add(showcaseGroup)

    const modelUrl = item.model3d?.modelUrl

    if (modelUrl) {
      // 하이브리드 모드 A: 외부 .glb 3D 모델 로드
      const loader = new GLTFLoader()
      loader.load(
        modelUrl,
        (gltf) => {
          if (disposed) return
          const root = gltf.scene
          const box = new THREE.Box3().setFromObject(root)
          const size = new THREE.Vector3()
          const center = new THREE.Vector3()
          box.getSize(size)
          box.getCenter(center)

          const maxAxis = Math.max(size.x, size.y, size.z) || 1
          const scale = 2.4 / maxAxis
          root.scale.setScalar(scale)
          root.position.set(
            -center.x * scale,
            -box.min.y * scale,
            -center.z * scale,
          )
          root.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh
              mesh.castShadow = true
              mesh.receiveShadow = true
            }
          })
          showcaseGroup.add(root)
          setIsReady(true)
        },
        undefined,
        () => {
          if (!disposed) setIsReady(true)
        },
      )
    } else {
      // 하이브리드 모드 B: 2D 텍스처 매핑 기반 스튜디오 3D 코스메틱 세트 (단상자 + 세럼 보틀)
      const texLoader = new THREE.TextureLoader()
      const customTex = item.model3d?.textures

      const loadOrFallback = (
        url: string | undefined,
        fallbackFactory: () => THREE.CanvasTexture,
      ): THREE.Texture => {
        if (url) {
          const loaded = texLoader.load(url)
          configureTexture(loaded, maxAniso)
          disposableTextures.push(loaded)
          return loaded
        }
        const generated = fallbackFactory()
        disposableTextures.push(generated)
        return generated
      }

      const [c1, c2, c3] = [
        item.palette[0] || "#1A211C",
        item.palette[1] || "#5B6E5F",
        item.palette[2] || "#EAE4D8",
      ]

      // ── Object 1: SOLIS 단상자 (BoxGeometry 6면 개별 매핑) ──
      const frontTex = loadOrFallback(customTex?.front, () =>
        createBoxFrontTexture(item, maxAniso),
      )
      const backTex = loadOrFallback(customTex?.back, () =>
        createBoxBackTexture(item, maxAniso),
      )
      const rightSideTex = loadOrFallback(customTex?.side, () =>
        createBoxSideTexture(c2, "rgba(234,228,216,0.78)", "SOLIS  ·  BOTANICAL REPAIR COMPLEX", maxAniso),
      )
      const leftSideTex = loadOrFallback(customTex?.side, () =>
        createBoxSideTexture(c1, "rgba(234,228,216,0.5)", "COLD PRESSED  ·  VEGAN  ·  50 ML", maxAniso),
      )
      const topTex = loadOrFallback(customTex?.top, () =>
        createBoxTopTexture(item, maxAniso),
      )
      const bottomTex = createBoxSideTexture(c1, "rgba(234,228,216,0.45)", "LOT 26A · MADE IN KOREA", maxAniso)
      disposableTextures.push(bottomTex)

      const boxW = 1.46
      const boxH = 2.34
      const boxD = 0.72
      const boxGeo = new THREE.BoxGeometry(boxW, boxH, boxD)
      disposableGeometries.push(boxGeo)

      const makePaperMat = (map: THREE.Texture) => {
        const mat = new THREE.MeshStandardMaterial({
          map,
          roughness: 0.74,
          metalness: 0.04,
        })
        disposableMaterials.push(mat)
        return mat
      }

      // Three.js BoxGeometry 면 순서: [+x(우), -x(좌), +y(상), -y(하), +z(앞), -z(뒤)]
      const boxMaterials = [
        makePaperMat(rightSideTex),
        makePaperMat(leftSideTex),
        makePaperMat(topTex),
        makePaperMat(bottomTex),
        makePaperMat(frontTex),
        makePaperMat(backTex),
      ]

      const boxMesh = new THREE.Mesh(boxGeo, boxMaterials)
      boxMesh.position.set(-0.56, boxH / 2, 0)
      boxMesh.rotation.y = 0.14
      boxMesh.castShadow = true
      boxMesh.receiveShadow = true
      showcaseGroup.add(boxMesh)

      // ── Object 2: SOLIS 반투명 유리 세럼 드로퍼 보틀 ──
      const bottleGroup = new THREE.Group()
      bottleGroup.position.set(0.86, 0, 0.18)
      bottleGroup.rotation.y = -0.18
      showcaseGroup.add(bottleGroup)

      // 2-1. 유리 보틀 외곽 (LatheGeometry로 부드러운 어깨·바닥 곡선 구현)
      const bottleProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.39, 0.0),
        new THREE.Vector2(0.44, 0.05),
        new THREE.Vector2(0.44, 1.18),
        new THREE.Vector2(0.41, 1.3),
        new THREE.Vector2(0.31, 1.42),
        new THREE.Vector2(0.19, 1.48),
        new THREE.Vector2(0.19, 1.62),
      ]
      const glassGeo = new THREE.LatheGeometry(bottleProfile, 64)
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(c3),
        roughness: 0.28,
        metalness: 0.02,
        transmission: 0.56,
        thickness: 0.65,
        ior: 1.48,
        clearcoat: 0.45,
        clearcoatRoughness: 0.22,
      })
      disposableGeometries.push(glassGeo)
      disposableMaterials.push(glassMat)

      const glassMesh = new THREE.Mesh(glassGeo, glassMat)
      glassMesh.castShadow = true
      glassMesh.receiveShadow = true
      bottleGroup.add(glassMesh)

      // 2-2. 내부 보태니컬 세럼 액체
      const liquidGeo = new THREE.CylinderGeometry(0.38, 0.38, 1.06, 48)
      const liquidMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#d5c39c"),
        roughness: 0.18,
        metalness: 0.0,
        transparent: true,
        opacity: 0.72,
      })
      disposableGeometries.push(liquidGeo)
      disposableMaterials.push(liquidMat)

      const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat)
      liquidMesh.position.y = 0.6
      bottleGroup.add(liquidMesh)

      // 2-3. 내부 유리 스포이드 대롱
      const pipetteGeo = new THREE.CylinderGeometry(0.026, 0.018, 1.25, 20)
      const pipetteMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.12,
        transparent: true,
        opacity: 0.52,
      })
      disposableGeometries.push(pipetteGeo)
      disposableMaterials.push(pipetteMat)

      const pipetteMesh = new THREE.Mesh(pipetteGeo, pipetteMat)
      pipetteMesh.position.y = 0.88
      bottleGroup.add(pipetteMesh)

      // 2-4. 곡면 종이 라벨 (랩어라운드 실린더)
      const labelTex = loadOrFallback(customTex?.label, () =>
        createBottleLabelTexture(item, maxAniso),
      )
      const labelGeo = new THREE.CylinderGeometry(
        0.446,
        0.446,
        0.82,
        64,
        1,
        true,
      )
      const labelMat = new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.78,
        metalness: 0.02,
      })
      disposableGeometries.push(labelGeo)
      disposableMaterials.push(labelMat)

      const labelMesh = new THREE.Mesh(labelGeo, labelMat)
      labelMesh.position.y = 0.64
      // CylinderGeometry u=0.5 정면 텍스트가 +Z를 향하도록 정렬
      labelMesh.rotation.y = Math.PI
      labelMesh.castShadow = true
      labelMesh.receiveShadow = true
      bottleGroup.add(labelMesh)

      // 2-5. 브러시드 알루미늄 넥 칼라
      const collarGeo = new THREE.CylinderGeometry(0.225, 0.23, 0.25, 48)
      const collarMat = new THREE.MeshStandardMaterial({
        color: 0xd9d7d0,
        metalness: 0.86,
        roughness: 0.26,
      })
      disposableGeometries.push(collarGeo)
      disposableMaterials.push(collarMat)

      const collarMesh = new THREE.Mesh(collarGeo, collarMat)
      collarMesh.position.y = 1.62
      collarMesh.castShadow = true
      bottleGroup.add(collarMesh)

      // 칼라 하단 골드 링 포인트
      const ringGeo = new THREE.TorusGeometry(0.226, 0.014, 16, 48)
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xc8a97e,
        metalness: 0.9,
        roughness: 0.22,
      })
      disposableGeometries.push(ringGeo)
      disposableMaterials.push(ringMat)

      const ringMesh = new THREE.Mesh(ringGeo, ringMat)
      ringMesh.rotation.x = Math.PI / 2
      ringMesh.position.y = 1.505
      bottleGroup.add(ringMesh)

      // 2-6. 무광 실리콘 드로퍼 벌브 (LatheGeometry)
      const bulbProfile = [
        new THREE.Vector2(0.14, 0.0),
        new THREE.Vector2(0.145, 0.04),
        new THREE.Vector2(0.125, 0.16),
        new THREE.Vector2(0.115, 0.34),
        new THREE.Vector2(0.085, 0.43),
        new THREE.Vector2(0.04, 0.465),
        new THREE.Vector2(0.0, 0.475),
      ]
      const bulbGeo = new THREE.LatheGeometry(bulbProfile, 48)
      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0x1a1c1b,
        roughness: 0.68,
        metalness: 0.05,
      })
      disposableGeometries.push(bulbGeo)
      disposableMaterials.push(bulbMat)

      const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat)
      bulbMesh.position.y = 1.73
      bulbMesh.castShadow = true
      bottleGroup.add(bulbMesh)

      // ── 소프트 컨택트 섀도우 (바닥 접지감 극대화) ──
      const contactTex = createContactShadowTexture()
      disposableTextures.push(contactTex)
      const contactMat = new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
      })
      disposableMaterials.push(contactMat)

      const boxShadowGeo = new THREE.PlaneGeometry(2.35, 1.65)
      disposableGeometries.push(boxShadowGeo)
      const boxShadow = new THREE.Mesh(boxShadowGeo, contactMat)
      boxShadow.rotation.x = -Math.PI / 2
      boxShadow.rotation.z = -0.14
      boxShadow.position.set(-0.56, 0.004, 0)
      showcaseGroup.add(boxShadow)

      const bottleShadowGeo = new THREE.PlaneGeometry(1.35, 1.35)
      disposableGeometries.push(bottleShadowGeo)
      const bottleShadow = new THREE.Mesh(bottleShadowGeo, contactMat)
      bottleShadow.rotation.x = -Math.PI / 2
      bottleShadow.position.set(0.86, 0.005, 0.18)
      showcaseGroup.add(bottleShadow)

      setIsReady(true)
    }

    // 5. OrbitControls (360° 부드러운 회전 & 확대)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(defaultTarget.current)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.minDistance = 2.6
    controls.maxDistance = 8.5
    controls.minPolarAngle = 0.25
    controls.maxPolarAngle = Math.PI / 2 - 0.03
    controls.autoRotate = true
    controls.autoRotateSpeed = 0.9
    controls.update()
    controlsRef.current = controls

    const onControlStart = () => {
      setHasInteracted(true)
      setAutoRotate(false)
      if (resetAnimRef.current) {
        cancelAnimationFrame(resetAnimRef.current)
        resetAnimRef.current = null
      }
    }
    controls.addEventListener("start", onControlStart)

    // 6. ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nextW = entry.contentRect.width
        const nextH = entry.contentRect.height
        if (nextW > 0 && nextH > 0) {
          camera.aspect = nextW / nextH
          camera.updateProjectionMatrix()
          renderer.setSize(nextW, nextH)
        }
      }
    })
    resizeObserver.observe(container)

    // 7. Render Loop
    const tick = () => {
      if (disposed) return
      rafId = requestAnimationFrame(tick)
      controls.update()
      renderer.render(scene, camera)
    }
    tick()

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      if (resetAnimRef.current) cancelAnimationFrame(resetAnimRef.current)
      resizeObserver.disconnect()
      controls.removeEventListener("start", onControlStart)
      controls.dispose()
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost)
      disposableGeometries.forEach((g) => g.dispose())
      disposableMaterials.forEach((m) => m.dispose())
      disposableTextures.forEach((t) => t.dispose())
      envRT.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [item, useCssFallback])

  if (useCssFallback) {
    return <BrandingCss3DStage item={item} />
  }

  const [bgStart, bgEnd] = item.model3d?.studioBg || ["#f3f1eb", "#dcd8cc"]

  return (
    <div
      className="relative w-full h-full select-none overflow-hidden cursor-grab active:cursor-grabbing"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${bgStart} 0%, ${bgEnd} 100%)`,
      }}
    >
      {/* Three.js WebGL 캔버스 마운트 */}
      <div
        ref={mountRef}
        className={`w-full h-full transition-opacity duration-500 ${
          isReady ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* 초기 로딩 중 부드러운 표시 */}
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-xs font-medium text-neutral-500 tracking-wide">
            3D 스튜디오 불러오는 중...
          </div>
        </div>
      )}

      {/* 좌하단 미니멀 조작 가이드 (드래그 시작 시 자연스럽게 사라짐) */}
      <div
        className={`absolute bottom-4 left-4 z-10 pointer-events-none transition-opacity duration-500 ${
          hasInteracted ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-black/[0.06] px-3 py-1.5 text-[11px] font-medium text-neutral-600 dark:text-zinc-300 shadow-2xs">
          <Move3d className="w-3.5 h-3.5 text-neutral-800 dark:text-zinc-100" />
          <span>드래그하여 360° 회전 · 스크롤 확대</span>
        </div>
      </div>

      {/* 우하단 미니멀 3D 컨트롤 (자동 회전 / 초기 각도) */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-full bg-white/85 dark:bg-zinc-900/85 hover:bg-white dark:hover:bg-zinc-800 backdrop-blur-md border border-black/[0.08] dark:border-zinc-700 px-3 py-1.5 text-[11px] font-medium text-neutral-700 dark:text-zinc-200 shadow-2xs transition-colors cursor-pointer"
          title={autoRotate ? "자동 회전 일시정지" : "자동 회전 재생"}
        >
          {autoRotate ? (
            <>
              <Pause className="w-3 h-3" />
              <span className="hidden sm:inline">회전 정지</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3" />
              <span className="hidden sm:inline">자동 회전</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleResetView}
          className="inline-flex items-center gap-1 rounded-full bg-white/85 dark:bg-zinc-900/85 hover:bg-white dark:hover:bg-zinc-800 backdrop-blur-md border border-black/[0.08] dark:border-zinc-700 px-2.5 py-1.5 text-[11px] font-medium text-neutral-700 dark:text-zinc-200 shadow-2xs transition-colors cursor-pointer"
          title="초기 각도로 되돌리기"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">각도 리셋</span>
        </button>
      </div>
    </div>
  )
}
