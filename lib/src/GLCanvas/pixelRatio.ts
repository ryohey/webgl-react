import { createContext, useContext, useSyncExternalStore } from "react"

export const PixelRatioContext = createContext(1)
export const usePixelRatio = () => useContext(PixelRatioContext)

const getRatio = () => window.devicePixelRatio || 1

export function subscribePixelRatio(onChange: () => void) {
  // Some browsers report a zoom change only as a resize. Re-arm the
  // resolution query whenever either event reports a different ratio.
  let ratio = getRatio()
  let query: MediaQueryList | undefined
  const watch = () => {
    query?.removeEventListener?.("change", changed)
    query = window.matchMedia?.(`(resolution: ${ratio}dppx)`)
    query?.addEventListener?.("change", changed)
  }
  const changed = () => {
    if (ratio === getRatio()) return
    ratio = getRatio()
    watch()
    onChange()
  }
  watch()
  window.addEventListener("resize", changed)
  return () => {
    query?.removeEventListener?.("change", changed)
    window.removeEventListener("resize", changed)
  }
}

export const useDevicePixelRatio = () =>
  useSyncExternalStore(subscribePixelRatio, getRatio, () => 1)
