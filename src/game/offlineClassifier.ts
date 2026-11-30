// =============================================================
// offlineClassifier — keyword-based intent classifier.
//
// Used by ComposeReply when:
//   (a) the /api/classify-reply call fails or times out, OR
//   (b) the API returns OFF_TOPIC (no key configured).
//
// Pure function: no side-effects, no imports from React or state.
// =============================================================

import type { NellIntent, DaleIntent } from './types'

// ----- Helpers ----------------------------------------------

/** Returns true if any of the phrases appear in the lowercased text. */
function has(text: string, phrases: string[]): boolean {
  return phrases.some((p) => text.includes(p))
}

// ----- Dale classifier --------------------------------------

/**
 * Keyword rules for Dale replies, applied in priority order:
 *
 *  1. ACCUSES   — explicit accusation keywords (checked first)
 *  2. PLAYS_DUMB — compliance / agreement keywords
 *  3. ASKS_QUESTIONS — question mark or interrogative words
 *  4. OFF_TOPIC  — everything else
 */
export function classifyDale(text: string): DaleIntent {
  const t = text.toLowerCase()

  if (
    has(t, [
      'fire', 'murder', 'killed', 'locked', 'arson',
      'blackmail', '23:40', '23:47', 'police',
    ])
  ) {
    return 'ACCUSES'
  }

  if (
    has(t, [
      'ok', 'okay', 'sure', 'sorry', 'delete', 'will do', 'my mistake',
    ])
  ) {
    return 'PLAYS_DUMB'
  }

  if (t.includes('?') || has(t, ['who', 'what', 'why', 'how'])) {
    return 'ASKS_QUESTIONS'
  }

  return 'OFF_TOPIC'
}

// ----- Nell classifier --------------------------------------

/**
 * Keyword rules for Nell replies, applied in priority order:
 *
 *  1. HONEST        — player reveals they found the account
 *  2. PRETENDS_MARA — player claims to be Mara
 *  3. ASKS_ABOUT    — asks about Mara, Dale, or events
 *  4. OFF_TOPIC     — everything else
 */
export function classifyNell(text: string): NellIntent {
  const t = text.toLowerCase()

  if (
    has(t, [
      "not mara", "i'm not", "i am not", "im not",
      'i found', 'recovered', 'hard drive', 'server',
    ])
  ) {
    return 'HONEST'
  }

  if (
    has(t, [
      "it's me", "its me", "i'm mara", "im mara",
      'this is mara', 'nellie',
    ])
  ) {
    return 'PRETENDS_MARA'
  }

  if (
    t.includes('?') ||
    has(t, ['mara', 'dale', 'what happened', 'tell me'])
  ) {
    return 'ASKS_ABOUT'
  }

  return 'OFF_TOPIC'
}

// ----- Unified entry point ----------------------------------

/** Returns the best-matching intent for the given character and player text. */
export function classifyOffline(
  character: 'nell' | 'dale',
  text: string,
): NellIntent | DaleIntent {
  return character === 'nell' ? classifyNell(text) : classifyDale(text)
}
