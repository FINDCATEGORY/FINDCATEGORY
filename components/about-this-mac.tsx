"use client"

interface AboutThisMacProps {
  onClose: () => void
}

export function AboutThisMac({ onClose }: AboutThisMacProps) {
  return (
    <div
      className="fixed inset-0 bg-black/50 dark:bg-black/65 backdrop-blur-xs flex items-center justify-center z-[100] animate-fade-in p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#f5f5f7] dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in text-gray-800 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative bg-white dark:bg-zinc-950/90 p-6 sm:p-8 flex flex-col items-center border-b border-gray-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 left-4 w-3.5 h-3.5 rounded-full bg-[#FF5F57] hover:bg-[#FF5F57]/80 transition-all flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <span className="text-[8px] text-red-950 font-bold leading-none">✕</span>
          </button>

          <div className="w-16 h-16 sm:w-20 sm:h-20 mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
            <svg viewBox="0 0 64 64" className="w-10 h-10 sm:w-12 sm:h-12" fill="white">
              <path d="M32 8C18.745 8 8 18.745 8 32s10.745 24 24 24 24-10.745 24-24S45.255 8 32 8zm0 40c-8.837 0-16-7.163-16-16s7.163-16 16-16 16 7.163 16 16-7.163 16-16 16z" />
              <circle cx="32" cy="32" r="8" />
            </svg>
          </div>

          <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-zinc-50 mb-1">
            Findcategory
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-zinc-400">
            Custom Website Production Studio
          </p>
          <div className="mt-3 px-3 py-1.5 bg-blue-50/80 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-800/60 rounded-lg text-xs text-blue-800 dark:text-blue-300 text-center font-medium">
            브랜드의 가치를 전환으로 완성하는 맞춤형 웹사이트 제작 스튜디오
          </div>
        </div>

        {/* System Info */}
        <div className="px-6 sm:px-8 py-4 sm:py-6 space-y-2 sm:space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-200/70 dark:border-zinc-800">
            <span className="text-gray-600 dark:text-zinc-400">Chip</span>
            <span className="font-medium text-gray-800 dark:text-zinc-100">Apple M1 Pro</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200/70 dark:border-zinc-800">
            <span className="text-gray-600 dark:text-zinc-400">Memory</span>
            <span className="font-medium text-gray-800 dark:text-zinc-100">16 GB</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200/70 dark:border-zinc-800">
            <span className="text-gray-600 dark:text-zinc-400">Startup disk</span>
            <span className="font-medium text-gray-800 dark:text-zinc-100">Macintosh HD</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200/70 dark:border-zinc-800">
            <span className="text-gray-600 dark:text-zinc-400">Serial number</span>
            <span className="font-medium text-gray-800 dark:text-zinc-100 text-xs sm:text-sm">
              X02YZ1ZYZX
            </span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-600 dark:text-zinc-400">macOS</span>
            <span className="font-medium text-gray-800 dark:text-zinc-100">Sequoia 15.0</span>
          </div>
        </div>

        {/* More Info Button */}
        <div className="px-6 sm:px-8 pb-4 sm:pb-6">
          <button
            type="button"
            className="w-full px-4 py-2.5 bg-white dark:bg-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-200 rounded-lg transition-colors font-medium border border-gray-300 dark:border-zinc-700 text-sm cursor-pointer"
          >
            More Info...
          </button>
        </div>

        {/* Footer */}
        <div className="px-6 sm:px-8 pb-4 sm:pb-6 text-center">
          <p className="text-xs text-gray-500 dark:text-zinc-500">Regulatory Certification</p>
          <p className="text-xs text-gray-500 dark:text-zinc-500 mt-1">
            ™ and © 1983-2024 Apple Inc.
          </p>
          <p className="text-xs text-gray-500 dark:text-zinc-500">All Rights Reserved.</p>
        </div>
      </div>
    </div>
  )
}
