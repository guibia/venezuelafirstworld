"use client"

import { useEffect, useState } from "react"

/** An index that steps through `length` items every `ms`, held while `paused`. */
export function useRotatingIndex(length: number, paused = false, ms = 3500): number {
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    if (paused || length < 2) return
    const t = setInterval(() => setIdx((i) => (i + 1) % length), ms)
    return () => clearInterval(t)
  }, [paused, length, ms])
  return idx % Math.max(length, 1)
}
