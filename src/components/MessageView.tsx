// =============================================================
// MessageView — reading pane.
//
// Renders the selected email's meta block, body (haunting-level
// mutation applied), and stubs for raw headers, attachments,
// reply composer, and ghost-draft composer (all added in T-7+).
//
// Body rendering:
//   - Preserves whitespace/newlines (pre-wrap).
//   - Converts the ~~text~~ sentinel to <s>text</s> for the
//     email 3 level-1/2 strikethrough mutation (REQ-14.1).
//   - Applies .glitch-text at haunting level 2.
// =============================================================

import { ALL_EMAILS } from '../content/emails'
import { useGame } from '../game/store'
import { ComposeReply } from './ComposeReply'
import { ReplyThreadList } from './ReplyThreadList'
import type { EmailDef } from '../game/types'

// ----- Body renderer ----------------------------------------

/**
 * Splits a body string on ~~…~~ sentinels and returns an array
 * of React nodes: plain strings and <s> elements alternating.
 * Handles multiple occurrences in a single string.
 */
function renderBody(text: string): React.ReactNode[] {
  // Split on ~~…~~ — captures the inner text
  const parts = text.split(/(~~[^~]+~~)/)
  return parts.map((part, i) => {
    if (part.startsWith('~~') && part.endsWith('~~')) {
      const inner = part.slice(2, -2)
      return <s key={i}>{inner}</s>
    }
    return part
  })
}

// ----- Component --------------------------------------------

export function MessageView() {
  const { state } = useGame()
  const { selectedEmailId, hauntingLevel } = state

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

  const bodyText = email.body[hauntingLevel]
  const bodyNodes = renderBody(bodyText)
  const isGlitch = hauntingLevel === 2

  const displayFrom    = email.isGhostDraft ? '(ghost)' : email.from
  const displaySubject = email.isGhostDraft ? '(no subject)' : email.subject

  return (
    <div className="message-view">

      {/* ---- Meta header ---- */}
      <div className="message-meta">
        <table className="meta-table">
          <tbody>
            <tr>
              <th scope="row">From:</th>
              <td>{displayFrom}</td>
            </tr>
            <tr>
              <th scope="row">Subject:</th>
              <td>{displaySubject}</td>
            </tr>
            <tr>
              <th scope="row">Date:</th>
              <td>{email.date}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ---- Raw headers panel (T-7) ---- */}
      {/* TODO: T-7 — RawHeaders */}

      {/* ---- Body ---- */}
      <pre className={`message-body${isGlitch ? ' glitch-text' : ''}`}>
        {bodyNodes}
      </pre>

      {/* ---- Attachment bar (T-7) ---- */}
      {/* TODO: T-7 — AttachmentViewer */}

      {/* ---- Reply thread + composer (T-9) ---- */}
      {email.character && (
        <div className="message-reply-area">
          <ReplyThreadList thread={state.repliesSent[email.id] ?? []} />
          <ComposeReply key={email.id} emailId={email.id} character={email.character} />
        </div>
      )}

      {/* ---- Ghost draft composer (T-10) ---- */}
      {/* TODO: T-10 — GhostDraftComposer */}

    </div>
  )
}
