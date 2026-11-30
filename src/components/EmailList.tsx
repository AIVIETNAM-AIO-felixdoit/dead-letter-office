// =============================================================
// EmailList — Win98 mail table (From / Subject / Date).
//
// Derives visible rows from the intersection of:
//   ALL_EMAILS filtered by activeFolder
//   × emails whose id appears in getUnlockedEmails()
//
// Unread rows are bold. The selected row gets the Win98 blue
// highlight. Clicking dispatches SELECT_EMAIL.
//
// At haunting level 0 the inbox unread count shown here is
// deliberately +1 (REQ-5.6, the "off-by-one" oddity).
// That +1 lives in FolderList for the badge; this component
// only highlights individual rows as bold/not-bold and does
// not display a separate count.
// =============================================================

import { ALL_EMAILS } from '../content/emails'
import { useGame } from '../game/store'
import { getUnlockedEmails } from '../game/rules'

export function EmailList() {
  const { state, dispatch } = useGame()
  const { activeFolder, selectedEmailId, readEmails } = state

  // Which email ids are currently visible (level + trigger rules applied)
  const visibleIds = new Set(getUnlockedEmails(state, ALL_EMAILS))

  // Rows for the active folder, in definition order
  const rows = ALL_EMAILS.filter(
    (e) => e.folder === activeFolder && visibleIds.has(e.id),
  )

  // Sent folder: show emails that have at least one reply, pulled from inbox
  // emails. repliesSent keys are EmailIds; display the email meta as a "sent"
  // copy. This is derived entirely from state — no extra data needed.
  const sentRows =
    activeFolder === 'sent'
      ? ALL_EMAILS.filter((e) => e.id in state.repliesSent)
      : []

  const displayRows = activeFolder === 'sent' ? sentRows : rows

  if (displayRows.length === 0) {
    return (
      <div className="email-list-empty">
        No messages in {activeFolder}.
      </div>
    )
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
        {displayRows.map((email) => {
          const isUnread = !readEmails.has(email.id)
          const isSelected = email.id === selectedEmailId

          // Ghost draft display tweaks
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
