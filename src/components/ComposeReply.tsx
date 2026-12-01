// =============================================================
// ComposeReply — textarea + Send for Nell/Dale emails.
//
// Flow on Send:
//   1. POST /api/classify-reply (8 s timeout via AbortController)
//   2. Validate returned intent is in VALID_*_INTENTS
//   3. On any failure → offline fallback: OFF_TOPIC scripted reply
//   4. dispatch SEND_REPLY (stores thread entry in state)
//   5. Run getSideEffects for the first-reply trigger (level 0 → 1)
//   6. Run getNellReplyEffects / getDaleReplyEffects for the
//      intent-specific side-effects (spawn email, haunting+1, ending)
//
// Sent folder: the reducer stores replies keyed by emailId.
// EmailList derives the Sent rows from repliesSent keys.
// =============================================================

import { useRef, useState } from 'react'
import { useGame } from '../game/store'
import { useAudio } from '../effects/useAudio'
import { getSideEffects, getNellReplyEffects, getDaleReplyEffects } from '../game/rules'
import {
  getNellBranch,
  getDaleBranch,
  VALID_NELL_INTENTS,
  VALID_DALE_INTENTS,
} from '../content/replyBranches'
import { classifyOffline } from '../game/offlineClassifier'
import type { EmailId, NellIntent, DaleIntent, HauntingLevel } from '../game/types'

// ----- API call with timeout --------------------------------

interface ClassifyResponse {
  intent: string
  flavorReply: string
}

async function classifyReply(
  character: 'nell' | 'dale',
  playerText: string,
): Promise<ClassifyResponse> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 8_000)

  try {
    const res = await fetch('/api/classify-reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ character, playerText }),
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return (await res.json()) as ClassifyResponse
  } finally {
    clearTimeout(timeoutId)
  }
}

// ----- Props ------------------------------------------------

interface ComposeReplyProps {
  emailId: EmailId
  character: 'nell' | 'dale'
}

// ----- Component --------------------------------------------

export function ComposeReply({ emailId, character }: ComposeReplyProps) {
  const { state, dispatch } = useGame()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const { playKeyClick } = useAudio()
  // Prevent double-send while awaiting API
  const inFlight = useRef(false)

  async function handleSend() {
    const trimmed = text.trim()
    if (!trimmed || inFlight.current || state.currentEnding !== 'none') return
    inFlight.current = true
    setSending(true)

    // Snapshot haunting level BEFORE any dispatches (used for first-reply check)
    const prevHauntingLevel = state.hauntingLevel

    // ----- Classify -----------------------------------------
    let intent: NellIntent | DaleIntent
    let flavorReply: string

    try {
      const result = await classifyReply(character, trimmed)

      // Validate the returned intent
      let apiIntent: NellIntent | DaleIntent | null = null
      if (character === 'nell') {
        const valid = VALID_NELL_INTENTS.includes(result.intent as NellIntent)
        apiIntent = valid ? (result.intent as NellIntent) : null
      } else {
        const valid = VALID_DALE_INTENTS.includes(result.intent as DaleIntent)
        apiIntent = valid ? (result.intent as DaleIntent) : null
      }

      if (apiIntent !== null && apiIntent !== 'OFF_TOPIC') {
        // API returned a meaningful, valid intent — use it with AI flavor text
        intent = apiIntent
        flavorReply =
          typeof result.flavorReply === 'string' && result.flavorReply.trim().length > 0
            ? result.flavorReply.trim()
            : getScriptedReply(character, intent)
      } else {
        // API returned OFF_TOPIC or an invalid intent (no key configured, model
        // unsure, etc.) — fall through to the keyword classifier so the game
        // plays correctly without an API key.
        intent = classifyOffline(character, trimmed) as NellIntent | DaleIntent
        flavorReply = getScriptedReply(character, intent)
      }
    } catch {
      // Network error, timeout, or parse failure — keyword classifier + scripted reply
      intent = classifyOffline(character, trimmed) as NellIntent | DaleIntent
      flavorReply = getScriptedReply(character, intent)
    }

    // ----- Dispatch SEND_REPLY ------------------------------
    dispatch({ type: 'SEND_REPLY', emailId, playerText: trimmed, flavorReply, character })

    // ----- First-reply side-effects (character-independent) -
    // getSideEffects only produces effects when hauntingLevel was 0
    const firstReplyEffects = getSideEffects(
      { type: 'SEND_REPLY', emailId, playerText: trimmed, flavorReply, character },
      { ...state, hauntingLevel: prevHauntingLevel },
    )
    scheduleEffects(firstReplyEffects, dispatch)

    // ----- Character-specific intent effects ----------------
    if (character === 'nell') {
      const nellEffects = getNellReplyEffects(intent as NellIntent)
      scheduleEffects(nellEffects, dispatch)
    } else {
      const daleEffects = getDaleReplyEffects(
        intent as DaleIntent,
        prevHauntingLevel as HauntingLevel,
      )
      scheduleEffects(daleEffects, dispatch)
    }

    setText('')
    inFlight.current = false
    setSending(false)
  }

  const characterLabel = character === 'nell' ? 'Nell' : 'Dale'

  return (
    <div className="compose-reply">
      <textarea
        id={`reply-${emailId}`}
        name="reply"
        className="compose-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          playKeyClick()
          // Ctrl+Enter or Cmd+Enter submits
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            void handleSend()
          }
        }}
        placeholder={`Reply to ${characterLabel}…`}
        disabled={sending || state.currentEnding !== 'none'}
        aria-label={`Reply to ${characterLabel}`}
        rows={3}
      />
      <div className="compose-actions">
        <span className="compose-hint">Ctrl+Enter to send</span>
        <button
          onClick={() => void handleSend()}
          disabled={sending || !text.trim() || state.currentEnding !== 'none'}
          aria-label={`Send reply to ${characterLabel}`}
        >
          {sending ? 'Sending…' : 'Send Reply'}
        </button>
      </div>
    </div>
  )
}

// ----- Helpers ----------------------------------------------

/** Returns the scripted reply string for a given character + intent. */
function getScriptedReply(
  character: 'nell' | 'dale',
  intent: NellIntent | DaleIntent,
): string {
  if (character === 'nell') {
    return getNellBranch(intent as NellIntent).scripted_reply
  }
  return getDaleBranch(intent as DaleIntent).scripted_reply
}

/** Executes a list of DelayedActions by scheduling setTimeout dispatches. */
function scheduleEffects(
  effects: ReturnType<typeof getSideEffects>,
  dispatch: ReturnType<typeof useGame>['dispatch'],
) {
  for (const { delayMs, action } of effects) {
    if (delayMs === 0) {
      dispatch(action)
    } else {
      setTimeout(() => dispatch(action), delayMs)
    }
  }
}
