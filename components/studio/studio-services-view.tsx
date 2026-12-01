"use client"

import { ArrowRight, Check, FolderKanban, ShieldCheck, Smartphone, Gauge, SearchCheck } from "lucide-react"
import { STUDIO_SERVICES } from "@/data/studio"
import type { StudioViewCommonProps } from "./types"

const INCLUDED_STANDARDS = [
  { icon: Smartphone, label: "완전 반응형 UI", desc: "PC · 태블릿 · 모바일 대응" },
  { icon: SearchCheck, label: "기술적 SEO 기본", desc: "메타 · OG · 사이트맵" },
  { icon: Gauge, label: "고속 로딩 최적화", desc: "Core Web Vitals 튜닝" },
  { icon: ShieldCheck, label: "30일 무상 안정화", desc: "런칭 후 초기 버그 대응" },
]

export function StudioServicesView({ onNavigateSection, onStartInquiry }: StudioViewCommonProps) {
  return (
    <div className="p-5 md:p-7 space-y-5 max-w-4xl">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">서비스 안내</h2>
        <p className="text-xs md:text-sm text-slate-500 dark:text-zinc-400">
          브랜드 목적과 비즈니스 단계에 맞춰 설계부터 개발·SEO까지 맞춤형으로 제작합니다.
        </p>
      </div>

      {/* Included Standards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {INCLUDED_STANDARDS.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-3 flex items-start gap-2.5"
            >
              <div className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-400">
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800 dark:text-zinc-100 truncate">
                  {item.label}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                  {item.desc}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 4 Service Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {STUDIO_SERVICES.map((service) => (
          <div
            key={service.id}
            className={`rounded-2xl border bg-gradient-to-br ${service.accentClass} p-5 flex flex-col justify-between gap-4 hover:shadow-sm transition-shadow`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  {service.subtitle}
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/80 dark:bg-zinc-900/70 text-slate-700 dark:text-zinc-300 border border-slate-200/70 dark:border-zinc-700">
                  {service.duration}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                {service.title}
              </h3>

              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                {service.description}
              </p>

              <div className="text-[11px] text-slate-500 dark:text-zinc-400 bg-white/60 dark:bg-zinc-900/50 rounded-lg px-3 py-2">
                <strong className="text-slate-700 dark:text-zinc-200">추천 대상:</strong>{" "}
                {service.recommendedFor}
              </div>

              <ul className="space-y-1.5 pt-1">
                {service.includedFeatures.map((feat) => (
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

            <div className="pt-2 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  onStartInquiry({
                    projectType: service.projectType,
                    referenceNote: `희망 서비스: ${service.title}`,
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <span>이 서비스로 문의하기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onNavigateSection("portfolio", {
                    category: service.projectType,
                    projectId: null,
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                <FolderKanban className="w-3.5 h-3.5" />
                <span>관련 사례</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
