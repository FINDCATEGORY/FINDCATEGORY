"use client"

import { useEffect, useState } from "react"
import {
  HelpCircle,
  ListChecks,
  CreditCard,
  Building2,
  Monitor,
  Search,
  X,
  Sun,
  Moon,
  Laptop,
  Volume2,
  Volume1,
  VolumeX,
  Check,
  ArrowRight,
  ShieldCheck,
  ExternalLink,
} from "lucide-react"
import {
  useSystemControls,
  playVolumePreviewTone,
  type AppearanceMode,
} from "@/lib/system-controls"
import {
  BRANDING_PRICING_OPTIONS,
  PRICING_TIERS,
  SERVICE_PILLARS,
  STUDIO_CONFIG,
  STUDIO_INFO,
} from "@/data/studio"
import { StudioFaqView } from "@/components/studio/studio-faq-view"
import { StudioProcessView } from "@/components/studio/studio-process-view"
import type { InquiryPrefillDraft } from "@/components/studio/types"

export interface SettingsProps {
  initialCategory?: string
  navigationRequestId?: number
  onClose?: () => void
  onStartInquiry?: (draft?: InquiryPrefillDraft) => void
}

type SettingsTabId = "faq" | "process" | "pricing" | "studio" | "display"

const SETTINGS_TABS: Array<{
  id: SettingsTabId
  label: string
  description: string
  icon: typeof HelpCircle
  iconColor: string
}> = [
  {
    id: "faq",
    label: "자주 묻는 질문",
    description: "제작 진행 · 브랜딩 · 비용 · 유지보수",
    icon: HelpCircle,
    iconColor: "text-blue-500",
  },
  {
    id: "process",
    label: "제작 프로세스",
    description: "기획부터 런칭·30일 안정화 5단계",
    icon: ListChecks,
    iconColor: "text-emerald-500",
  },
  {
    id: "pricing",
    label: "요금 안내",
    description: "패키지 · 브랜딩 옵션 · 결제 기준",
    icon: CreditCard,
    iconColor: "text-amber-500",
  },
  {
    id: "studio",
    label: "스튜디오 정보",
    description: "사업자 정보 · 연락처 · 웹사이트",
    icon: Building2,
    iconColor: "text-sky-500",
  },
  {
    id: "display",
    label: "화면 · 사운드",
    description: "다크 모드 · 밝기 · 볼륨 설정",
    icon: Monitor,
    iconColor: "text-violet-500",
  },
]

const PRICING_POLICIES = [
  {
    title: "결제 조건 (선금 50% · 잔금 50%)",
    description:
      "착수 시 선금 50%, 최종 검수 및 런칭·납품 완료 시 잔금 50%로 분할 결제합니다. 법인·개인사업자 전자세금계산서 발행(VAT 별도) 및 정식 계약 체결이 가능합니다.",
  },
  {
    title: "소유권 귀속 및 원본 납품",
    description:
      "잔금 정산 완료 시 웹사이트 소스코드와 디자인·영상·아트드로잉 최종 산출물의 소유권은 고객사에 귀속되며, 도메인·호스팅도 고객사 계정으로 연결해 드립니다.",
  },
  {
    title: "런칭 후 30일 무상 안정화",
    description:
      "모든 프로젝트는 런칭 후 30일간 무상 버그 수정 및 초기 운영 안정화를 기본 제공합니다.",
  },
] as const

function resolveTab(initialCategory?: string): SettingsTabId {
  const key = (initialCategory || "").trim().toLowerCase()
  if (key === "process" || key === "프로세스" || key === "제작 프로세스") {
    return "process"
  }
  if (key === "pricing" || key === "요금" || key === "요금 안내" || key === "견적") {
    return "pricing"
  }
  if (key === "studio" || key === "스튜디오" || key === "스튜디오 정보" || key === "정보") {
    return "studio"
  }
  if (key === "display" || key === "화면" || key === "화면 · 사운드" || key === "디스플레이") {
    return "display"
  }
  return "faq"
}

export function Settings({
  initialCategory,
  navigationRequestId,
  onStartInquiry,
}: SettingsProps = {}) {
  const [activeTab, setActiveTab] = useState<SettingsTabId>(() => resolveTab(initialCategory))
  const [faqSearchQuery, setFaqSearchQuery] = useState("")
  const { controls, setSystemControls } = useSystemControls()

  useEffect(() => {
    if (initialCategory) {
      setActiveTab(resolveTab(initialCategory))
    }
  }, [initialCategory, navigationRequestId])

  const VolumeIcon =
    controls.isMuted || controls.volume === 0
      ? VolumeX
      : controls.volume < 50
        ? Volume1
        : Volume2

  const appearanceOptions: Array<{
    mode: AppearanceMode
    label: string
    icon: typeof Sun
  }> = [
    { mode: "light", label: "라이트", icon: Sun },
    { mode: "dark", label: "다크", icon: Moon },
    { mode: "auto", label: "자동", icon: Laptop },
  ]

  const studioInfoRows = [
    { label: "상호명", value: STUDIO_INFO.companyName },
    { label: "대표자", value: STUDIO_INFO.ceoName },
    { label: "사업자등록번호", value: STUDIO_INFO.businessRegistrationNumber, mono: true },
    { label: "연락처", value: STUDIO_INFO.phone, href: `tel:${STUDIO_INFO.phone}`, mono: true },
    {
      label: "웹사이트",
      value: STUDIO_INFO.website,
      href: STUDIO_INFO.websiteUrl,
      external: true,
      mono: true,
    },
    {
      label: "이메일",
      value: STUDIO_INFO.email,
      href: `mailto:${STUDIO_INFO.email}`,
      mono: true,
    },
    { label: "운영 시간", value: STUDIO_INFO.businessHours },
    { label: "회신 안내", value: STUDIO_INFO.responseSla },
  ]

  return (
    <div className="w-full h-full flex flex-col landscape:flex-row md:flex-row bg-slate-50 dark:bg-zinc-950 font-sans select-none overflow-hidden text-slate-800 dark:text-zinc-100">
      {/* ─── Left Sidebar (PC & 모바일 가로) ─── */}
      <aside className="hidden landscape:flex md:flex w-56 bg-slate-100/90 dark:bg-zinc-900/90 backdrop-blur-md border-r border-slate-200 dark:border-zinc-800 flex-col justify-between p-3 shrink-0">
        <div className="space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-2.5 pt-1">
            Settings
          </div>

          <nav className="flex flex-col space-y-1" aria-label="설정 메뉴">
            {SETTINGS_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer w-full ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs font-semibold"
                      : "text-slate-700 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : tab.iconColor}`}
                  />
                  <div className="min-w-0">
                    <div className="text-[13px] truncate">{tab.label}</div>
                    <div
                      className={`text-[10px] truncate ${
                        isActive ? "text-blue-100" : "text-slate-400 dark:text-zinc-500"
                      }`}
                    >
                      {tab.description}
                    </div>
                  </div>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 dark:border-zinc-800 pt-2.5 px-2 text-[11px] text-slate-400 dark:text-zinc-500">
          Findcategory Studio
        </div>
      </aside>

      {/* ─── Mobile Top Tabs ─── */}
      <div className="flex landscape:hidden md:hidden items-center gap-1.5 px-3 py-2 border-b border-slate-200 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-900/90 shrink-0">
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : tab.iconColor}`} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* ─── Right Main Content ─── */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden bg-white dark:bg-zinc-900">
        {/* Top Toolbar */}
        <div className="h-11 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-4 bg-slate-50/70 dark:bg-zinc-900/60 shrink-0 gap-2">
          <span className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
            {SETTINGS_TABS.find((t) => t.id === activeTab)?.label}
          </span>

          {activeTab === "faq" && (
            <div className="flex items-center gap-1.5 bg-slate-200/60 dark:bg-zinc-800 rounded-lg px-2.5 py-1 text-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="질문 검색..."
                value={faqSearchQuery}
                onChange={(e) => setFaqSearchQuery(e.target.value)}
                className="bg-transparent outline-none w-28 sm:w-44 text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 text-xs"
              />
              {faqSearchQuery && (
                <button
                  type="button"
                  onClick={() => setFaqSearchQuery("")}
                  className="cursor-pointer"
                >
                  <X className="w-3 h-3 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable View */}
        <div className="flex-1 overflow-y-auto select-text">
          {activeTab === "faq" && (
            <StudioFaqView
              searchQuery={faqSearchQuery}
              onNavigateSection={(section) => {
                if (section === "process") setActiveTab("process")
                if (section === "pricing") setActiveTab("pricing")
              }}
              onStartInquiry={(draft) => onStartInquiry?.(draft)}
            />
          )}

          {activeTab === "process" && (
            <StudioProcessView
              onNavigateSection={(section) => {
                if (section === "pricing") setActiveTab("pricing")
              }}
              onStartInquiry={(draft) => onStartInquiry?.(draft)}
            />
          )}

          {activeTab === "pricing" && (
            <div className="p-5 md:p-7 space-y-6 max-w-4xl">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">요금 안내</h2>
                <p className="text-xs md:text-sm text-slate-500 dark:text-zinc-400">
                  AI 홈페이지 제작 기준 패키지와 브랜딩(디자인·영상·아트드로잉) 추가 옵션 안내입니다. (VAT 별도 기준)
                </p>
              </div>

              {/* 3-Tier Package Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PRICING_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-5 transition-all ${
                      tier.popular
                        ? "border-blue-500/70 bg-blue-50/40 dark:bg-blue-950/20 shadow-sm"
                        : "border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                          {tier.name}
                        </h3>
                        {tier.badge && (
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              tier.popular
                                ? "bg-blue-600 text-white"
                                : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                            }`}
                          >
                            {tier.badge}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="text-2xl font-bold font-mono text-slate-900 dark:text-zinc-50">
                          {tier.priceLabel}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                          예상 기간 {tier.duration} · {tier.target}
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                        {tier.description}
                      </p>

                      <ul className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-zinc-800">
                        {tier.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-xs text-slate-700 dark:text-zinc-200"
                          >
                            <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onStartInquiry?.({
                          projectType: tier.defaultProjectType,
                          budgetRange: tier.defaultBudgetRange,
                          selectedPlan: `${tier.name} (${tier.priceLabel})`,
                        })
                      }
                      className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        tier.popular
                          ? "bg-blue-600 hover:bg-blue-700 text-white"
                          : "bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900"
                      }`}
                    >
                      <span>이 플랜으로 문의하기</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Branding Options */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/60 p-4 md:p-5 space-y-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                    브랜딩 옵션 (단독 · 패키지 결합 가능)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    디자인 · 영상 · 아트드로잉 옵션을 AI 홈페이지와 함께 또는 단독으로 선택하실 수 있습니다.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {BRANDING_PRICING_OPTIONS.map((option) => (
                    <div
                      key={option.id}
                      className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                            {option.title}
                          </h4>
                          <span className="text-xs font-bold font-mono text-blue-600 dark:text-blue-400 shrink-0">
                            {option.priceLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">
                          {option.subtitle}
                        </p>
                        <div className="text-[10px] font-mono text-slate-400 dark:text-zinc-500">
                          예상 기간 {option.duration}
                        </div>
                        <ul className="space-y-1 pt-2 border-t border-slate-100 dark:border-zinc-800">
                          {option.deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-zinc-300"
                            >
                              <Check className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onStartInquiry?.({
                            projectType: option.projectType,
                            selectedPlan: `${option.title} (${option.priceLabel})`,
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 hover:bg-slate-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 px-3 py-1.5 text-[11px] font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
                      >
                        <span>옵션 문의하기</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment, Ownership, Stabilization Policy */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 md:p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
                  <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>결제 · 소유권 · 안정화 기본 안내</span>
                </div>

                <div className="divide-y divide-slate-200/70 dark:divide-zinc-800">
                  {PRICING_POLICIES.map((policy) => (
                    <div key={policy.title} className="py-3 first:pt-1 last:pb-0 space-y-1">
                      <div className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
                        {policy.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {policy.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "studio" && (
            <div className="p-5 md:p-7 space-y-5 max-w-2xl">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  스튜디오 정보
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {STUDIO_CONFIG.tagline}
                </p>
              </div>

              {/* Business Info List */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/60 px-4 py-1">
                <dl className="divide-y divide-slate-200/70 dark:divide-zinc-800">
                  {studioInfoRows.map((row) => (
                    <div
                      key={row.label}
                      className="py-3 flex items-center justify-between gap-4 text-xs"
                    >
                      <dt className="text-slate-500 dark:text-zinc-400 font-medium shrink-0">
                        {row.label}
                      </dt>
                      <dd
                        className={`text-slate-900 dark:text-zinc-100 font-semibold text-right truncate ${
                          row.mono ? "font-mono" : ""
                        }`}
                      >
                        {row.href ? (
                          <a
                            href={row.href}
                            target={row.external ? "_blank" : undefined}
                            rel={row.external ? "noopener noreferrer" : undefined}
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            <span>{row.value}</span>
                            {row.external && <ExternalLink className="w-3 h-3 shrink-0" />}
                          </a>
                        ) : (
                          row.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* 2-Axis Service Summary */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/60 p-4 space-y-3">
                <div className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
                  핵심 제작 분야 (2대 축)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SERVICE_PILLARS.map((pillar) => (
                    <div
                      key={pillar.id}
                      className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-1"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
                        <span className={`w-2 h-2 rounded-full ${pillar.dotColor}`} />
                        <span>{pillar.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {pillar.caption}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/50 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600 dark:text-zinc-300">
                  프로젝트 범위와 일정에 맞춘 맞춤 견적이 필요하신가요?
                </div>
                <button
                  type="button"
                  onClick={() => onStartInquiry?.()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer shrink-0"
                >
                  <span>1:1 제작 문의하기</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {activeTab === "display" && (
            <div className="p-5 md:p-7 space-y-5 max-w-2xl">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  화면 · 사운드
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  데스크톱 테마, 화면 밝기 및 효과음 볼륨을 조절할 수 있습니다.
                </p>
              </div>

              {/* Appearance */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/60 p-4 space-y-3">
                <div className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
                  화면 모드
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {appearanceOptions.map((opt) => {
                    const Icon = opt.icon
                    const active = controls.appearanceMode === opt.mode
                    return (
                      <button
                        key={opt.mode}
                        type="button"
                        onClick={() =>
                          setSystemControls((prev) => ({ ...prev, appearanceMode: opt.mode }))
                        }
                        className={`rounded-xl border py-3 flex flex-col items-center gap-1.5 text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold"
                            : "border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:border-blue-400"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Brightness */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/60 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-zinc-100 inline-flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-500" />
                    화면 밝기
                  </span>
                  <span className="font-mono text-slate-500 dark:text-zinc-400">
                    {controls.brightness}%
                  </span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={controls.brightness}
                  onChange={(e) =>
                    setSystemControls((prev) => ({
                      ...prev,
                      brightness: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              {/* Volume */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/60 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const updated = setSystemControls((prev) => ({
                        ...prev,
                        isMuted: !prev.isMuted,
                        volume: prev.isMuted && prev.volume === 0 ? 50 : prev.volume,
                      }))
                      if (!updated.isMuted) {
                        playVolumePreviewTone(updated.volume, false)
                      }
                    }}
                    className="font-semibold text-slate-800 dark:text-zinc-100 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <VolumeIcon className="w-4 h-4 text-blue-500" />
                    <span>시스템 볼륨</span>
                  </button>
                  <span className="font-mono text-slate-500 dark:text-zinc-400">
                    {controls.isMuted || controls.volume === 0 ? "음소거" : `${controls.volume}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={controls.isMuted ? 0 : controls.volume}
                  onChange={(e) => {
                    const nextVal = Number(e.target.value)
                    setSystemControls((prev) => ({
                      ...prev,
                      volume: nextVal,
                      isMuted: nextVal === 0,
                    }))
                  }}
                  onMouseUp={() => playVolumePreviewTone(controls.volume, controls.isMuted)}
                  onTouchEnd={() => playVolumePreviewTone(controls.volume, controls.isMuted)}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
