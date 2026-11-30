// =============================================================
// Dead Letter Office — scripted reply branches
// Source of truth: STORY.md §Reply branching + content/EMAILS.md
// Scripted replies are verbatim from content/EMAILS.md.
//
// The AI classifier returns one of these intents and may add
// 1–2 lines of in-character flavor, but the intent and its
// game effect always come from this table (REQ-10.2).
//
// The OFF_TOPIC scripted reply is also the offline fallback
// returned when the API call fails (REQ-9.3, REQ-10.4).
// =============================================================

import type { NellIntent, DaleIntent } from '../game/types'

// ----- Shared types -----------------------------------------

export interface NellBranch {
  intent: NellIntent
  /** Scripted reply shown in the thread. AI may add flavor on top. */
  scripted_reply: string
  /**
   * Side-effects (executed by ComposeReply, not the reducer).
   * 'spawn_e5'  → schedule UNLOCK_EMAIL('e5') after 2200 ms
   * 'none'      → no extra effect
   */
  triggers: 'spawn_e5' | 'none'
}

export interface DaleBranch {
  intent: DaleIntent
  scripted_reply: string
  /**
   * 'spawn_e7'   → schedule UNLOCK_EMAIL('e7') after 2200 ms
   * 'haunting+1' → SET_HAUNTING(min(1, current+1))
   * 'ending_b'   → TRIGGER_ENDING('B')
   * 'none'       → no extra effect
   */
  triggers: 'spawn_e7' | 'haunting+1' | 'ending_b' | 'none'
}

// ----- Nell branches ----------------------------------------

export const NELL_BRANCHES: NellBranch[] = [
  {
    intent: 'HONEST',
    scripted_reply:
      "...you're not her. i knew that. i think i knew that. thank you for telling me the truth. nobody else has. wait. i need to check something at her house.",
    triggers: 'spawn_e5',
  },
  {
    intent: 'ASKS_ABOUT',
    scripted_reply:
      "dale owns hollowbrook. mara said he was 'friendly in a way that makes your skin crawl.' she'd been staying late all week. she wouldn't tell me why. hold on, i want to look through her things.",
    triggers: 'spawn_e5',
  },
  {
    intent: 'PRETENDS_MARA',
    scripted_reply:
      "...mara never called me nell. she called me nellie bean. who is this. ...i don't care. if you're in her account then you can help her. give me a minute.",
    triggers: 'spawn_e5',
  },
  {
    intent: 'OFF_TOPIC',
    scripted_reply:
      "i don't understand... are you someone who knew her? if you know anything about mara, please. anything.",
    triggers: 'none',
  },
]

// ----- Dale branches ----------------------------------------

export const DALE_BRANCHES: DaleBranch[] = [
  {
    intent: 'PLAYS_DUMB',
    scripted_reply:
      "Wonderful, thank you so much for understanding! I've gone ahead and cleared the old backup list as well, so you won't get any more automated mail. Best, Dale :)",
    triggers: 'spawn_e7',
  },
  {
    intent: 'ASKS_QUESTIONS',
    scripted_reply:
      "I'm not sure why you'd want to dig into a closed account. Some questions don't have happy answers. I'd delete it. Best, Dale",
    triggers: 'haunting+1',
  },
  {
    intent: 'ACCUSES',
    scripted_reply:
      "I'm afraid I can't let that happen. Best, Dale :)",
    triggers: 'ending_b',
  },
  {
    intent: 'OFF_TOPIC',
    scripted_reply:
      "Thanks for reaching out to Hollowbrook Online! For account questions, please call our support line during business hours. Best, Dale :)",
    triggers: 'none',
  },
]

// ----- Lookup helpers ---------------------------------------

/** Returns the branch for a Nell intent (falls back to OFF_TOPIC). */
export function getNellBranch(intent: NellIntent): NellBranch {
  return (
    NELL_BRANCHES.find((b) => b.intent === intent) ??
    // Safety: should never happen if intent is validated upstream
    NELL_BRANCHES.find((b) => b.intent === 'OFF_TOPIC')!
  )
}

/** Returns the branch for a Dale intent (falls back to OFF_TOPIC). */
export function getDaleBranch(intent: DaleIntent): DaleBranch {
  return (
    DALE_BRANCHES.find((b) => b.intent === intent) ??
    DALE_BRANCHES.find((b) => b.intent === 'OFF_TOPIC')!
  )
}

/** Valid intent values, used by the serverless function to validate AI output. */
export const VALID_NELL_INTENTS: NellIntent[] = [
  'HONEST',
  'ASKS_ABOUT',
  'PRETENDS_MARA',
  'OFF_TOPIC',
]

export const VALID_DALE_INTENTS: DaleIntent[] = [
  'PLAYS_DUMB',
  'ASKS_QUESTIONS',
  'ACCUSES',
  'OFF_TOPIC',
]
