"use client"

import { useEffect } from "react"

/**
 * Registers the app-shell service worker in production builds only so
 * local `next dev` hot reloading is never intercepted.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return
    }

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => {
        // Silently ignore registration errors on unsupported or restricted contexts.
      })
  }, [])

  return null
}
