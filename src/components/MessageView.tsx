// =============================================================
// MessageView — reading pane.
//
// Renders:
//   • meta block (From / Subject / Date)
//   • RawHeaders panel (toggled by state.showRawHeaders)
//     — dispatches LOG_CLUE for grantsHeaderClue on first open
//     — for clue 3: also schedules UNLOCK_EMAIL e7 via getSideEffects
//   • email body (haunting-level mutation, ~~…~~ → <s>)
//   • attachment bar (opens AttachmentViewer modal)
//   • reply thread + ComposeReply for Nell/Dale emails
//   • ghost-draft composer (logs clue 6 when the draft is first read)
// =============================================================

import { useEffect, useState, useRef } from 'react'
import { ALL_EMAILS } from '../content/emails'
import { useGame } from '../game/store'
import { getSideEffects } from '../game/rules'
import { RawHeaders } from './RawHeaders'
import { AttachmentViewer } from './AttachmentViewer'
import { ComposeReply } from './ComposeReply'
import { GhostDraftComposer } from './GhostDraftComposer'
import type { AttachmentDef, EmailDef, ReplyThread } from '../game/types'

// ----- Body renderer ----------------------------------------

function renderBody(text: string): React.ReactNode[] {
  const parts = text.split(/(~~[^~]+~~)/)
  return parts.map((part, i) => {
    if (part.startsWith('~~') && part.endsWith('~~')) {
      return <s key={i}>{part.slice(2, -2)}</s>
    }
    return part
  })
}

// ----- Reply thread -----------------------------------------

function ReplyThreadView({ threads }: { threads: ReplyThread[] }) {
  if (threads.length === 0) return null
  return (
    <div className="reply-thread" role="log" aria-label="Reply thread">
      {threads.map((entry, i) => (
        <div
          key={i}
          className={`reply-entry reply-entry--${i % 2 === 0 ? 'player' : 'character'}`}
        >
          <span className="reply-sender">{entry.sender}:</span>
          <span className="reply-text">{entry.text}</span>
        </div>
      ))}
    </div>
  )
}

// ----- Component --------------------------------------------

export function MessageView() {
  const { state, dispatch } = useGame()
  const { selectedEmailId, hauntingLevel, repliesSent, showRawHeaders } = state

  // Which attachment is currently open in the modal (null = closed)
  const [openAttachment, setOpenAttachment] = useState<AttachmentDef | null>(null)

  // Track which emails we've already fired the header-clue dispatch for,
  // so toggling headers off-and-on a second time is a no-op (reducer also
  // guards this, but we avoid the extra dispatch entirely).
  const loggedHeaderClues = useRef(new Set<string>())

  // ----- Raw-headers clue effect ---------------------------
  // Fires when showRawHeaders flips to true for the current email.
  // Must fire *after* render so selectedEmailId is stable.
  const email: EmailDef | undefined =
    selectedEmailId !== null
      ? ALL_EMAILS.find((e) => e.id === selectedEmailId)
      : undefined

  useEffect(() => {
    if (!showRawHeaders || !email) return
    if (!email.grantsHeaderClue) return

    const key = email.id
    if (loggedHeaderClues.current.has(key)) return
    loggedHeaderClues.current.add(key)

    // Log the clue
    dispatch({ type: 'LOG_CLUE', id: email.grantsHeaderClue })

    // For clue 3 (X-Filter: DW-BLOCK), also schedule e7 via getSideEffects
    const sideEffects = getSideEffects(
      { type: 'LOG_CLUE', id: email.grantsHeaderClue },
      state,
    )
    for (const { delayMs, action } of sideEffects) {
      if (delayMs === 0) {
        dispatch(action)
      } else {
        setTimeout(() => dispatch(action), delayMs)
      }
    }
    // state snapshot is intentionally not in deps — we only want to fire once per email
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showRawHeaders, selectedEmailId])

  // Reading the ghost draft logs clue 6 (reducer ignores repeats)
  const isGhostDraftOpen = email?.isGhostDraft === true
  useEffect(() => {
    if (isGhostDraftOpen) dispatch({ type: 'LOG_CLUE', id: 6 })
  }, [isGhostDraftOpen, dispatch])

  // Reset logged set when the email changes (new email, fresh opportunity)
  useEffect(() => {
    // We track per-emailId inside the Set so this is fine to leave running,
    // but clear on full reset (detected by selectedEmailId → null)
    if (selectedEmailId === null) {
      loggedHeaderClues.current.clear()
    }
  }, [selectedEmailId])

  // ----- Early returns -------------------------------------

  if (selectedEmailId === null) {
    return (
      <div className="message-view message-view--empty">
        <span className="message-view-placeholder">Select a message to read.</span>
      </div>
    )
  }

  if (!email) {
    return (
      <div className="message-view message-view--empty">
        <span className="message-view-placeholder">Message not found.</span>
      </div>
    )
  }

  const bodyText  = email.body[hauntingLevel]
  const bodyNodes = renderBody(bodyText)
  const isGlitch  = hauntingLevel === 2
  const thread    = repliesSent[email.id] ?? []

  const displayFrom    = email.isGhostDraft ? '(ghost)' : email.from
  const displaySubject = email.isGhostDraft ? '(no subject)' : email.subject

  return (
    <div className="message-view">

      {/* ---- Meta header ---- */}
      <div className="message-meta">
        <table className="meta-table">
          <tbody>
            <tr><th scope="row">From:</th>    <td>{displayFrom}</td></tr>
            <tr><th scope="row">Subject:</th> <td>{displaySubject}</td></tr>
            <tr><th scope="row">Date:</th>    <td>{email.date}</td></tr>
          </tbody>
        </table>
      </div>

      {/* ---- Scrollable body region ---- */}
      <div className="message-scroll-region">

        {/* Raw headers panel */}
        {showRawHeaders && (
          <RawHeaders headers={email.rawHeaders} />
        )}

        {/* Body */}
        <pre className={`message-body${isGlitch ? ' glitch-text' : ''}`}>
          {bodyNodes}
        </pre>

        {/* Attachment bar */}
        {email.attachment && (
          <div className="attachment-bar">
            <span className="attachment-label">📎 Attachment:</span>
            <button
              className="attachment-btn"
              onClick={() => setOpenAttachment(email.attachment!)}
              aria-label={`Open attachment ${email.attachment.filename}`}
            >
              {email.attachment.filename}
            </button>
          </div>
        )}

        {/* Reply thread */}
        <ReplyThreadView threads={thread} />

        {/* Reply composer (Nell / Dale only) */}
        {email.character && (
          <ComposeReply emailId={email.id} character={email.character} />
        )}

        {/* Ghost draft evidence picker + send */}
        {email.isGhostDraft && <GhostDraftComposer />}

      </div>

      {/* Attachment modal (outside scroll region so it overlays correctly) */}
      {openAttachment && (
        <AttachmentViewer
          attachment={openAttachment}
          emailId={email.id}
          onClose={() => setOpenAttachment(null)}
        />
      )}

    </div>
  )
}
