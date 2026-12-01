"use client"

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  PlayCircle,
  Search,
  Send,
  Sparkles,
  Wrench,
} from "lucide-react"
import {
  PORTFOLIO_PROJECTS,
  PROJECT_CATEGORIES,
  getCategoryMeta,
  type PortfolioProject,
  type ProjectCategory,
} from "@/data/portfolio"
import type { StudioViewCommonProps } from "./types"

interface StudioPortfolioViewProps extends StudioViewCommonProps {
  selectedCategory: ProjectCategory | "all"
  onSelectCategory: (category: ProjectCategory | "all") => void
  selectedProjectId: string | null
  onSelectProject: (projectId: string | null) => void
  searchQuery: string
  viewMode: "grid" | "list"
}

export function StudioPortfolioView({
  selectedCategory,
  onSelectCategory,
  selectedProjectId,
  onSelectProject,
  searchQuery,
  viewMode,
  onStartInquiry,
  onOpenVideo,
  onOpenUrl,
}: StudioPortfolioViewProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filtered = PORTFOLIO_PROJECTS.filter((project) => {
    const matchesCategory = selectedCategory === "all" || project.category === selectedCategory
    const matchesQuery =
      !normalizedQuery ||
      project.title.toLowerCase().includes(normalizedQuery) ||
      project.client.toLowerCase().includes(normalizedQuery) ||
      project.summary.toLowerCase().includes(normalizedQuery) ||
      project.techStack.some((t) => t.toLowerCase().includes(normalizedQuery))
    return matchesCategory && matchesQuery
  })

  const activeProject: PortfolioProject | undefined = selectedProjectId
    ? PORTFOLIO_PROJECTS.find((p) => p.id === selectedProjectId)
    : undefined

  // ───────────────── CASE STUDY DETAIL VIEW ─────────────────
  if (activeProject) {
    const cat = getCategoryMeta(activeProject.category)
    const currentIndex = PORTFOLIO_PROJECTS.findIndex((p) => p.id === activeProject.id)
    const prevProject =
      currentIndex > 0
        ? PORTFOLIO_PROJECTS[currentIndex - 1]
        : PORTFOLIO_PROJECTS[PORTFOLIO_PROJECTS.length - 1]
    const nextProject =
      currentIndex < PORTFOLIO_PROJECTS.length - 1
        ? PORTFOLIO_PROJECTS[currentIndex + 1]
        : PORTFOLIO_PROJECTS[0]

    return (
      <div className="p-4 md:p-6 space-y-5 max-w-4xl">
        {/* Top Back + Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectProject(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>포트폴리오 목록으로</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {activeProject.demoVideoUrl && onOpenVideo && (
              <button
                type="button"
                onClick={() =>
                  onOpenVideo({
                    name: `${activeProject.client}_Demo.mp4`,
                    url: activeProject.demoVideoUrl!,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5 text-rose-500" />
                <span>데모 영상</span>
              </button>
            )}
            {activeProject.liveUrl && onOpenUrl && (
              <button
                type="button"
                onClick={() => onOpenUrl(activeProject.liveUrl!, activeProject.title)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                <span>Safari 미리보기</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onStartInquiry({
                  projectType: activeProject.category,
                  referenceNote: `참고 포트폴리오: ${activeProject.title} (${activeProject.client})`,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>이 스타일로 제작 문의</span>
            </button>
          </div>
        </div>

        {/* macOS Browser Frame Showcase */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 overflow-hidden shadow-sm bg-white dark:bg-zinc-950">
          <div className="px-3.5 py-2.5 border-b border-slate-200/80 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-900 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
            </div>
            <div className="flex-1 max-w-sm mx-auto flex items-center justify-center gap-1.5 rounded-md bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 px-2.5 py-0.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
              <span className="truncate">https://{activeProject.previewDomain}</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-500 shrink-0">
              {activeProject.year} · {activeProject.duration}
            </span>
          </div>

          <div
            className={`bg-gradient-to-br ${activeProject.thumbnailGradient} p-6 md:p-8 text-white space-y-4`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium bg-black/30 backdrop-blur-xs px-2.5 py-0.5 rounded-full">
                <span className={`w-1.5 h-1.5 rounded-full ${cat.dotColor}`} />
                {cat.label}
              </span>
              <span className="text-[11px] font-mono bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full">
                {activeProject.thumbnailBadge}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-white/80">{activeProject.client}</div>
              <h2 className="text-xl md:text-2xl font-bold tracking-tight">
                {activeProject.title}
              </h2>
              <p className="text-xs md:text-sm text-white/85 leading-relaxed max-w-2xl">
                {activeProject.summary}
              </p>
            </div>
          </div>
        </div>

        {/* 3 KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {activeProject.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 text-center space-y-1"
            >
              <div className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
                {metric.value}
              </div>
              <div className="text-xs font-medium text-slate-600 dark:text-zinc-300">
                {metric.label}
              </div>
            </div>
          ))}
        </div>

        {/* Challenge & Solution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Challenge · 기존 과제
            </div>
            <p className="text-xs md:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
              {activeProject.challenge}
            </p>
          </div>

          <div className="rounded-xl border border-blue-200/70 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20 p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Solution · 스튜디오 해결 방식</span>
            </div>
            <p className="text-xs md:text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">
              {activeProject.solution}
            </p>
          </div>
        </div>

        {/* Deliverables & Tech Stack */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>주요 산출물</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeProject.deliverables.map((item) => (
                <span
                  key={item}
                  className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Wrench className="w-4 h-4 text-blue-500" />
              <span>적용 기술 스택</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeProject.techStack.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-mono px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Prev / Next Switcher */}
        <div className="pt-2 border-t border-slate-200/80 dark:border-zinc-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectProject(prevProject.id)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer min-w-0"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">이전: {prevProject.client}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectProject(nextProject.id)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer min-w-0"
          >
            <span className="truncate">다음: {nextProject.client}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    )
  }

  // ───────────────── PORTFOLIO GRID / LIST VIEW ─────────────────
  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-zinc-700"
            }`}
          >
            전체 ({PORTFOLIO_PROJECTS.length})
          </button>
          {PROJECT_CATEGORIES.map((cat) => {
            const count = PORTFOLIO_PROJECTS.filter((p) => p.category === cat.id).length
            const active = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-zinc-700"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white" : cat.dotColor}`} />
                <span>{cat.label}</span>
                <span className="opacity-70 font-mono text-[10px]">{count}</span>
              </button>
            )
          })}
        </div>
        <span className="text-[11px] text-slate-400 dark:text-zinc-500">
          프로젝트를 클릭해 케이스 스터디 보기
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-slate-400 dark:text-zinc-500 gap-2">
          <Search className="w-8 h-8 stroke-[1.5]" />
          <p className="text-sm">조건에 맞는 포트폴리오가 없습니다.</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project) => {
            const cat = getCategoryMeta(project.category)
            return (
              <article
                key={project.id}
                onClick={() => onSelectProject(project.id)}
                className="group rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 overflow-hidden flex flex-col justify-between hover:border-blue-400/70 dark:hover:border-blue-500/60 hover:shadow-md transition-all cursor-pointer"
              >
                <div>
                  {/* Mini macOS Chrome Strip */}
                  <div className="px-3 py-1.5 bg-slate-100/80 dark:bg-zinc-800/80 border-b border-slate-200/60 dark:border-zinc-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#FF5F57]/80" />
                      <span className="w-2 h-2 rounded-full bg-[#FEBC2E]/80" />
                      <span className="w-2 h-2 rounded-full bg-[#28C840]/80" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-400 truncate">
                      {project.previewDomain}
                    </span>
                  </div>

                  <div
                    className={`h-28 bg-gradient-to-br ${project.thumbnailGradient} p-3.5 flex flex-col justify-between text-white`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono bg-black/30 backdrop-blur-xs px-2 py-0.5 rounded-full">
                        {project.thumbnailBadge}
                      </span>
                      <span className="text-[10px] font-mono opacity-80">{project.year}</span>
                    </div>
                    <div>
                      <div className="text-[11px] opacity-80">{project.client}</div>
                      <div className="text-sm font-semibold line-clamp-1 group-hover:underline">
                        {project.title}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${cat.dotColor}`} />
                        {cat.label}
                      </span>
                      <span className="font-mono">제작 {project.duration}</span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed line-clamp-2">
                      {project.summary}
                    </p>

                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      {project.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-lg bg-slate-50 dark:bg-zinc-800/70 px-2 py-1.5 text-center"
                        >
                          <div className="text-xs font-bold font-mono text-slate-900 dark:text-zinc-100">
                            {m.value}
                          </div>
                          <div className="text-[9px] text-slate-500 dark:text-zinc-400 truncate">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div
                  className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(project.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                  >
                    <span>케이스 스터디</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onStartInquiry({
                        projectType: project.category,
                        referenceNote: `참고 포트폴리오: ${project.title}`,
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    <span>유사 문의</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900/60">
          <div className="grid grid-cols-12 gap-2 px-3 py-2 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 border-b border-slate-100 dark:border-zinc-800">
            <div className="col-span-5">프로젝트</div>
            <div className="col-span-2">카테고리</div>
            <div className="col-span-2">제작 기간</div>
            <div className="col-span-3 text-right">핵심 성과</div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-zinc-800/70">
            {filtered.map((project) => {
              const cat = getCategoryMeta(project.category)
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectProject(project.id)}
                  className="w-full text-left grid grid-cols-12 gap-2 items-center px-3 py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
                >
                  <div className="col-span-5 min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-zinc-100 truncate">
                      {project.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                      {project.client} · {project.techStack.slice(0, 3).join(", ")}
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5 text-slate-600 dark:text-zinc-300">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${cat.dotColor}`} />
                    <span className="truncate">{cat.label}</span>
                  </div>
                  <div className="col-span-2 font-mono text-slate-500 dark:text-zinc-400">
                    {project.duration}
                  </div>
                  <div className="col-span-3 flex items-center justify-end gap-1.5">
                    <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 truncate">
                      {project.metrics[0]?.label} {project.metrics[0]?.value}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
