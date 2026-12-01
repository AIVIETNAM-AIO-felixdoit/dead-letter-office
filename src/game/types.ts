// =============================================================
// Dead Letter Office — shared TypeScript types
// All game data flows through these types. No logic lives here.
// =============================================================

// ----- Primitive IDs ----------------------------------------

/** The 8 email identifiers used throughout the game. */
export type EmailId = 'e1' | 'e2' | 'e3' | 'e4' | 'e5' | 'e6' | 'e7' | 'e8'

/** The 6 clue identifiers, numbered 1–6 as in STORY.md. */
export type ClueId = 1 | 2 | 3 | 4 | 5 | 6

/** The three haunting states: 0 = Quiet, 1 = Stirring, 2 = Possessed. */
export type HauntingLevel = 0 | 1 | 2

// ----- Email unlock conditions ------------------------------

/**
 * Discriminated union describing when an email becomes visible.
 * Evaluated by rules.ts — not stored in runtime state.
 */
export type UnlockCondition =
  | { type: 'always' }
  | { type: 'level'; min: HauntingLevel }
  | { type: 'trigger'; event: GameEventName }

/**
 * Named events that can unlock emails.
 * Emitted by getSideEffects() and consumed by components.
 */
export type GameEventName =
  | 'REPLY_SENT_TO_NELL'
  | 'REPLY_SENT_TO_DALE'
  | 'HEADER_CLUE_3_FOUND'   // viewing raw headers on e4 triggers e7
  | 'FIRST_REPLY_SENT'      // e4 (MAILER-DAEMON) and e6 (Dale notice) arrive via timed UNLOCK_EMAIL

// ----- Content types (declared here, implemented in src/content/) ---

export interface AttachmentDef {
  filename: string
  type: 'polaroid' | 'text'
  grantsClue: ClueId
  /** Present only when type === 'text'. */
  text?: string
}

export interface EmailDef {
  id: EmailId
  folder: 'inbox' | 'drafts'
  from: string
  subject: string
  date: string
  rawHeaders: string
  /** Body text at each haunting level. */
  body: Record<HauntingLevel, string>
  attachment?: AttachmentDef
  /** Viewing raw headers on this email logs this clue. */
  grantsHeaderClue?: ClueId
  /** Present for emails the player can reply to. */
  character?: 'nell' | 'dale'
  isGhostDraft?: boolean
  appearsAt: UnlockCondition
}

export interface ClueDef {
  id: ClueId
  title: string
  source: string
  description: string
}

// ----- Reply intents ----------------------------------------

/** All valid intents the AI classifier may return for Nell. */
export type NellIntent = 'HONEST' | 'ASKS_ABOUT' | 'PRETENDS_MARA' | 'OFF_TOPIC'

/** All valid intents the AI classifier may return for Dale. */
export type DaleIntent = 'PLAYS_DUMB' | 'ASKS_QUESTIONS' | 'ACCUSES' | 'OFF_TOPIC'

export type ReplyIntent = NellIntent | DaleIntent

// ----- Game state -------------------------------------------

export interface ReplyThread {
  /** Display name: player handle or character name. */
  sender: string
  text: string
}

export interface GameState {
  playerHandle: string
  /** True only after BOOT_COMPLETE. App renders MailClient only when booted. */
  booted: boolean
  hauntingLevel: HauntingLevel
  unlockedEmails: ReadonlySet<EmailId>
  readEmails: ReadonlySet<EmailId>
  foundClues: ReadonlySet<ClueId>
  /** Previous reply threads, keyed by the email being replied to. */
  repliesSent: Readonly<Record<string, ReplyThread[]>>
  /** Clues the player has checked in the ghost-draft evidence picker. */
  attachedClues: ReadonlySet<ClueId>
  currentEnding: 'none' | 'A' | 'B'
  selectedEmailId: EmailId | null
  activeFolder: 'inbox' | 'drafts' | 'sent'
  showRawHeaders: boolean
}

// ----- Actions ----------------------------------------------

export type Action =
  | { type: 'SET_HANDLE'; handle: string }
  | { type: 'BOOT_COMPLETE' }
  | { type: 'SELECT_EMAIL'; id: EmailId }
  | { type: 'TOGGLE_RAW_HEADERS' }
  | { type: 'UNLOCK_EMAIL'; id: EmailId }
  | { type: 'LOG_CLUE'; id: ClueId }
  | { type: 'SET_FOLDER'; folder: 'inbox' | 'drafts' | 'sent' }
  | { type: 'SET_HAUNTING'; level: HauntingLevel }
  | {
      type: 'SEND_REPLY'
      emailId: EmailId
      playerText: string
      flavorReply: string
      character: 'nell' | 'dale'
    }
  | { type: 'TOGGLE_ATTACHED_CLUE'; clueId: ClueId }
  | { type: 'TRIGGER_ENDING'; ending: 'A' | 'B' }
  | { type: 'RESET' }

// ----- Side-effect plumbing ---------------------------------

/**
 * A pure description of a side-effect to be executed by a component.
 * The reducer never executes these — it only signals them via rules.ts.
 */
export interface DelayedAction {
  /** Milliseconds to wait before dispatching. 0 = next tick. */
  delayMs: number
  action: Action
}
