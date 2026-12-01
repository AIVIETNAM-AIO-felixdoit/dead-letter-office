// =============================================================
// Dead Letter Office — pure reducer
//
// No side-effects. No async. No DOM access.
// Every case returns a new state object (or the same one when
// the action has no effect), never mutates the existing state.
// =============================================================

import { checkHauntingEscalation, endingCondition } from './rules'
import type { Action, EmailId, GameState, ReplyThread } from './types'

// ----- Initial state ----------------------------------------

/** The three emails visible from the very start (haunting level 0). */
const INITIAL_UNLOCKED: ReadonlySet<EmailId> = new Set<EmailId>(['e1', 'e2', 'e3'])

export const initialState: GameState = {
  playerHandle:    '',
  booted:          false,
  hauntingLevel:   0,
  unlockedEmails:  INITIAL_UNLOCKED,
  readEmails:      new Set(),
  foundClues:      new Set(),
  repliesSent:     {},
  attachedClues:   new Set(),
  currentEnding:   'none',
  selectedEmailId: null,
  activeFolder:    'inbox',
  showRawHeaders:  false,
}

// ----- Helpers ----------------------------------------------

/** Immutably add a value to a ReadonlySet, returning a new Set. */
function setAdd<T>(s: ReadonlySet<T>, value: T): ReadonlySet<T> {
  if (s.has(value)) return s          // no-op — same reference
  return new Set([...s, value])
}

/** Immutably toggle a value in a ReadonlySet. */
function setToggle<T>(s: ReadonlySet<T>, value: T): ReadonlySet<T> {
  if (s.has(value)) {
    const next = new Set(s)
    next.delete(value)
    return next
  }
  return new Set([...s, value])
}

// ----- Reducer ----------------------------------------------

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {

    // ---- Boot sequence -------------------------------------

    case 'SET_HANDLE':
      return { ...state, playerHandle: action.handle }

    case 'BOOT_COMPLETE':
      return { ...state, booted: true }

    // ---- Navigation ----------------------------------------

    case 'SELECT_EMAIL':
      return {
        ...state,
        selectedEmailId: action.id,
        readEmails:      setAdd(state.readEmails, action.id),
        showRawHeaders:  false,
      }

    case 'TOGGLE_RAW_HEADERS':
      return { ...state, showRawHeaders: !state.showRawHeaders }

    case 'SET_FOLDER':
      return {
        ...state,
        activeFolder:    action.folder,
        selectedEmailId: null,
        showRawHeaders:  false,
      }

    // ---- Email unlocking -----------------------------------

    case 'UNLOCK_EMAIL': {
      // The ghost draft may only appear once haunting level 2 is reached.
      if (action.id === 'e8' && state.hauntingLevel < 2) return state
      return {
        ...state,
        unlockedEmails: setAdd(state.unlockedEmails, action.id),
      }
    }

    // ---- Clue logging & haunting escalation ----------------

    case 'LOG_CLUE': {
      // No-op if already found
      if (state.foundClues.has(action.id)) return state

      const nextFoundClues = setAdd(state.foundClues, action.id)

      // Check whether adding this clue escalates haunting to level 2.
      // We pass a temporary state slice so checkHauntingEscalation sees
      // the *updated* foundClues.
      const tempState: GameState = { ...state, foundClues: nextFoundClues }
      const escalatedLevel = checkHauntingEscalation(tempState)

      if (escalatedLevel > state.hauntingLevel) {
        // Apply haunting escalation inline (same as SET_HAUNTING(2)):
        // unlock the ghost draft automatically.
        return {
          ...state,
          foundClues:     nextFoundClues,
          hauntingLevel:  escalatedLevel,
          unlockedEmails: setAdd(state.unlockedEmails, 'e8'),
        }
      }

      return { ...state, foundClues: nextFoundClues }
    }

    // ---- Haunting level ------------------------------------

    case 'SET_HAUNTING': {
      // Level can only increase
      if (action.level <= state.hauntingLevel) return state
      // Level 2 requires both the 23:47 header (clue 2) and keycard log (clue 5)
      if (action.level === 2 && !(state.foundClues.has(2) && state.foundClues.has(5))) {
        return state
      }

      const nextUnlocked =
        action.level === 2
          ? setAdd(state.unlockedEmails, 'e8')  // ghost draft appears
          : state.unlockedEmails

      return {
        ...state,
        hauntingLevel:  action.level,
        unlockedEmails: nextUnlocked,
      }
    }

    // ---- Replies -------------------------------------------

    case 'SEND_REPLY': {
      const existing: ReplyThread[] = state.repliesSent[action.emailId] ?? []
      const playerEntry: ReplyThread = {
        sender: state.playerHandle || 'You',
        text:   action.playerText,
      }
      const characterName = action.character === 'nell' ? 'Nell Vance' : 'Dale Whitcomb'
      const replyEntry: ReplyThread = {
        sender: characterName,
        text:   action.flavorReply,
      }
      return {
        ...state,
        repliesSent: {
          ...state.repliesSent,
          [action.emailId]: [...existing, playerEntry, replyEntry],
        },
      }
    }

    // ---- Ghost draft evidence ------------------------------

    case 'TOGGLE_ATTACHED_CLUE':
      // Evidence is locked once an ending has fired.
      if (state.currentEnding !== 'none') return state
      return {
        ...state,
        attachedClues: setToggle(state.attachedClues, action.clueId),
      }

    // ---- Endings -------------------------------------------

    case 'TRIGGER_ENDING': {
      // Ending A needs enough evidence; otherwise the send fails into Ending B.
      const ending =
        action.ending === 'A' ? endingCondition(state.attachedClues) : action.ending
      return { ...state, currentEnding: ending }
    }

    // ---- Reset ---------------------------------------------

    case 'RESET':
      return { ...initialState }

    default:
      return state
  }
}
