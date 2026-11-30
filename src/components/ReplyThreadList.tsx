// Previous replies for one email (player text + character answer).
import type { ReplyThread } from '../game/types'

interface ReplyThreadListProps {
  thread: ReplyThread[]
}

export function ReplyThreadList({ thread }: ReplyThreadListProps) {
  if (thread.length === 0) return null
  return (
    <div className="reply-thread" role="log" aria-label="Reply thread">
      {thread.map((entry, i) => (
        <div key={i} className="reply-entry">
          <div className="reply-sender">{entry.sender} wrote:</div>
          <div className="reply-text">{entry.text}</div>
        </div>
      ))}
    </div>
  )
}
