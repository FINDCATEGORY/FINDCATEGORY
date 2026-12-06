"use client"

import { useEffect, useState } from "react"

interface BootScreenProps {
  onSkip?: () => void
  onComplete?: () => void
}

export function BootScreen({ onSkip, onComplete }: BootScreenProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 4
      })
    }, 45)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (progress < 100 || !onComplete) return
    const doneTimer = setTimeout(() => {
      onComplete()
    }, 200)
    return () => clearTimeout(doneTimer)
  }, [progress, onComplete])

  useEffect(() => {
    if (!onSkip) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        onSkip()
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [onSkip])

  return (
    <div
      onClick={onSkip}
      className="h-screen w-screen bg-black flex flex-col items-center justify-center cursor-pointer select-none"
      title="클릭하여 바로 시작"
    >
      <div className="animate-fade-in flex items-center justify-center">
        <img
          src="/apple wh.svg"
          alt="Findcategory Logo"
          className="w-24 h-24 object-contain"
        />
      </div>

      {/* Progress bar */}
      <div className="mt-16 w-64 h-1 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-white rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
