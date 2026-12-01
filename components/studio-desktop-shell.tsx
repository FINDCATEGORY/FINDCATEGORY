"use client"

import { useState, useEffect } from "react"
import { MacOSDesktop } from "@/components/macos-desktop"
import { BootScreen } from "@/components/boot-screen"

const BOOT_SESSION_KEY = "findcategory_booted_once"

export function StudioDesktopShell() {
  const [isBooting, setIsBooting] = useState(true)
  const [bootCycle, setBootCycle] = useState(0)

  useEffect(() => {
    if (typeof window === "undefined") return

    // Deep-link 진입(?folder=... / ?project=...) 또는 세션 내 재방문 시 대기 없이 즉시 데스크톱 노출
    if (bootCycle === 0) {
      const params = new URLSearchParams(window.location.search)
      const hasDeepLink = Boolean(params.get("folder") || params.get("project"))
      let alreadyBooted = false
      try {
        alreadyBooted = sessionStorage.getItem(BOOT_SESSION_KEY) === "true"
      } catch {}

      if (hasDeepLink || alreadyBooted) {
        setIsBooting(false)
        return
      }
    }

    setIsBooting(true)
    const timer = setTimeout(() => {
      setIsBooting(false)
      try {
        sessionStorage.setItem(BOOT_SESSION_KEY, "true")
      } catch {}
    }, 1800)

    return () => clearTimeout(timer)
  }, [bootCycle])

  const handleSkipBoot = () => {
    setIsBooting(false)
    try {
      sessionStorage.setItem(BOOT_SESSION_KEY, "true")
    } catch {}
  }

  const handleRestart = () => {
    setIsBooting(true)
    setBootCycle((prev) => prev + 1)
  }

  if (isBooting) {
    return <BootScreen onSkip={handleSkipBoot} />
  }

  return <MacOSDesktop key={bootCycle} onRestart={handleRestart} />
}
