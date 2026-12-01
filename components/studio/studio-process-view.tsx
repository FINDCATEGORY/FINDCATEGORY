"use client"

import { useState } from "react"
import { ArrowRight, CheckCircle2, Calculator } from "lucide-react"
import { STUDIO_PROCESS } from "@/data/studio"
import type { StudioViewCommonProps } from "./types"

export function StudioProcessView({ onNavigateSection, onStartInquiry }: StudioViewCommonProps) {
  const [focusedStep, setFocusedStep] = useState<string>(STUDIO_PROCESS[0].step)

  return (
    <div className="p-5 md:p-7 space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">제작 프로세스</h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-zinc-400">
            모든 단계별 산출물과 일정을 투명하게 공유하며 완성도를 높입니다.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateSection("pricing")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 px-3 py-2 text-xs font-medium transition-colors cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>예상 견적 보기</span>
          </button>
          <button
            type="button"
            onClick={() => onStartInquiry({ referenceNote: "프로젝트 일정 및 진행 방식 상담" })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
          >
            <span>일정 상담하기</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive 5-Step Progress Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {STUDIO_PROCESS.map((item) => {
          const active = focusedStep === item.step
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => setFocusedStep(item.step)}
              className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                active
                  ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                  : "border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 text-slate-700 dark:text-zinc-300 hover:border-blue-400"
              }`}
            >
              <div
                className={`text-[10px] font-mono font-bold ${
                  active ? "text-blue-100" : "text-blue-600 dark:text-blue-400"
                }`}
              >
                STEP {item.step}
              </div>
              <div className="text-xs font-semibold truncate mt-0.5">{item.title}</div>
              <div
                className={`text-[10px] font-mono mt-0.5 ${
                  active ? "text-blue-100/90" : "text-slate-400 dark:text-zinc-500"
                }`}
              >
                {item.duration}
              </div>
            </button>
          )
        })}
      </div>

      {/* Connected Timeline Cards */}
      <div className="relative space-y-3">
        {STUDIO_PROCESS.map((item) => {
          const isFocused = focusedStep === item.step
          return (
            <div
              key={item.step}
              onClick={() => setFocusedStep(item.step)}
              className={`rounded-xl border p-4 md:p-5 flex flex-col md:flex-row gap-4 transition-all cursor-pointer ${
                isFocused
                  ? "border-blue-500/70 bg-blue-50/30 dark:bg-blue-950/20 shadow-xs"
                  : "border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-slate-300 dark:hover:border-zinc-700"
              }`}
            >
              <div className="md:w-44 shrink-0 space-y-1">
                <div className="inline-flex items-center gap-2">
                  <span
                    className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                      isFocused
                        ? "bg-blue-600 text-white"
                        : "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    STEP {item.step}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 dark:text-zinc-500">
                    {item.duration}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 pt-1">
                  {item.title}
                </h3>
              </div>

              <div className="flex-1 space-y-2.5">
                <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {item.summary}
                </p>

                <ul className="space-y-1">
                  {item.activities.map((act) => (
                    <li
                      key={act}
                      className="flex items-start gap-2 text-xs text-slate-600 dark:text-zinc-400"
                    >
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                          isFocused
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-slate-400 dark:text-zinc-500"
                        }`}
                      />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mr-1">
                    산출물
                  </span>
                  {item.deliverables.map((del) => (
                    <span
                      key={del}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
                    >
                      {del}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
