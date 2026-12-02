"use client"

import { useState } from "react"
import { ArrowLeft, Send } from "lucide-react"
import { STUDIO_SERVICES, type StudioServiceItem } from "@/data/studio"
import { MacOSFolderIcon } from "@/components/app-icons"
import type { StudioViewCommonProps } from "./types"

interface StudioServicesViewProps extends StudioViewCommonProps {
  viewMode?: "grid" | "list"
}

export function StudioServicesView({
  viewMode = "grid",
  onStartInquiry,
}: StudioServicesViewProps) {
  const [openedService, setOpenedService] = useState<StudioServiceItem | null>(null)

  if (openedService) {
    return (
      <div className="p-4 md:p-6 space-y-5 max-w-3xl">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOpenedService(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>서비스 안내로</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onStartInquiry({
                projectType: openedService.projectType,
                referenceNote: `희망 서비스: ${openedService.title}`,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>제작 문의</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/50 p-6 flex flex-col items-center text-center space-y-3">
          <div className="relative">
            <MacOSFolderIcon className="w-[68px] h-[58px]" />
            <span
              className={`absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-zinc-900 ${openedService.dotColor}`}
            />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
              {openedService.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {openedService.description}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-5 space-y-4">
      {viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
          {STUDIO_SERVICES.map((service) => (
            <button
              key={service.id}
              type="button"
              onClick={() => setOpenedService(service)}
              className="group flex flex-col items-center text-center rounded-xl px-3 py-3.5 transition-all cursor-pointer border border-transparent hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:border-slate-200/80 dark:hover:border-zinc-700/80"
            >
              <div className="relative mb-2 transition-transform duration-150 group-hover:scale-105">
                <MacOSFolderIcon className="w-[62px] h-[52px]" />
                <span
                  className={`absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-zinc-900 ${service.dotColor}`}
                />
              </div>

              <span className="text-xs font-medium leading-snug text-slate-800 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {service.title}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900/60">
          <div className="grid grid-cols-12 gap-2 px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 border-b border-slate-100 dark:border-zinc-800">
            <div className="col-span-5">폴더명</div>
            <div className="col-span-7">요약</div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-zinc-800/70">
            {STUDIO_SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => setOpenedService(service)}
                className="w-full text-left grid grid-cols-12 gap-2 items-center px-3 py-2 text-xs text-slate-800 dark:text-zinc-200 hover:bg-slate-100/70 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
              >
                <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                  <MacOSFolderIcon className="w-6 h-5 shrink-0" />
                  <span className="font-medium truncate">{service.title}</span>
                </div>
                <div className="col-span-7 text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                  {service.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
