// =============================================================
// MailClient — Win98 webmail chrome.
//
// Rendered only when state.booted === true (gated in App.tsx).
// Provides title bar, toolbar, two-pane workspace, status bar.
//
// Content area stubs: EmailList and MessageView are added in T-6.
// EndingScreen overlay renders when currentEnding !== 'none'.
// =============================================================

import { useEffect, useRef, useState } from 'react'
import { useGame } from '../game/store'
import { useAudio } from '../effects/useAudio'
import { Sidebar } from './Sidebar'
import { EmailList } from './EmailList'
import { MessageView } from './MessageView'
import { EndingScreen } from './EndingScreen'

// Badge text for the haunting-level indicator in the title bar
const HAUNTING_LABEL: Record<0 | 1 | 2, string> = {
  0: 'STATE: QUIET',
  1: 'STATE: STIRRING',
  2: 'STATE: POSSESSED',
}

const IDLE_MSG = 'Connected: 14.4 kbps (Recovered Spool)'

// ----- StatusLeft — shows brief arrival notices -------------

function StatusLeft() {
  const { state } = useGame()
  const [msg, setMsg] = useState(IDLE_MSG)

  // When unlockedEmails grows beyond the initial 3, show a brief notice.
  const unlockedCount = state.unlockedEmails.size
  useEffect(() => {
    if (unlockedCount <= 3) return
    setMsg('Receiving 1 new message (14.4 kbps)…')
    const id = setTimeout(() => setMsg(IDLE_MSG), 2500)
    return () => clearTimeout(id)
  }, [unlockedCount])

  return <span className="status-left">{msg}</span>
}

// ----- MailClient -------------------------------------------

export function MailClient() {
  const { state, dispatch } = useGame()
  const { hauntingLevel, playerHandle, selectedEmailId, showRawHeaders, currentEnding } = state
  const { playModem, playGlitch } = useAudio()

  // Glitch burst whenever the haunting level goes up
  const prevLevel = useRef(hauntingLevel)
  useEffect(() => {
    if (hauntingLevel > prevLevel.current) playGlitch()
    prevLevel.current = hauntingLevel
  }, [hauntingLevel, playGlitch])

  // Ctrl+Alt+R → reset without page reload (REQ-2.3)
  // (Ctrl+Shift+R is the browser's hard-reload on some systems — avoid it)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'r') {
        e.preventDefault()
        dispatch({ type: 'RESET' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch])

  function handleCheckMail() {
    playModem()
  }

  function handleToggleHeaders() {
    dispatch({ type: 'TOGGLE_RAW_HEADERS' })
  }

  function handleReset() {
    dispatch({ type: 'RESET' })
  }

  const accountLine = `Tech: ${playerHandle || 'guest'} | mara.vance@hollowbrook.net`

  return (
    <>
    {/* inert while an ending overlay is open, so focus and clicks stay in the overlay */}
    <div className={`mail-client haunting-${hauntingLevel}`} inert={currentEnding !== 'none'}>

      {/* ---- Title bar ---- */}
      <div className="window-title" role="banner">
        <span className="window-title-text">
          Hollowbrook WebMail — mara.vance@hollowbrook.net
        </span>
        <span
          className="haunting-badge"
          role="status"
          aria-label={`Haunting state: ${HAUNTING_LABEL[hauntingLevel]}`}
        >
          {HAUNTING_LABEL[hauntingLevel]}
        </span>
      </div>

      {/* ---- Toolbar ---- */}
      <div className="toolbar" role="toolbar" aria-label="Mail toolbar">
        <button onClick={handleCheckMail} aria-label="Check for new mail">
          Check Mail
        </button>
        <button
          onClick={handleToggleHeaders}
          disabled={selectedEmailId === null}
          aria-label={showRawHeaders ? 'Hide raw headers' : 'View raw headers'}
          aria-pressed={showRawHeaders}
        >
          {showRawHeaders ? 'Hide Headers' : 'View Raw Headers'}
        </button>
        <button
          onClick={handleReset}
          className="btn-reset"
          aria-label="Reset demo to initial state"
          title="Reset Demo (Ctrl+Alt+R)"
        >
          Reset Demo
        </button>
      </div>

      {/* ---- Workspace ---- */}
      <div className="workspace">
        <Sidebar />

        {/* Content area: email list (top) + message view (bottom) */}
        <div className="content-area">
          <div className="email-list-pane bevel-in">
            <EmailList />
          </div>
          <div className="reading-pane bevel-in">
            <MessageView />
          </div>
        </div>
      </div>

      {/* ---- Status bar ---- */}
      <div className="status-bar" role="status" aria-live="polite">
        <StatusLeft />
        <span className="status-right">{accountLine}</span>
      </div>

    </div>
    {currentEnding !== 'none' && <EndingScreen />}
    </>
  )
}
