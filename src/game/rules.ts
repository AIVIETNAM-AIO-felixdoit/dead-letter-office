// =============================================================
// Dead Letter Office — pure game rules
//
// NOTHING in this file has side-effects.
// Every function takes plain values and returns plain values.
// Components call these and then execute the returned actions.
// =============================================================

import type {
  Action,
  ClueId,
  DelayedAction,
  EmailDef,
  EmailId,
  GameState,
  HauntingLevel,
} from './types'

// ----- Email visibility -------------------------------------

/**
 * Returns the ids of emails that should be visible right now.
 * Called by components to filter ALL_EMAILS; not stored in state.
 *
 * An email is visible if:
 *   - it has already been unlocked (state.unlockedEmails), OR
 *   - its appearsAt condition is currently satisfied.
 *
 * The "trigger" condition is handled exclusively via UNLOCK_EMAIL
 * dispatches, so this function only needs to handle 'always' and
 * 'level' here — triggered ones are already in unlockedEmails by
 * the time we render.
 */
export function getUnlockedEmails(
  state: GameState,
  allEmails: EmailDef[],
): EmailId[] {
  return allEmails
    .filter((email) => {
      if (state.unlockedEmails.has(email.id)) return true
      const { appearsAt } = email
      if (appearsAt.type === 'always') return true
      if (appearsAt.type === 'level') {
        return state.hauntingLevel >= appearsAt.min
      }
      // 'trigger' — only visible once explicitly unlocked
      return false
    })
    .map((e) => e.id)
}

// ----- Haunting escalation ----------------------------------

/**
 * Returns the haunting level that should apply after the current
 * state. Used by the reducer inside LOG_CLUE to decide whether to
 * escalate to level 2.
 *
 * Level 2 is ONLY reached when BOTH clue 2 (23:47 timestamp) AND
 * clue 5 (keycard log) are found. No other condition raises it to 2.
 */
export function checkHauntingEscalation(state: GameState): HauntingLevel {
  if (
    state.hauntingLevel < 2 &&
    state.foundClues.has(2) &&
    state.foundClues.has(5)
  ) {
    return 2
  }
  return state.hauntingLevel
}

// ----- Ending condition -------------------------------------

/**
 * Ending A ("Delivered") requires:
 *   - at least 3 clues attached, AND
 *   - clue 2 (23:47 timestamp) OR clue 5 (keycard log) is included.
 *
 * Everything else is Ending B ("Return to Sender").
 */
export function endingCondition(attachedClues: ReadonlySet<ClueId>): 'A' | 'B' {
  const hasMinCount = attachedClues.size >= 3
  const hasKeyProof = attachedClues.has(2) || attachedClues.has(5)
  return hasMinCount && hasKeyProof ? 'A' : 'B'
}

// ----- Side-effects table -----------------------------------

/**
 * Returns a list of DelayedActions that a component should execute
 * AFTER dispatching the given action.
 *
 * Covers only the two character-independent triggers:
 *
 * SEND_REPLY (first ever — hauntingLevel was 0):
 *   → SET_HAUNTING(1) immediately
 *   → UNLOCK_EMAIL('e4') after 1800 ms  (MAILER-DAEMON bounce)
 *   → UNLOCK_EMAIL('e6') after 3500 ms  (Dale: "Who is this?")
 *
 * LOG_CLUE for clue 3 (X-Filter header):
 *   → UNLOCK_EMAIL('e7') after 2500 ms  (nightly backup)
 *
 * Character-specific effects are NOT handled here:
 *   - Nell intent effects → getNellReplyEffects()
 *   - Dale intent effects → getDaleReplyEffects()
 * Components must call those separately so that OFF_TOPIC never
 * unlocks e5 and Dale's branch is capped correctly.
 *
 * SET_HAUNTING(2) / ghost draft ('e8'):
 *   → handled inside the reducer directly; no delayed action needed.
 */
export function getSideEffects(
  action: Action,
  prevState: GameState,
): DelayedAction[] {
  const effects: DelayedAction[] = []

  if (action.type === 'SEND_REPLY') {
    // First-ever reply triggers haunting level 1 + daemon emails
    if (prevState.hauntingLevel === 0) {
      effects.push({ delayMs: 0,    action: { type: 'SET_HAUNTING', level: 1 } })
      effects.push({ delayMs: 1800, action: { type: 'UNLOCK_EMAIL', id: 'e4' } })
      effects.push({ delayMs: 3500, action: { type: 'UNLOCK_EMAIL', id: 'e6' } })
    }
  }

  if (action.type === 'LOG_CLUE' && action.id === 3) {
    effects.push({ delayMs: 2500, action: { type: 'UNLOCK_EMAIL', id: 'e7' } })
  }

  return effects
}

/**
 * Returns the side-effects for a Dale reply, based on the classified intent.
 * Separated from getSideEffects so components can call it cleanly.
 *
 * PLAYS_DUMB  → unlock e7 (backup email) after 2200 ms
 * ASKS_QUESTIONS → SET_HAUNTING capped at 1
 * ACCUSES     → TRIGGER_ENDING('B') immediately
 * OFF_TOPIC   → no effects
 */
export function getDaleReplyEffects(
  intent: 'PLAYS_DUMB' | 'ASKS_QUESTIONS' | 'ACCUSES' | 'OFF_TOPIC',
  currentHauntingLevel: HauntingLevel,
): DelayedAction[] {
  switch (intent) {
    case 'PLAYS_DUMB':
      return [{ delayMs: 2200, action: { type: 'UNLOCK_EMAIL', id: 'e7' } }]
    case 'ASKS_QUESTIONS': {
      // Cap at 1 — Dale's branch can never trigger level 2 alone
      const next = Math.min(1, currentHauntingLevel + 1) as HauntingLevel
      return [{ delayMs: 0, action: { type: 'SET_HAUNTING', level: next } }]
    }
    case 'ACCUSES':
      return [{ delayMs: 0, action: { type: 'TRIGGER_ENDING', ending: 'B' } }]
    case 'OFF_TOPIC':
      return []
  }
}

/**
 * Returns the side-effects for a Nell reply, based on the classified intent.
 *
 * HONEST / ASKS_ABOUT / PRETENDS_MARA → unlock e5 after 2200 ms
 * OFF_TOPIC → no effects
 */
export function getNellReplyEffects(
  intent: 'HONEST' | 'ASKS_ABOUT' | 'PRETENDS_MARA' | 'OFF_TOPIC',
): DelayedAction[] {
  if (intent === 'OFF_TOPIC') return []
  return [{ delayMs: 2200, action: { type: 'UNLOCK_EMAIL', id: 'e5' } }]
}
