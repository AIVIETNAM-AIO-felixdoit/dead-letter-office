// =============================================================
// EndingScreen — full-screen overlay for Ending A and Ending B.
//
// Ending A "Delivered": green CRT, modem bar to 100%, Mara's final
//   message, "Play Again".
// Ending B "Return to Sender": dark-red CRT, Sent items bounce back
//   one at a time, account name switches to the player's handle,
//   "Reboot Drive".
// Both buttons dispatch RESET (no page reload).
//
// Accessibility: role="dialog" + aria-modal, focus moves into the
// dialog on open and onto the primary button as soon as it appears,
// Tab is kept inside. Motion is CSS-only and switched off under
// prefers-reduced-motion; the timed reveals still work without it.
// =============================================================
import { useCallback, useEffect, useRef, useState } from 'react'
import { ALL_EMAILS } from '../content/emails'
import { useGame } from '../game/store'
import { DialUpSync } from './DialUpSync'

const BOUNCE_INTERVAL_MS = 900
const FALLBACK_SENT = ['(no subject) → police@hollowbrook.gov']

// ----- Shared: focus handling -------------------------------

/** Keeps Tab inside the overlay and returns a ref for the dialog. */
function useDialogFocus() {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    dialogRef.current?.focus()
  }, [])

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== 'Tab') return
    const buttons = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])')
    if (!buttons || buttons.length === 0) {
      e.preventDefault() // nothing to tab to yet: stay on the dialog
      return
    }
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return { dialogRef, onKeyDown }
}

// ----- Ending A ---------------------------------------------

function EndingA() {
  const { dispatch } = useGame()
  const { dialogRef, onKeyDown } = useDialogFocus()
  const [delivered, setDelivered] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const handleDone = useCallback(() => setDelivered(true), [])

  useEffect(() => {
    if (delivered) buttonRef.current?.focus()
  }, [delivered])

  return (
    <div
      ref={dialogRef}
      className="ending-screen ending-screen--a"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-a-title"
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <div className="ending-terminal">
        <h2 id="ending-a-title" className="ending-title">
          DELIVERING MESSAGE TO police@hollowbrook.gov
        </h2>
        <DialUpSync durationMs={4500} onComplete={handleDone} />

        <div className="ending-body" aria-live="polite">
          {delivered && (
            <>
              <p className="ending-headline">Message delivered.</p>
              <p className="ending-message">
                1 new message from mara.vance@hollowbrook.net:
                <br />
                <q>it went through.</q>
                <br />
                <q>thank you. tell nell i'm sorry i was late for dinner.</q>
              </p>
            </>
          )}
        </div>

        {delivered && (
          <button
            ref={buttonRef}
            className="ending-btn"
            onClick={() => dispatch({ type: 'RESET' })}
          >
            Play Again
          </button>
        )}
      </div>
    </div>
  )
}

// ----- Ending B ---------------------------------------------

function EndingB() {
  const { state, dispatch } = useGame()
  const { dialogRef, onKeyDown } = useDialogFocus()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const handle = state.playerHandle || 'guest'

  // Sent items to bounce back: one per replied-to email
  const sentItems = (() => {
    const items = ALL_EMAILS.filter((e) => e.id in state.repliesSent).map(
      (e) => `Re: ${e.isGhostDraft ? '(no subject)' : e.subject}`,
    )
    return items.length > 0 ? items : FALLBACK_SENT
  })()

  // How many sent items have bounced so far; one more every interval
  const [bounced, setBounced] = useState(0)
  const done = bounced >= sentItems.length

  useEffect(() => {
    if (done) return
    const id = setTimeout(() => setBounced((n) => n + 1), BOUNCE_INTERVAL_MS)
    return () => clearTimeout(id)
  }, [bounced, done])

  useEffect(() => {
    if (done) buttonRef.current?.focus()
  }, [done])

  return (
    <div
      ref={dialogRef}
      className="ending-screen ending-screen--b"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-b-title"
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <div className="ending-window">
        <div className="window-title">
          <span className="window-title-text" id="ending-b-title">
            Hollowbrook WebMail — {handle}@hollowbrook.net
          </span>
        </div>

        <div className="ending-terminal">
          <p className="ending-reply">
            <strong>Dale Whitcomb:</strong> I'm afraid I can't let that happen. Best, Dale :)
          </p>

          <ul className="ending-sent" role="log" aria-label="Sent items returning">
            {sentItems.slice(0, bounced).map((subject, i) => (
              <li key={i} className="ending-sent-item">
                <span className="ending-sent-bounce">MAILER-DAEMON</span> Returned to sender:{' '}
                {subject}
              </li>
            ))}
          </ul>

          {done && (
            <div aria-live="polite">
              <p className="ending-headline">This account has been permanently disabled.</p>
              <p className="ending-headline">You are the new dead letter.</p>
            </div>
          )}

          {done && (
            <button
              ref={buttonRef}
              className="ending-btn"
              onClick={() => dispatch({ type: 'RESET' })}
            >
              Reboot Drive
            </button>
          )}
        </div>

        <div className="status-bar">
          <span className="status-left">Account disabled</span>
          <span className="status-right">Tech: {handle} | {handle}@hollowbrook.net</span>
        </div>
      </div>
    </div>
  )
}

// ----- Public component -------------------------------------

export function EndingScreen() {
  const { state } = useGame()
  if (state.currentEnding === 'A') return <EndingA />
  if (state.currentEnding === 'B') return <EndingB />
  return null
}
