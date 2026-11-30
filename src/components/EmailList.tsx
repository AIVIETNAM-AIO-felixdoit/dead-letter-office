// =============================================================
// EmailList — Win98 mail table (From / Subject / Date).
//
// Inbox / Drafts:
//   Rows come from ALL_EMAILS filtered by activeFolder and
//   the set returned by getUnlockedEmails().
//
// Sent folder:
//   Shows one row per email that has at least one reply,
//   rendered as an outbound message:
//     From:    "You (<handle>)"
//     To:      the original email's from address (Nell / Dale)
//     Subject: "Re: <original subject>"
//   Clicking a Sent row selects the original email so the
//   reader pane shows the full thread (sent items + replies).
//
// Unread rows are bold. The selected row is Win98-blue.
// =============================================================

import { ALL_EMAILS } from '../content/emails'
import { useGame } from '../game/store'
import { getUnlockedEmails } from '../game/rules'
import type { EmailId } from '../game/types'

// ----- Sent-row shape (derived, not stored in state) --------

interface SentRow {
  emailId: EmailId       // the original email we replied to
  from:    string        // "You (<handle>)"
  subject: string        // "Re: <original subject>"
  date:    string        // date of the first reply (use original date as proxy)
}

function buildSentRows(
  repliesSent: ReturnType<typeof useGame>['state']['repliesSent'],
  playerHandle: string,
): SentRow[] {
  return ALL_EMAILS
    .filter((e) => e.id in repliesSent)
    .map((e) => ({
      emailId: e.id,
      from:    `You (${playerHandle || 'guest'})`,
      subject: `Re: ${e.isGhostDraft ? '(no subject)' : e.subject}`,
      date:    e.date,
    }))
}

// ----- Component --------------------------------------------

export function EmailList() {
  const { state, dispatch } = useGame()
  const { activeFolder, selectedEmailId, readEmails, repliesSent, playerHandle } = state

  if (activeFolder === 'sent') {
    const sentRows = buildSentRows(repliesSent, playerHandle)

    if (sentRows.length === 0) {
      return <div className="email-list-empty">No messages in Sent.</div>
    }

    return (
      <table className="mail-table" role="grid" aria-label="Sent messages">
        <thead>
          <tr>
            <th scope="col" className="col-from">From</th>
            <th scope="col" className="col-subject">Subject</th>
            <th scope="col" className="col-date">Date</th>
          </tr>
        </thead>
        <tbody>
          {sentRows.map((row) => {
            const isSelected = row.emailId === selectedEmailId
            return (
              <tr
                key={row.emailId}
                className={['mail-row', isSelected ? 'mail-row--selected' : ''].join(' ').trim()}
                onClick={() => dispatch({ type: 'SELECT_EMAIL', id: row.emailId })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    dispatch({ type: 'SELECT_EMAIL', id: row.emailId })
                  }
                }}
                tabIndex={0}
                role="row"
                aria-selected={isSelected}
              >
                <td className="col-from">{row.from}</td>
                <td className="col-subject">{row.subject}</td>
                <td className="col-date">{row.date}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    )
  }

  // ----- Inbox / Drafts -------------------------------------

  const visibleIds = new Set(getUnlockedEmails(state, ALL_EMAILS))
  const rows = ALL_EMAILS.filter(
    (e) => e.folder === activeFolder && visibleIds.has(e.id),
  )

  if (rows.length === 0) {
    return <div className="email-list-empty">No messages in {activeFolder}.</div>
  }

  return (
    <table className="mail-table" role="grid" aria-label={`${activeFolder} messages`}>
      <thead>
        <tr>
          <th scope="col" className="col-from">From</th>
          <th scope="col" className="col-subject">Subject</th>
          <th scope="col" className="col-date">Date</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((email) => {
          const isUnread   = !readEmails.has(email.id)
          const isSelected = email.id === selectedEmailId
          const displayFrom    = email.isGhostDraft ? '(ghost)' : email.from
          const displaySubject = email.isGhostDraft ? '(no subject)' : email.subject

          return (
            <tr
              key={email.id}
              className={[
                'mail-row',
                isUnread   ? 'mail-row--unread'   : '',
                isSelected ? 'mail-row--selected' : '',
              ].join(' ').trim()}
              onClick={() => dispatch({ type: 'SELECT_EMAIL', id: email.id })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  dispatch({ type: 'SELECT_EMAIL', id: email.id })
                }
              }}
              tabIndex={0}
              role="row"
              aria-selected={isSelected}
            >
              <td className="col-from">{displayFrom}</td>
              <td className="col-subject">{displaySubject}</td>
              <td className="col-date">{email.date}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
