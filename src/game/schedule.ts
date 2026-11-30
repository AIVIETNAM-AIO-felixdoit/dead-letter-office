// =============================================================
// Scheduling for DelayedAction lists returned by rules.ts.
//
// Timers live outside React components so a pending email
// arrival still fires when the player navigates away (which
// unmounts the composer). cancelScheduled() is called on RESET
// so stale timers never leak into a fresh game.
// =============================================================
import type { Dispatch } from 'react'
import type { Action, DelayedAction } from './types'

const pending = new Set<ReturnType<typeof setTimeout>>()

/** Dispatch each action after its delay (0 = next tick). */
export function scheduleActions(dispatch: Dispatch<Action>, effects: DelayedAction[]): void {
  for (const { delayMs, action } of effects) {
    const id = setTimeout(() => {
      pending.delete(id)
      dispatch(action)
    }, delayMs)
    pending.add(id)
  }
}

/** Cancel every timer that has not fired yet. */
export function cancelScheduled(): void {
  for (const id of pending) clearTimeout(id)
  pending.clear()
}
