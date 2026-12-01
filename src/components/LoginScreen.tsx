// =============================================================
// LoginScreen — CRT green-on-black terminal boot sequence.
//
// Flow:
//   1. Player sees the boot log and a handle input.
//   2. They type a handle (or leave blank → "guest") and press
//      MOUNT DRIVE (or Enter).
//   3. SET_HANDLE is dispatched, the dial-up sync bar appears.
//   4. When the bar finishes, BOOT_COMPLETE is dispatched.
//      App.tsx then renders <MailClient> (booted === true).
//
// BOOT_COMPLETE is dispatched only after the animation ends,
// never on SET_HANDLE — this keeps the routing correct.
// =============================================================

import { useCallback, useRef, useState } from 'react'
import { DialUpSync } from './DialUpSync'
import { useGame } from '../game/store'

const BOOT_LOG = `HOLLOWBROOK ONLINE ISP - DRIVE RECOVERY UTILITY (1999-2026)
> Mounting /dev/hda1 (Quantum Fireball 6.4GB)... OK
> Scanning /var/spool/mail/...
> 1 active mailbox found: mara.vance@hollowbrook.net
> WARNING: Unsent queue locked since Oct 31 1999 23:40:12`

export function LoginScreen() {
  const { dispatch } = useGame()
  const [syncing, setSyncing] = useState(false)
  const [inputValue, setInputValue] = useState('')
  // Prevent double-submit (e.g. Enter + click)
  const submitted = useRef(false)

  function handleMount() {
    if (submitted.current) return
    submitted.current = true

    const handle = inputValue.trim() || 'guest'
    dispatch({ type: 'SET_HANDLE', handle })
    setSyncing(true)
  }

  // Stable reference — DialUpSync fires this exactly once
  const handleSyncComplete = useCallback(() => {
    dispatch({ type: 'BOOT_COMPLETE' })
  }, [dispatch])

  return (
    <div className="login-screen">
      <div className="login-box">
        {/* Boot log */}
        <pre className="boot-log">{BOOT_LOG}</pre>

        {/* Input form — hidden once syncing starts */}
        {!syncing && (
          <div className="login-form">
            <label htmlFor="handle-input" className="login-label">
              Enter technician handle to mount inbox:
            </label>
            <div className="login-input-row">
              <input
                id="handle-input"
                name="handle"
                type="text"
                className="login-input"
                placeholder="guest"
                maxLength={20}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleMount() }}
                autoFocus
                aria-label="Technician handle"
              />
              <button
                className="login-btn"
                onClick={handleMount}
                aria-label="Mount drive and open inbox"
              >
                MOUNT DRIVE
              </button>
            </div>
          </div>
        )}

        {/* Dial-up sync — shown after submit, before BOOT_COMPLETE */}
        {syncing && (
          <div className="dialup-status">
            <p className="dialup-text">
              Dialing POP3 spooler at 14.4&nbsp;kbps… Syncing 1999 packets…
            </p>
            <DialUpSync onComplete={handleSyncComplete} />
          </div>
        )}
      </div>
    </div>
  )
}
