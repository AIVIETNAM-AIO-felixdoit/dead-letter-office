// =============================================================
// Property-based tests for the game reducer (T-16, REQ-20.2).
// Random but structurally valid action sequences are folded
// through the reducer from initialState.
// =============================================================
import { describe, expect, it } from 'vitest'
import * as fc from 'fast-check'
import { initialState, reducer } from './reducer'
import type { Action, ClueId, EmailId, GameState, HauntingLevel } from './types'

// ----- Arbitraries ------------------------------------------

const emailId = fc.constantFrom<EmailId>('e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8')
const clueId = fc.constantFrom<ClueId>(1, 2, 3, 4, 5, 6)
const level = fc.constantFrom<HauntingLevel>(0, 1, 2)
const folder = fc.constantFrom<'inbox' | 'drafts' | 'sent'>('inbox', 'drafts', 'sent')
const ending = fc.constantFrom<'A' | 'B'>('A', 'B')
const character = fc.constantFrom<'nell' | 'dale'>('nell', 'dale')

/** Every action type except RESET (which legitimately returns to level 0). */
const nonResetAction: fc.Arbitrary<Action> = fc.oneof(
  fc.string({ maxLength: 20 }).map((handle): Action => ({ type: 'SET_HANDLE', handle })),
  fc.constant<Action>({ type: 'BOOT_COMPLETE' }),
  emailId.map((id): Action => ({ type: 'SELECT_EMAIL', id })),
  fc.constant<Action>({ type: 'TOGGLE_RAW_HEADERS' }),
  emailId.map((id): Action => ({ type: 'UNLOCK_EMAIL', id })),
  clueId.map((id): Action => ({ type: 'LOG_CLUE', id })),
  folder.map((f): Action => ({ type: 'SET_FOLDER', folder: f })),
  level.map((l): Action => ({ type: 'SET_HAUNTING', level: l })),
  fc
    .record({
      emailId,
      playerText: fc.string({ maxLength: 40 }),
      flavorReply: fc.string({ maxLength: 40 }),
      character,
    })
    .map((r): Action => ({ type: 'SEND_REPLY', ...r })),
  clueId.map((c): Action => ({ type: 'TOGGLE_ATTACHED_CLUE', clueId: c })),
  ending.map((e): Action => ({ type: 'TRIGGER_ENDING', ending: e })),
)

const anyAction: fc.Arbitrary<Action> = fc.oneof(
  { weight: 12, arbitrary: nonResetAction },
  { weight: 1, arbitrary: fc.constant<Action>({ type: 'RESET' }) },
)

const sequence = (arb: fc.Arbitrary<Action>) => fc.array(arb, { maxLength: 60 })

/** Fold actions through the reducer, returning every intermediate state. */
function fold(actions: Action[]): GameState[] {
  const states: GameState[] = [initialState]
  for (const a of actions) states.push(reducer(states[states.length - 1], a))
  return states
}

const RUNS = { numRuns: 500 }

// ----- Properties -------------------------------------------

describe('game reducer properties', () => {
  it('haunting level never decreases (sequences without Ending A)', () => {
    fc.assert(
      fc.property(sequence(nonResetAction), (actions) => {
        fc.pre(!actions.some((a) => a.type === 'TRIGGER_ENDING' && a.ending === 'A'))
        const levels = fold(actions).map((s) => s.hauntingLevel)
        for (let i = 1; i < levels.length; i++) {
          expect(levels[i]).toBeGreaterThanOrEqual(levels[i - 1])
        }
      }),
      RUNS,
    )
  })

  it('level 2 implies clues 2 and 5 are found', () => {
    fc.assert(
      fc.property(sequence(anyAction), (actions) => {
        for (const s of fold(actions)) {
          if (s.hauntingLevel === 2) {
            expect(s.foundClues.has(2)).toBe(true)
            expect(s.foundClues.has(5)).toBe(true)
          }
        }
      }),
      RUNS,
    )
  })

  it('Ending A implies 3+ attached clues including clue 2 or 5', () => {
    fc.assert(
      fc.property(sequence(anyAction), (actions) => {
        for (const s of fold(actions)) {
          if (s.currentEnding === 'A') {
            expect(s.attachedClues.size).toBeGreaterThanOrEqual(3)
            expect(s.attachedClues.has(2) || s.attachedClues.has(5)).toBe(true)
          }
        }
      }),
      RUNS,
    )
  })

  it('ghost draft (e8) is never unlocked below level 2', () => {
    fc.assert(
      fc.property(sequence(anyAction), (actions) => {
        for (const s of fold(actions)) {
          if (s.unlockedEmails.has('e8')) {
            expect(s.hauntingLevel).toBeGreaterThanOrEqual(2)
          }
        }
      }),
      RUNS,
    )
  })

  it('evidence can be attached before an ending and is locked after it', () => {
    const toggle = (s: GameState, c: ClueId) => reducer(s, { type: 'TOGGLE_ATTACHED_CLUE', clueId: c })
    let s = ([2, 3, 5] as ClueId[]).reduce<GameState>(toggle, initialState)
    expect([...s.attachedClues].sort()).toEqual([2, 3, 5])
    s = reducer(s, { type: 'TRIGGER_ENDING', ending: 'A' })
    expect(s.currentEnding).toBe('A')
    expect(toggle(s, 2).attachedClues.has(2)).toBe(true)
  })
})
