import { describe, it, expect } from 'vitest'
import { classifyOffline, classifyNell, classifyDale } from './offlineClassifier'

// =============================================================
// offlineClassifier unit tests
// =============================================================

// ----- Dale -------------------------------------------------

describe('classifyDale', () => {

  // ACCUSES (highest priority)
  it('detects fire', ()        => expect(classifyDale('there was a fire')).toBe('ACCUSES'))
  it('detects murder', ()      => expect(classifyDale('you murdered her')).toBe('ACCUSES'))
  it('detects killed', ()      => expect(classifyDale('you killed Mara')).toBe('ACCUSES'))
  it('detects locked', ()      => expect(classifyDale('you locked the door')).toBe('ACCUSES'))
  it('detects arson', ()       => expect(classifyDale('this was arson')).toBe('ACCUSES'))
  it('detects blackmail', ()   => expect(classifyDale('blackmail is a crime')).toBe('ACCUSES'))
  it('detects 23:40', ()       => expect(classifyDale('the log shows 23:40')).toBe('ACCUSES'))
  it('detects 23:47', ()       => expect(classifyDale('you wrote this at 23:47')).toBe('ACCUSES'))
  it('detects police', ()      => expect(classifyDale('I called the police')).toBe('ACCUSES'))

  // ACCUSES wins over PLAYS_DUMB keywords in the same message
  it('ACCUSES beats PLAYS_DUMB', () =>
    expect(classifyDale('sure, but you locked her in')).toBe('ACCUSES'))

  // PLAYS_DUMB
  it('detects ok',         ()  => expect(classifyDale('ok')).toBe('PLAYS_DUMB'))
  it('detects okay',       ()  => expect(classifyDale('okay I will')).toBe('PLAYS_DUMB'))
  it('detects sure',       ()  => expect(classifyDale("sure, I'll delete it")).toBe('PLAYS_DUMB'))
  it('detects sorry',      ()  => expect(classifyDale('sorry for the trouble')).toBe('PLAYS_DUMB'))
  it('detects delete',     ()  => expect(classifyDale('I will delete it now')).toBe('PLAYS_DUMB'))
  it('detects will do',    ()  => expect(classifyDale('will do!')).toBe('PLAYS_DUMB'))
  it('detects my mistake', ()  => expect(classifyDale('my mistake')).toBe('PLAYS_DUMB'))

  // ASKS_QUESTIONS
  it('detects question mark', () =>
    expect(classifyDale('what do you mean?')).toBe('ASKS_QUESTIONS'))
  it('detects who',  () => expect(classifyDale('who are you')).toBe('ASKS_QUESTIONS'))
  it('detects what', () => expect(classifyDale('what is this')).toBe('ASKS_QUESTIONS'))
  it('detects why',  () => expect(classifyDale('why did you email me')).toBe('ASKS_QUESTIONS'))
  it('detects how',  () => expect(classifyDale('how did you find this')).toBe('ASKS_QUESTIONS'))

  // ASKS_QUESTIONS does NOT trigger when ACCUSES keywords present
  it('ACCUSES beats ASKS_QUESTIONS', () =>
    expect(classifyDale('why did you murder her?')).toBe('ACCUSES'))

  // OFF_TOPIC
  it('returns OFF_TOPIC for unrelated text', () =>
    expect(classifyDale('hello there')).toBe('OFF_TOPIC'))
  it('returns OFF_TOPIC for empty string', () =>
    expect(classifyDale('')).toBe('OFF_TOPIC'))
})

// ----- Nell -------------------------------------------------

describe('classifyNell', () => {

  // HONEST
  it('detects not mara',    () => expect(classifyNell("I'm not mara")).toBe('HONEST'))
  it('detects im not',      () => expect(classifyNell("im not her")).toBe('HONEST'))
  it("detects i'm not",     () => expect(classifyNell("i'm not mara")).toBe('HONEST'))
  it('detects i found',     () => expect(classifyNell('i found this drive')).toBe('HONEST'))
  it('detects recovered',   () => expect(classifyNell('i recovered the account')).toBe('HONEST'))
  it('detects hard drive',  () => expect(classifyNell('i have her hard drive')).toBe('HONEST'))
  it('detects server',      () => expect(classifyNell('i booted the server')).toBe('HONEST'))

  // PRETENDS_MARA
  it("detects it's me",     () => expect(classifyNell("it's me, nell")).toBe('PRETENDS_MARA'))
  it("detects i'm mara",    () => expect(classifyNell("i'm mara")).toBe('PRETENDS_MARA'))
  it('detects this is mara',() => expect(classifyNell('this is mara')).toBe('PRETENDS_MARA'))
  it('detects nellie',      () => expect(classifyNell('nellie, is that you?')).toBe('PRETENDS_MARA'))

  // HONEST wins over PRETENDS_MARA when both present
  it('HONEST beats PRETENDS_MARA', () =>
    expect(classifyNell("i'm not mara but this is mara's account")).toBe('HONEST'))

  // ASKS_ABOUT
  it('detects mara',         () => expect(classifyNell('what happened to mara')).toBe('ASKS_ABOUT'))
  it('detects dale',         () => expect(classifyNell('who is dale')).toBe('ASKS_ABOUT'))
  it('detects what happened',() => expect(classifyNell('what happened')).toBe('ASKS_ABOUT'))
  it('detects tell me',      () => expect(classifyNell('tell me more')).toBe('ASKS_ABOUT'))
  it('detects question mark',() => expect(classifyNell('are you there?')).toBe('ASKS_ABOUT'))

  // OFF_TOPIC
  it('returns OFF_TOPIC for unrelated text', () =>
    expect(classifyNell('the weather is nice')).toBe('OFF_TOPIC'))
  it('returns OFF_TOPIC for empty string', () =>
    expect(classifyNell('')).toBe('OFF_TOPIC'))
})

// ----- classifyOffline unified entry point ------------------

describe('classifyOffline', () => {
  it('routes nell correctly', () =>
    expect(classifyOffline('nell', 'i found the server')).toBe('HONEST'))
  it('routes dale correctly', () =>
    expect(classifyOffline('dale', 'you locked the door')).toBe('ACCUSES'))
  it('is case-insensitive for nell', () =>
    expect(classifyOffline('nell', 'I FOUND THE HARD DRIVE')).toBe('HONEST'))
  it('is case-insensitive for dale', () =>
    expect(classifyOffline('dale', 'SURE I WILL DELETE IT')).toBe('PLAYS_DUMB'))
})
