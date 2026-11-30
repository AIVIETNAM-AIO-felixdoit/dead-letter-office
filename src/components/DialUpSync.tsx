// =============================================================
// DialUpSync — animated progress bar for the boot sequence.
//
// Fills from 0 → 100% over `durationMs` using a fixed-interval
// tick. Calls `onComplete` exactly once when it reaches 100%.
// Audio is started by the caller (LoginScreen) before mounting
// this component, satisfying the "first user click" requirement.
// =============================================================

import { useEffect, useRef, useState } from 'react'
import { useAudio } from '../effects/useAudio'

interface DialUpSyncProps {
  /** Total fill duration in milliseconds. Default: 2200. */
  durationMs?: number
  /** Called once when the bar finishes filling. */
  onComplete: () => void
}

// How many ticks to divide the animation into.
const TICK_COUNT = 20

export function DialUpSync({ durationMs = 2200, onComplete }: DialUpSyncProps) {
  const [pct, setPct] = useState(0)
  // Guard so onComplete fires exactly once even under React StrictMode
  const completed = useRef(false)
  const { playModem } = useAudio()
  // Modem sound once when the animation starts (StrictMode-safe)
  const modemStarted = useRef(false)
  useEffect(() => {
    if (modemStarted.current) return
    modemStarted.current = true
    playModem()
  }, [playModem])

  useEffect(() => {
    const intervalMs = durationMs / TICK_COUNT
    const id = setInterval(() => {
      setPct((prev) => {
        const next = prev + 100 / TICK_COUNT
        if (next >= 100) {
          clearInterval(id)
          if (!completed.current) {
            completed.current = true
            // Schedule after state flush so the bar visually hits 100% first
            setTimeout(onComplete, 80)
          }
          return 100
        }
        return next
      })
    }, intervalMs)

    return () => clearInterval(id)
    // onComplete identity is stable (defined inline in LoginScreen with useCallback)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMs])

  return (
    <div className="dialup-progress-wrap" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Syncing mailbox">
      <div
        className="dialup-progress-fill"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
