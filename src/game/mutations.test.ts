import { describe, it, expect } from 'vitest'
import { reducer, initialState } from './reducer'
import { getUnlockedEmails } from './rules'
import { ALL_EMAILS } from '../content/emails'
import type { GameState } from './types'

// =============================================================
// mutations.test.ts — email body mutations and delayed-unlock
// =============================================================

// ----- Helpers ----------------------------------------------

/** Apply a sequence of actions to initialState and return the final state. */
function applyActions(actions: Parameters<typeof reducer>[1][]): GameState {
  return actions.reduce((s, a) => reducer(s, a), initialState)
}

/** Returns the body text for an email at the current haunting level. */
function bodyOf(state: GameState, emailId: string): string {
  const email = ALL_EMAILS.find((e) => e.id === emailId)
  if (!email) throw new Error(`email ${emailId} not found`)
  return email.body[state.hauntingLevel]
}

// ----- Email body mutation tests ----------------------------

describe('email body mutations', () => {

  // ---- Email 1 (sysop) ----

  it('e1: level 0 body contains recovery report text', () => {
    expect(bodyOf(initialState, 'e1')).toContain('1 account recovered')
  })

  it('e1: level 1 body is identical to level 0', () => {
    const s = applyActions([{ type: 'SET_HAUNTING', level: 1 }])
    expect(bodyOf(s, 'e1')).toContain('1 account recovered')
    expect(bodyOf(s, 'e1')).not.toContain('trapped')
  })

  it('e1: level 2 body replaces to "1 account trapped"', () => {
    const s = applyActions([
      { type: 'LOG_CLUE', id: 2 },
      { type: 'LOG_CLUE', id: 5 },
    ])
    expect(s.hauntingLevel).toBe(2)
    expect(bodyOf(s, 'e1')).toContain('trapped')
    expect(bodyOf(s, 'e1')).not.toContain('Tip:')
  })

  // ---- Email 3 (Dale memorial) ----

  it('e3: level 0 body has plain "tragic accident" with no sentinel', () => {
    const body = bodyOf(initialState, 'e3')
    expect(body).toContain('tragic accident')
    expect(body).not.toContain('~~')
  })

  it('e3: level 1 body has ~~accident~~ sentinel', () => {
    const s = applyActions([{ type: 'SET_HAUNTING', level: 1 }])
    expect(bodyOf(s, 'e3')).toContain('~~accident~~')
  })

  it('e3: level 2 body has ~~accident~~ AND the extra last line', () => {
    const s = applyActions([
      { type: 'LOG_CLUE', id: 2 },
      { type: 'LOG_CLUE', id: 5 },
    ])
    const body = bodyOf(s, 'e3')
    expect(body).toContain('~~accident~~')
    expect(body).toContain('she should never have read the logs.')
  })

  // ---- Email 4 (MAILER-DAEMON) ----

  it('e4: level 0 body contains the corrupted police message', () => {
    const email = ALL_EMAILS.find((e) => e.id === 'e4')!
    expect(email.body[0]).toContain('police@hollowbrook.gov')
    expect(email.body[0]).toContain('message truncated')
  })

  it('e4: level 1 body is identical to level 0', () => {
    const email = ALL_EMAILS.find((e) => e.id === 'e4')!
    expect(email.body[1]).toBe(email.body[0])
  })

  it('e4: level 2 body replaces entirely to the help message', () => {
    const email = ALL_EMAILS.find((e) => e.id === 'e4')!
    expect(email.body[2]).toBe('I TRIED TO SEND IT. HE BLOCKED THE PORT. HELP ME.')
  })

  // ---- Email 2 (Nell / polaroid) ----
  // The polaroid mutation (Mara facing camera at level 2) is a canvas change
  // handled by AttachmentViewer at render time — the email body text is unchanged.

  it('e2: body text is identical across all haunting levels', () => {
    const email = ALL_EMAILS.find((e) => e.id === 'e2')!
    expect(email.body[0]).toBe(email.body[1])
    expect(email.body[1]).toBe(email.body[2])
  })
})

// ----- Delayed-unlock tests ---------------------------------

describe('e4 and e6 delayed unlock', () => {

  it('e4 is NOT visible at level 0', () => {
    const visible = getUnlockedEmails(initialState, ALL_EMAILS)
    expect(visible).not.toContain('e4')
  })

  it('e6 is NOT visible at level 0', () => {
    const visible = getUnlockedEmails(initialState, ALL_EMAILS)
    expect(visible).not.toContain('e6')
  })

  it('e4 is NOT visible immediately when haunting reaches level 1', () => {
    // Simulates the state right at the moment SET_HAUNTING(1) fires,
    // before the 1800 ms UNLOCK_EMAIL('e4') setTimeout resolves.
    const s = applyActions([{ type: 'SET_HAUNTING', level: 1 }])
    expect(s.hauntingLevel).toBe(1)
    expect(getUnlockedEmails(s, ALL_EMAILS)).not.toContain('e4')
  })

  it('e6 is NOT visible immediately when haunting reaches level 1', () => {
    const s = applyActions([{ type: 'SET_HAUNTING', level: 1 }])
    expect(getUnlockedEmails(s, ALL_EMAILS)).not.toContain('e6')
  })

  it('e4 appears only after UNLOCK_EMAIL("e4") is dispatched', () => {
    const s = applyActions([
      { type: 'SET_HAUNTING', level: 1 },
      { type: 'UNLOCK_EMAIL', id: 'e4' },
    ])
    expect(getUnlockedEmails(s, ALL_EMAILS)).toContain('e4')
  })

  it('e6 appears only after UNLOCK_EMAIL("e6") is dispatched', () => {
    const s = applyActions([
      { type: 'SET_HAUNTING', level: 1 },
      { type: 'UNLOCK_EMAIL', id: 'e6' },
    ])
    expect(getUnlockedEmails(s, ALL_EMAILS)).toContain('e6')
  })

  it('e4 is visible even if UNLOCK_EMAIL fires before SET_HAUNTING', () => {
    const s = applyActions([{ type: 'UNLOCK_EMAIL', id: 'e4' }])
    expect(getUnlockedEmails(s, ALL_EMAILS)).toContain('e4')
  })
})

// ----- Ghost draft (e8) escalation tests --------------------

describe('e8 ghost draft delayed unlock', () => {

  it('e8 is NOT visible at level 0', () => {
    expect(getUnlockedEmails(initialState, ALL_EMAILS)).not.toContain('e8')
  })

  it('e8 is NOT visible at level 1', () => {
    const s = applyActions([{ type: 'SET_HAUNTING', level: 1 }])
    expect(getUnlockedEmails(s, ALL_EMAILS)).not.toContain('e8')
  })

  it('e8 appears when haunting escalates to level 2 via LOG_CLUE (clues 2+5)', () => {
    const s = applyActions([
      { type: 'LOG_CLUE', id: 2 },
      { type: 'LOG_CLUE', id: 5 },
    ])
    expect(s.hauntingLevel).toBe(2)
    expect(s.unlockedEmails.has('e8')).toBe(true)
    expect(getUnlockedEmails(s, ALL_EMAILS)).toContain('e8')
  })

  it('e8 does NOT appear if only clue 2 is found', () => {
    const s = applyActions([
      { type: 'SET_HAUNTING', level: 1 },
      { type: 'LOG_CLUE', id: 2 },
    ])
    expect(s.hauntingLevel).toBe(1)
    expect(s.unlockedEmails.has('e8')).toBe(false)
  })

  it('e8 does NOT appear if only clue 5 is found', () => {
    const s = applyActions([
      { type: 'SET_HAUNTING', level: 1 },
      { type: 'LOG_CLUE', id: 5 },
    ])
    expect(s.hauntingLevel).toBe(1)
    expect(s.unlockedEmails.has('e8')).toBe(false)
  })

  it('SET_HAUNTING(2) without clues 2+5 is blocked by the reducer', () => {
    const s = applyActions([{ type: 'SET_HAUNTING', level: 2 }])
    expect(s.hauntingLevel).toBe(0)
    expect(s.unlockedEmails.has('e8')).toBe(false)
  })
})

// ----- getUnlockedEmails baseline ----------------------------

describe('getUnlockedEmails baseline', () => {

  it('level 0: only e1, e2, e3 are visible', () => {
    const visible = getUnlockedEmails(initialState, ALL_EMAILS)
    expect(visible.sort()).toEqual(['e1', 'e2', 'e3'])
  })

  it('level 1 alone (no UNLOCK_EMAIL): still only e1, e2, e3', () => {
    const s = applyActions([{ type: 'SET_HAUNTING', level: 1 }])
    const visible = getUnlockedEmails(s, ALL_EMAILS)
    expect(visible.sort()).toEqual(['e1', 'e2', 'e3'])
  })

  it('after UNLOCK_EMAIL e4+e6: visible set includes both', () => {
    const s = applyActions([
      { type: 'SET_HAUNTING', level: 1 },
      { type: 'UNLOCK_EMAIL', id: 'e4' },
      { type: 'UNLOCK_EMAIL', id: 'e6' },
    ])
    const visible = getUnlockedEmails(s, ALL_EMAILS)
    expect(visible).toContain('e4')
    expect(visible).toContain('e6')
    expect(visible).not.toContain('e8')
  })
})

// ----- +1 unread count oddity (level 0) ---------------------

describe('+1 unread count oddity at haunting level 0', () => {

  /** Mirrors FolderList: count unlocked inbox emails not yet read. */
  function countInboxUnread(state: GameState): number {
    const visibleIds = new Set(getUnlockedEmails(state, ALL_EMAILS))
    return ALL_EMAILS.filter(
      (e) => e.folder === 'inbox' && visibleIds.has(e.id) && !state.readEmails.has(e.id),
    ).length
  }

  it('at level 0 with nothing read, raw inbox unread count is 3', () => {
    expect(countInboxUnread(initialState)).toBe(3)
  })

  it('the displayed badge adds +1 at level 0, showing 4', () => {
    const raw = countInboxUnread(initialState)
    const displayed = initialState.hauntingLevel === 0 ? raw + 1 : raw
    expect(displayed).toBe(4)
  })

  it('at level 1 the badge shows the accurate count (no phantom +1)', () => {
    const s = applyActions([{ type: 'SET_HAUNTING', level: 1 }])
    const raw = countInboxUnread(s)
    const displayed = s.hauntingLevel === 0 ? raw + 1 : raw
    expect(displayed).toBe(raw)
  })

  it('reading e1 drops the raw unread count by 1', () => {
    const s = applyActions([{ type: 'SELECT_EMAIL', id: 'e1' }])
    expect(countInboxUnread(s)).toBe(2)
  })

  it('e8 (drafts folder) is never counted in inbox unread', () => {
    const s = applyActions([
      { type: 'LOG_CLUE', id: 2 },
      { type: 'LOG_CLUE', id: 5 },
    ])
    expect(s.unlockedEmails.has('e8')).toBe(true)
    expect(ALL_EMAILS.find((e) => e.id === 'e8')!.folder).toBe('drafts')
    expect(countInboxUnread(s)).toBe(3)
  })
})
