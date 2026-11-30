// =============================================================
// FolderList — Inbox / Drafts / Sent folder items in the sidebar.
//
// Folder counts:
//   Inbox  — number of unlocked inbox emails
//            (at haunting level 0 the unread count shown in the
//             badge is +1; the total count stays accurate)
//   Drafts — number of unlocked draft emails
//   Sent   — number of email IDs that have at least one reply
// =============================================================

import { useGame } from '../game/store'

// At haunting level 0 the inbox unread count is off by +1 (REQ-5.6).
// We surface this as a badge oddity on the Inbox item only.
function inboxBadge(
  unreadCount: number,
  hauntingLevel: number,
): string {
  const displayUnread = hauntingLevel === 0 ? unreadCount + 1 : unreadCount
  return displayUnread > 0 ? `(${displayUnread})` : ''
}

export function FolderList() {
  const { state, dispatch } = useGame()
  const { activeFolder, unlockedEmails, readEmails, repliesSent, hauntingLevel } = state

  // Counts derived from state — no content file needed yet
  const inboxUnread = [...unlockedEmails].filter(id => id !== 'e8' && !readEmails.has(id)).length
  const draftsCount = unlockedEmails.has('e8') ? 1 : 0
  const sentCount   = Object.keys(repliesSent).length

  const badge = inboxBadge(inboxUnread, hauntingLevel)

  function select(folder: 'inbox' | 'drafts' | 'sent') {
    dispatch({ type: 'SET_FOLDER', folder })
  }

  return (
    <div className="folder-list bevel-in">
      <FolderItem
        label="Inbox"
        badge={badge}
        active={activeFolder === 'inbox'}
        onClick={() => select('inbox')}
      />
      <FolderItem
        label="Drafts"
        badge={draftsCount > 0 ? `(${draftsCount})` : ''}
        active={activeFolder === 'drafts'}
        onClick={() => select('drafts')}
      />
      <FolderItem
        label="Sent"
        badge={sentCount > 0 ? `(${sentCount})` : ''}
        active={activeFolder === 'sent'}
        onClick={() => select('sent')}
      />
    </div>
  )
}

// ----- sub-component ----------------------------------------

interface FolderItemProps {
  label: string
  badge: string
  active: boolean
  onClick: () => void
}

function FolderItem({ label, badge, active, onClick }: FolderItemProps) {
  return (
    <div
      className={`folder-item${active ? ' folder-item--active' : ''}`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault() // stop Space from scrolling the page
          onClick()
        }
      }}
      role="button"
      tabIndex={0}
      aria-pressed={active}
      aria-label={`${label} folder${badge ? ' ' + badge : ''}`}
    >
      <span>{label}</span>
      {badge && <span className="folder-badge">{badge}</span>}
    </div>
  )
}
