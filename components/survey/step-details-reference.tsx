"use client"

import { FileText, Link2, Sparkles, X } from "lucide-react"

interface StepDetailsReferenceProps {
  details: string
  referenceUrl: string
  onChangeDetails: (value: string) => void
  onChangeReferenceUrl: (value: string) => void
}

const DETAILS_MIN_LENGTH = 10
const DETAILS_MAX_LENGTH = 2000

const PROMPT_TEMPLATES = [
  {
    label: "브랜드/서비스 소개",
    snippet: "• 브랜드/서비스 소개: ",
  },
  {
    label: "핵심 목표",
    snippet: "• 제작 목표 및 원하는 분위기: ",
  },
  {
    label: "필수 구성/기능",
    snippet: "• 꼭 포함되었으면 하는 구성·기능: ",
  },
]

export function normalizeSurveyUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ""
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function isValidOptionalUrl(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed) return true
  if (/\s/.test(trimmed)) return false
  try {
    const parsed = new URL(normalizeSurveyUrl(trimmed))
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.hostname.includes(".")
    )
  } catch {
    return false
  }
}

export function StepDetailsReference({
  details,
  referenceUrl,
  onChangeDetails,
  onChangeReferenceUrl,
}: StepDetailsReferenceProps) {
  const trimmedLen = details.trim().length
  const remainingMin = Math.max(0, DETAILS_MIN_LENGTH - trimmedLen)
  const urlInvalid = referenceUrl.trim().length > 0 && !isValidOptionalUrl(referenceUrl)

  const handleAppendSnippet = (snippet: string) => {
    if (details.includes(snippet.trim())) return
    const next = details.trim().length === 0 ? snippet : `${details.trimEnd()}\n${snippet}`
    if (next.length <= DETAILS_MAX_LENGTH) {
      onChangeDetails(next)
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. 상세 요청사항 */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="survey-details"
            className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-zinc-100"
          >
            <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </span>
            <span>프로젝트 요청사항</span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300">
              필수
            </span>
          </label>

          <span
            className={`text-[11px] font-mono ${
              remainingMin > 0
                ? "text-amber-600 dark:text-amber-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {remainingMin > 0
              ? `최소 ${remainingMin}자 더 입력`
              : `${details.length.toLocaleString()} / ${DETAILS_MAX_LENGTH.toLocaleString()}자`}
          </span>
        </div>

        {/* 빠른 항목 삽입 칩 */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500 mr-0.5">
            <Sparkles className="w-3 h-3 text-blue-500" />
            작성 가이드 추가:
          </span>
          {PROMPT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => handleAppendSnippet(tpl.snippet)}
              className="px-2 py-0.5 rounded-md text-[11px] font-medium border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              + {tpl.label}
            </button>
          ))}
        </div>

        <textarea
          id="survey-details"
          rows={6}
          maxLength={DETAILS_MAX_LENGTH}
          value={details}
          onChange={(e) => onChangeDetails(e.target.value)}
          placeholder="어떤 브랜드나 프로젝트인지, 원하시는 스타일이나 꼭 필요한 기능·분량을 자유롭게 적어 주세요. 아직 구체적이지 않아도 괜찮습니다."
          className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/80 px-4 py-3 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 leading-relaxed outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-y min-h-[140px]"
        />
      </section>

      {/* 2. 참고 레퍼런스 URL */}
      <section className="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="survey-reference-url"
            className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-zinc-100"
          >
            <span className="w-6 h-6 rounded-lg bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5" />
            </span>
            <span>참고 레퍼런스 링크 (URL)</span>
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400">
              선택
            </span>
          </label>
        </div>

        <div className="relative flex items-center">
          <Link2 className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 pointer-events-none" />
          <input
            id="survey-reference-url"
            type="url"
            value={referenceUrl}
            onChange={(e) => onChangeReferenceUrl(e.target.value)}
            placeholder="https://example.com (참고할 웹사이트, 영상, 인스타그램, 노션 링크 등)"
            className={`w-full rounded-xl border bg-white dark:bg-zinc-900/80 pl-10 pr-9 py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:ring-2 transition-all ${
              urlInvalid
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-300 dark:border-zinc-700 focus:border-blue-500 focus:ring-blue-500/20"
            }`}
          />
          {referenceUrl && (
            <button
              type="button"
              onClick={() => onChangeReferenceUrl("")}
              title="링크 지우기"
              className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {urlInvalid ? (
          <p className="text-xs text-rose-600 dark:text-rose-400">
            올바른 URL 형식으로 입력해 주세요. (예: https://findcategory.com)
          </p>
        ) : (
          <p className="text-[11px] text-slate-400 dark:text-zinc-500">
            https:// 없이 도메인만 입력해도 자동으로 인식됩니다. 참고 링크가 없다면 비워두셔도 됩니다.
          </p>
        )}
      </section>
    </div>
  )
}
