// =============================================================
// MessageView — reading pane.
//
// Renders:
//   • meta block (From / Subject / Date)
//   • raw-headers panel stub (T-7)
//   • email body (haunting-level mutation, ~~…~~ → <s>)
//   • attachment bar stub (T-7)
//   • reply thread (player + character turns, from state)
//   • ComposeReply for Nell/Dale emails
//   • ghost-draft composer stub (T-10)
// =============================================================

import { ALL_EMAILS } from '../content/emails'
import { useGame } from '../game/store'
import { ComposeReply } from './ComposeReply'
import type { EmailDef, ReplyThread } from '../game/types'

// ----- Body renderer ----------------------------------------

/**
 * Converts ~~text~~ sentinels to <s> elements.
 * Used for the email 3 level-1/2 strikethrough mutation (REQ-14.1).
 */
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
    <div className="reply-thread" aria-label="Reply thread">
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
  const { state } = useGame()
  const { selectedEmailId, hauntingLevel, repliesSent } = state

  if (selectedEmailId === null) {
    return (
      <div className="message-view message-view--empty">
        <span className="message-view-placeholder">Select a message to read.</span>
      </div>
    )
  }

  const email: EmailDef | undefined = ALL_EMAILS.find((e) => e.id === selectedEmailId)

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

        {/* Raw headers panel — TODO: T-7 */}

        {/* Body */}
        <pre className={`message-body${isGlitch ? ' glitch-text' : ''}`}>
          {bodyNodes}
        </pre>

        {/* Attachment bar — TODO: T-7 */}

        {/* Reply thread */}
        <ReplyThreadView threads={thread} />

        {/* Reply composer (Nell / Dale only) */}
        {email.character && (
          <ComposeReply emailId={email.id} character={email.character} />
        )}

        {/* Ghost draft composer — TODO: T-10 */}

      </div>
    </div>
  )
}
