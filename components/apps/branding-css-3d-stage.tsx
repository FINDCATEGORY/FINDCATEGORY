"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Pause, Play, RotateCcw, Move3d } from "lucide-react"
import type { BrandingPortfolioItem } from "@/data/branding-portfolio"

interface BrandingCss3DStageProps {
  item: BrandingPortfolioItem
}

const DEFAULT_ROT_X = -14
const DEFAULT_ROT_Y = -24
const DEFAULT_ZOOM = 1

/**
 * WebGL이 비활성화된 환경에서도 동일하게 360° 드래그 회전 · 줌 · 자동 회전을 제공하는
 * 순수 CSS 3D (preserve-3d) 스튜디오 패키지 뷰어
 */
export function BrandingCss3DStage({ item }: BrandingCss3DStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const rigRef = useRef<HTMLDivElement | null>(null)

  const stateRef = useRef({
    targetX: DEFAULT_ROT_X,
    targetY: DEFAULT_ROT_Y,
    currentX: DEFAULT_ROT_X,
    currentY: DEFAULT_ROT_Y,
    targetZoom: DEFAULT_ZOOM,
    currentZoom: DEFAULT_ZOOM,
    dragging: false,
    lastX: 0,
    lastY: 0,
    autoRotate: true,
  })

  const [autoRotate, setAutoRotate] = useState(true)
  const [hasInteracted, setHasInteracted] = useState(false)

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate
  }, [autoRotate])

  const handleReset = useCallback(() => {
    stateRef.current.targetX = DEFAULT_ROT_X
    stateRef.current.targetY = DEFAULT_ROT_Y
    stateRef.current.targetZoom = DEFAULT_ZOOM
  }, [])

  // 부드러운 60fps 감쇠(Damping) 애니메이션 루프
  useEffect(() => {
    let rafId = 0
    const tick = () => {
      const s = stateRef.current
      if (s.autoRotate && !s.dragging) {
        s.targetY += 0.24
      }
      s.currentX += (s.targetX - s.currentX) * 0.12
      s.currentY += (s.targetY - s.currentY) * 0.12
      s.currentZoom += (s.targetZoom - s.currentZoom) * 0.14

      if (rigRef.current) {
        rigRef.current.style.transform = `scale(${s.currentZoom.toFixed(4)}) rotateX(${s.currentX.toFixed(2)}deg) rotateY(${s.currentY.toFixed(2)}deg)`
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  // 마우스 휠 확대/축소 (페이지 스크롤과 충돌 방지를 위해 passive: false)
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = -e.deltaY * 0.0012
      stateRef.current.targetZoom = Math.min(
        1.55,
        Math.max(0.72, stateRef.current.targetZoom + delta),
      )
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // 우하단 컨트롤 버튼 클릭은 무시
    if ((e.target as HTMLElement).closest("button")) return
    e.currentTarget.setPointerCapture(e.pointerId)
    stateRef.current.dragging = true
    stateRef.current.lastX = e.clientX
    stateRef.current.lastY = e.clientY
    setHasInteracted(true)
    setAutoRotate(false)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.dragging) return
    const dx = e.clientX - stateRef.current.lastX
    const dy = e.clientY - stateRef.current.lastY
    stateRef.current.lastX = e.clientX
    stateRef.current.lastY = e.clientY

    stateRef.current.targetY += dx * 0.52
    stateRef.current.targetX = Math.max(
      -52,
      Math.min(18, stateRef.current.targetX - dy * 0.38),
    )
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.dragging) return
    stateRef.current.dragging = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const [c1, c2, c3, c4] = [
    item.palette[0] || "#1A211C",
    item.palette[1] || "#5B6E5F",
    item.palette[2] || "#EAE4D8",
    item.palette[3] || "#C8A97E",
  ]
  const [bgStart, bgEnd] = item.model3d?.studioBg || ["#f3f1eb", "#dcd8cc"]
  const customTex = item.model3d?.textures

  // 단상자 치수 (px)
  const boxW = 154
  const boxH = 244
  const boxD = 76

  // 3D 원통 보틀(16각 프리즘으로 매끄러운 360° 원통 구현)
  const bottleSides = 16
  const bottleRadius = 42
  const bottleHeight = 140
  const bottleFaceW = 2 * bottleRadius * Math.tan(Math.PI / bottleSides) + 1.2

  const collarSides = 12
  const collarRadius = 21
  const collarHeight = 24
  const collarFaceW = 2 * collarRadius * Math.tan(Math.PI / collarSides) + 1.2

  const bulbSides = 12
  const bulbRadius = 13
  const bulbHeight = 36
  const bulbFaceW = 2 * bulbRadius * Math.tan(Math.PI / bulbSides) + 1.2

  const barcodeWidths = [3, 1.5, 4, 2, 1.5, 3.5, 1.5, 3, 4.5, 1.5, 2, 3.5, 1.5, 3, 1.5, 4, 2]

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative w-full h-full select-none overflow-hidden cursor-grab active:cursor-grabbing flex items-center justify-center touch-none"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${bgStart} 0%, ${bgEnd} 100%)`,
        perspective: "1100px",
      }}
    >
      {/* 3D 씬 루트 리그 */}
      <div
        ref={rigRef}
        className="relative w-[340px] h-[270px] flex items-center justify-center will-change-transform"
        style={{
          transformStyle: "preserve-3d",
          transform: `scale(${DEFAULT_ZOOM}) rotateX(${DEFAULT_ROT_X}deg) rotateY(${DEFAULT_ROT_Y}deg)`,
        }}
      >
        {/* ─── 바닥 소프트 컨택트 그림자 ─── */}
        <div
          className="absolute pointer-events-none rounded-full"
          style={{
            width: "215px",
            height: "145px",
            transform: `translate3d(-66px, ${boxH / 2 + 2}px, 0px) rotateX(90deg) rotateZ(-8deg)`,
            background:
              "radial-gradient(ellipse at center, rgba(18,22,19,0.3) 0%, rgba(18,22,19,0.11) 52%, rgba(18,22,19,0) 76%)",
          }}
        />
        <div
          className="absolute pointer-events-none rounded-full"
          style={{
            width: "126px",
            height: "126px",
            transform: `translate3d(96px, ${boxH / 2 + 2}px, 16px) rotateX(90deg)`,
            background:
              "radial-gradient(ellipse at center, rgba(18,22,19,0.28) 0%, rgba(18,22,19,0.1) 50%, rgba(18,22,19,0) 75%)",
          }}
        />

        {/* ═══════════════════════════════════════════════════════
            OBJECT 1: SOLIS 6면 3D 단상자 (Folding Carton)
        ═══════════════════════════════════════════════════════ */}
        <div
          className="absolute"
          style={{
            width: `${boxW}px`,
            height: `${boxH}px`,
            transformStyle: "preserve-3d",
            transform: "translate3d(-64px, 0px, 0px) rotateY(8deg)",
          }}
        >
          {/* 정면 (+Z) */}
          <div
            className="absolute inset-0 overflow-hidden flex flex-col justify-between p-4 border border-white/[0.06]"
            style={{
              transform: `translateZ(${boxD / 2}px)`,
              background: customTex?.front
                ? `url(${customTex.front}) center/cover no-repeat`
                : `linear-gradient(155deg, ${c1} 0%, #111613 100%)`,
              color: c3,
              backfaceVisibility: "hidden",
            }}
          >
            {!customTex?.front && (
              <>
                <div className="flex items-center justify-between">
                  <span
                    className="w-3.5 h-3.5 rounded-full shadow-xs"
                    style={{
                      background: `radial-gradient(circle at 35% 35%, #ecdaB5 0%, ${c4} 70%, #8f6f47 100%)`,
                    }}
                  />
                  <span className="text-[9px] font-mono opacity-60 tracking-wider">50 ML</span>
                </div>

                <div className="space-y-1.5 pb-1">
                  <div className="text-[19px] font-semibold tracking-[0.26em] leading-none">
                    {item.brand}
                  </div>
                  <div className="h-px w-full bg-current opacity-20" />
                  <div className="text-[7.5px] tracking-[0.22em] opacity-75">
                    BOTANICAL SERUM
                  </div>
                  <div
                    className="text-[6.5px] font-mono tracking-wider"
                    style={{ color: c4 }}
                  >
                    NO. 01 · COLD PRESSED
                  </div>
                  <div className="pt-2 text-[6px] font-mono opacity-40 tracking-wider">
                    1.69 FL. OZ. / SEOUL
                  </div>
                </div>
              </>
            )}
          </div>

          {/* 후면 (-Z): 성분표·사용법·바코드 */}
          <div
            className="absolute inset-0 overflow-hidden flex flex-col justify-between p-4 border border-white/[0.06]"
            style={{
              transform: `rotateY(180deg) translateZ(${boxD / 2}px)`,
              background: customTex?.back
                ? `url(${customTex.back}) center/cover no-repeat`
                : `linear-gradient(160deg, #161c18 0%, ${c1} 100%)`,
              color: c3,
              backfaceVisibility: "hidden",
            }}
          >
            {!customTex?.back && (
              <>
                <div className="space-y-2">
                  <div>
                    <div className="text-[10px] font-semibold tracking-[0.22em]">
                      {item.brand}
                    </div>
                    <div
                      className="text-[6px] font-mono tracking-wider mt-0.5"
                      style={{ color: c4 }}
                    >
                      BOTANICAL SERUM · NO. 01
                    </div>
                  </div>
                  <div className="h-px bg-current opacity-15" />

                  <div className="space-y-1">
                    <div
                      className="text-[6px] font-mono font-semibold"
                      style={{ color: c4 }}
                    >
                      FORMULATION
                    </div>
                    <p className="text-[6px] leading-relaxed opacity-65">
                      Lightweight daily concentrate with cold-pressed camellia seed,
                      centella asiatica, and plant squalane.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div
                      className="text-[6px] font-mono font-semibold"
                      style={{ color: c4 }}
                    >
                      DIRECTIONS
                    </div>
                    <p className="text-[6px] leading-relaxed opacity-65">
                      Apply 2–3 drops morning and evening onto cleansed skin.
                    </p>
                  </div>
                </div>

                {/* 하단 바코드 & 인증 표기 */}
                <div className="pt-2 border-t border-white/10 flex items-end justify-between gap-2">
                  <div>
                    <div className="flex items-stretch gap-[1.5px] h-5">
                      {barcodeWidths.map((bw, idx) => (
                        <span
                          key={idx}
                          className="bg-current opacity-80"
                          style={{ width: `${bw}px` }}
                        />
                      ))}
                    </div>
                    <div className="text-[5.5px] font-mono opacity-50 mt-0.5">
                      8 809264 100501
                    </div>
                  </div>
                  <div className="text-right text-[5.5px] font-mono opacity-50 leading-tight">
                    <div>50 ML e 1.69 OZ</div>
                    <div>VEGAN · FSC</div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* 우측면 (+X): 시그니처 세이지 패널 */}
          <div
            className="absolute top-0 flex items-center justify-center overflow-hidden border border-black/10"
            style={{
              width: `${boxD}px`,
              height: `${boxH}px`,
              left: `${(boxW - boxD) / 2}px`,
              transform: `rotateY(90deg) translateZ(${boxW / 2}px)`,
              background: customTex?.side
                ? `url(${customTex.side}) center/cover no-repeat`
                : `linear-gradient(180deg, ${c2} 0%, #4b5d4f 100%)`,
              backfaceVisibility: "hidden",
            }}
          >
            {!customTex?.side && (
              <span
                className="text-[7px] font-mono tracking-[0.22em] whitespace-nowrap -rotate-90"
                style={{ color: "rgba(234,228,216,0.82)" }}
              >
                SOLIS · BOTANICAL REPAIR COMPLEX
              </span>
            )}
          </div>

          {/* 좌측면 (-X): 딥 차콜 패널 */}
          <div
            className="absolute top-0 flex items-center justify-center overflow-hidden border border-white/[0.05]"
            style={{
              width: `${boxD}px`,
              height: `${boxH}px`,
              left: `${(boxW - boxD) / 2}px`,
              transform: `rotateY(-90deg) translateZ(${boxW / 2}px)`,
              background: "linear-gradient(180deg, #161c18 0%, #101411 100%)",
              backfaceVisibility: "hidden",
            }}
          >
            <span
              className="text-[7px] font-mono tracking-[0.22em] whitespace-nowrap rotate-90"
              style={{ color: "rgba(234,228,216,0.48)" }}
            >
              COLD PRESSED · VEGAN · 50 ML
            </span>
          </div>

          {/* 상단 플랩 (+Y) */}
          <div
            className="absolute left-0 flex items-center justify-center overflow-hidden border border-white/[0.08]"
            style={{
              width: `${boxW}px`,
              height: `${boxD}px`,
              top: `${(boxH - boxD) / 2}px`,
              transform: `rotateX(90deg) translateZ(${boxH / 2}px)`,
              background: customTex?.top
                ? `url(${customTex.top}) center/cover no-repeat`
                : "#212a24",
              backfaceVisibility: "hidden",
            }}
          >
            {!customTex?.top && (
              <div className="w-[88%] h-[78%] border border-white/10 rounded-[2px] flex items-center justify-center">
                <div
                  className="w-7 h-7 rounded-full border flex items-center justify-center text-[10px] font-semibold"
                  style={{ borderColor: c4, color: c4 }}
                >
                  {item.brand[0] || "S"}
                </div>
              </div>
            )}
          </div>

          {/* 하단 바닥면 (-Y) */}
          <div
            className="absolute left-0 flex items-center justify-center"
            style={{
              width: `${boxW}px`,
              height: `${boxD}px`,
              top: `${(boxH - boxD) / 2}px`,
              transform: `rotateX(-90deg) translateZ(${boxH / 2}px)`,
              backgroundColor: "#111613",
              backfaceVisibility: "hidden",
            }}
          >
            <span className="text-[6.5px] font-mono text-white/35 tracking-widest">
              LOT 26A · KOREA
            </span>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            OBJECT 2: SOLIS 3D 반투명 유리 세럼 드로퍼 보틀
        ═══════════════════════════════════════════════════════ */}
        <div
          className="absolute"
          style={{
            width: "0px",
            height: "0px",
            transformStyle: "preserve-3d",
            transform: `translate3d(96px, ${boxH / 2 - bottleHeight / 2}px, 16px) rotateY(-12deg)`,
          }}
        >
          {/* 1) 반투명 프로스트 유리 바디 (16각 원통) */}
          {Array.from({ length: bottleSides }).map((_, i) => {
            const angle = (360 / bottleSides) * i
            // 스튜디오 라이트 그라데이션 시뮬레이션
            const shade = Math.cos(((angle - 35) * Math.PI) / 180)
            const lightness = Math.round(230 + shade * 16)
            return (
              <div
                key={`glass-${i}`}
                className="absolute"
                style={{
                  width: `${bottleFaceW}px`,
                  height: `${bottleHeight}px`,
                  left: `${-bottleFaceW / 2}px`,
                  top: `${-bottleHeight / 2}px`,
                  transform: `rotateY(${angle}deg) translateZ(${bottleRadius}px)`,
                  background: `linear-gradient(180deg, rgba(${lightness},${lightness - 4},${lightness - 12},0.92) 0%, rgba(214,203,182,0.88) 45%, rgba(196,184,160,0.92) 100%)`,
                  backfaceVisibility: "hidden",
                }}
              />
            )
          })}

          {/* 유리 상단 숄더 원판 */}
          <div
            className="absolute rounded-full border border-white/40"
            style={{
              width: `${bottleRadius * 2}px`,
              height: `${bottleRadius * 2}px`,
              left: `${-bottleRadius}px`,
              top: `${-bottleRadius}px`,
              transform: `translateY(${-bottleHeight / 2}px) rotateX(90deg)`,
              background:
                "radial-gradient(circle at 38% 35%, #fbf9f4 0%, #dcd6c8 68%, #c6bfb0 100%)",
            }}
          />

          {/* 유리 하단 원판 */}
          <div
            className="absolute rounded-full"
            style={{
              width: `${bottleRadius * 2}px`,
              height: `${bottleRadius * 2}px`,
              left: `${-bottleRadius}px`,
              top: `${-bottleRadius}px`,
              transform: `translateY(${bottleHeight / 2}px) rotateX(-90deg)`,
              backgroundColor: "#b8b1a3",
            }}
          />

          {/* 2) 정면 랩어라운드 크림 종이 라벨 */}
          <div
            className="absolute overflow-hidden flex flex-col items-center justify-center text-center px-2 border border-black/10 shadow-2xs"
            style={{
              width: "56px",
              height: "84px",
              left: "-28px",
              top: "-42px",
              transform: `translateZ(${bottleRadius + 1.4}px)`,
              background: customTex?.label
                ? `url(${customTex.label}) center/cover no-repeat`
                : "#f7f4ed",
              backfaceVisibility: "hidden",
            }}
          >
            {!customTex?.label && (
              <>
                <span
                  className="text-[9px] font-bold tracking-[0.2em]"
                  style={{ color: c1 }}
                >
                  {item.brand}
                </span>
                <span
                  className="w-6 h-px my-1.5"
                  style={{ backgroundColor: c2 }}
                />
                <span className="text-[5px] tracking-[0.14em] text-neutral-600">
                  BOTANICAL
                </span>
                <span className="text-[5px] font-mono text-neutral-400 mt-1">
                  NO.01 · 50ML
                </span>
              </>
            )}
          </div>

          {/* 후면 보조 라벨 */}
          <div
            className="absolute flex flex-col items-center justify-center text-center px-1.5 border border-black/10"
            style={{
              width: "52px",
              height: "84px",
              left: "-26px",
              top: "-42px",
              transform: `rotateY(180deg) translateZ(${bottleRadius + 1.4}px)`,
              backgroundColor: "#f3efe6",
              backfaceVisibility: "hidden",
            }}
          >
            <span className="text-[5px] font-mono text-neutral-500 tracking-wider">
              VEGAN SERUM
            </span>
            <span className="w-5 h-px bg-neutral-300 my-1" />
            <span className="text-[4.5px] font-mono text-neutral-400">
              1.69 FL. OZ.
            </span>
          </div>

          {/* 3) 브러시드 알루미늄 넥 칼라 (12각 원통) */}
          <div
            className="absolute"
            style={{
              transformStyle: "preserve-3d",
              transform: `translateY(${-bottleHeight / 2 - collarHeight / 2}px)`,
            }}
          >
            {Array.from({ length: collarSides }).map((_, i) => {
              const angle = (360 / collarSides) * i
              const shade = Math.cos(((angle - 40) * Math.PI) / 180)
              const tone = Math.round(206 + shade * 30)
              return (
                <div
                  key={`collar-${i}`}
                  className="absolute"
                  style={{
                    width: `${collarFaceW}px`,
                    height: `${collarHeight}px`,
                    left: `${-collarFaceW / 2}px`,
                    top: `${-collarHeight / 2}px`,
                    transform: `rotateY(${angle}deg) translateZ(${collarRadius}px)`,
                    background: `linear-gradient(180deg, rgb(${tone + 10},${tone + 10},${tone + 8}) 0%, rgb(${tone - 14},${tone - 14},${tone - 16}) 85%, ${c4} 100%)`,
                    backfaceVisibility: "hidden",
                  }}
                />
              )
            })}

            {/* 칼라 상단 원판 */}
            <div
              className="absolute rounded-full"
              style={{
                width: `${collarRadius * 2}px`,
                height: `${collarRadius * 2}px`,
                left: `${-collarRadius}px`,
                top: `${-collarRadius}px`,
                transform: `translateY(${-collarHeight / 2}px) rotateX(90deg)`,
                background:
                  "radial-gradient(circle at 35% 35%, #f0efeb 0%, #c8c6bf 100%)",
              }}
            />
          </div>

          {/* 4) 무광 차콜 실리콘 드로퍼 벌브 (12각 원통 + 상단 캡) */}
          <div
            className="absolute"
            style={{
              transformStyle: "preserve-3d",
              transform: `translateY(${-bottleHeight / 2 - collarHeight - bulbHeight / 2 + 2}px)`,
            }}
          >
            {Array.from({ length: bulbSides }).map((_, i) => {
              const angle = (360 / bulbSides) * i
              const shade = Math.cos(((angle - 35) * Math.PI) / 180)
              const tone = Math.round(32 + shade * 14)
              return (
                <div
                  key={`bulb-${i}`}
                  className="absolute rounded-t-[4px]"
                  style={{
                    width: `${bulbFaceW}px`,
                    height: `${bulbHeight}px`,
                    left: `${-bulbFaceW / 2}px`,
                    top: `${-bulbHeight / 2}px`,
                    transform: `rotateY(${angle}deg) translateZ(${bulbRadius}px)`,
                    backgroundColor: `rgb(${tone},${tone + 2},${tone + 1})`,
                    backfaceVisibility: "hidden",
                  }}
                />
              )
            })}
            <div
              className="absolute rounded-full"
              style={{
                width: `${bulbRadius * 2}px`,
                height: `${bulbRadius * 2}px`,
                left: `${-bulbRadius}px`,
                top: `${-bulbRadius}px`,
                transform: `translateY(${-bulbHeight / 2}px) rotateX(90deg)`,
                backgroundColor: "#262928",
              }}
            />
          </div>
        </div>
      </div>

      {/* 좌하단 미니멀 조작 가이드 */}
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

      {/* 우하단 미니멀 3D 컨트롤 */}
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
          onClick={handleReset}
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
