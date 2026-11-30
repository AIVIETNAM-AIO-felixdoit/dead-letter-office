// =============================================================
// ComposeReply — textarea + Send for emails from Nell or Dale.
//
// Flow: classify (AI, falls back to OFF_TOPIC) → SEND_REPLY →
// schedule side-effects from rules.ts. The scripted branch reply
// always appears; AI flavor (if any) is added in front of it.
// The AI never changes which branch runs.
// =============================================================
import { useState } from 'react'
import { getDaleBranch, getNellBranch } from '../content/replyBranches'
import { useAudio } from '../effects/useAudio'
import { classifyReply } from '../game/classifyReply'
import { getDaleReplyEffects, getNellReplyEffects, getSideEffects } from '../game/rules'
import { scheduleActions } from '../game/schedule'
import { useGame } from '../game/store'
import type { Action, DaleIntent, EmailId, NellIntent } from '../game/types'

interface ComposeReplyProps {
  emailId: EmailId
  character: 'nell' | 'dale'
}

const MAX_LENGTH = 500

export function ComposeReply({ emailId, character }: ComposeReplyProps) {
  const { state, dispatch } = useGame()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const { playKeyClick } = useAudio()

  const to = character === 'nell' ? 'Nell Vance' : 'Dale Whitcomb'
  const canSend = text.trim().length > 0 && !sending

  async function handleSend() {
    const playerText = text.trim()
    if (!playerText || sending) return
    setSending(true)

    // Snapshot before dispatching: side-effect rules compare against prior state.
    const prevState = state

    const { intent, flavor } = await classifyReply(character, playerText)

    const scripted =
      character === 'nell'
        ? getNellBranch(intent as NellIntent).scripted_reply
        : getDaleBranch(intent as DaleIntent).scripted_reply
    const flavorReply = flavor ? `${flavor}\n\n${scripted}` : scripted

    const sendAction: Action = {
      type: 'SEND_REPLY',
      emailId,
      playerText,
      flavorReply,
      character,
    }
    dispatch(sendAction)

    const effects = [
      ...getSideEffects(sendAction, prevState),
      ...(character === 'nell'
        ? getNellReplyEffects(intent as NellIntent)
        : getDaleReplyEffects(intent as DaleIntent, prevState.hauntingLevel)),
    ]
    scheduleActions(dispatch, effects)

    setText('')
    setSending(false)
  }

  return (
    <div className="compose-reply">
      <label htmlFor={`reply-${emailId}`} className="compose-label">
        Reply to {to}:
      </label>
      <textarea
        id={`reply-${emailId}`}
        className="compose-textarea"
        rows={3}
        maxLength={MAX_LENGTH}
        value={text}
        disabled={sending}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={playKeyClick}
        aria-label={`Reply to ${to}`}
      />
      <div className="compose-actions">
        <button onClick={handleSend} disabled={!canSend} aria-label={`Send reply to ${to}`}>
          {sending ? 'Sending…' : 'Send'}
        </button>
      </div>
    </div>
  )
}
