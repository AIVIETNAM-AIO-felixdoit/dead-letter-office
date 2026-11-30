// =============================================================
// ClueNotebook — sidebar panel showing logged evidence.
//
// Clue definitions live in src/content/clues.ts (T-3).
// Until T-3 lands this file imports from a local stub that
// re-exports the same shape, so the swap is a one-line change.
//
// When T-3 is merged, replace the import below with:
//   import { ALL_CLUES } from '../content/clues'
// =============================================================

import { useGame } from '../game/store'
import type { ClueId } from '../game/types'

// ----- Inline stub (replaced by content/clues.ts in T-3) ----

interface ClueDef {
  id: ClueId
  title: string
  source: string
  description: string
}

const CLUE_STUBS: ClueDef[] = [
  {
    id: 1,
    title: 'Clue 1: Sticky Note ("DW = ROOT??")',
    source: "Nell's Polaroid (polaroid.jpg)",
    description: 'Mara suspected Dale Whitcomb had root access to all user accounts.',
  },
  {
    id: 2,
    title: 'Clue 2: Timestamp 23:47',
    source: "Dale's memorial email — raw headers",
    description:
      'Dale sent the "tragic accident" email 28 minutes before the fire was reported at 00:15.',
  },
  {
    id: 3,
    title: 'Clue 3: X-Filter: DW-BLOCK',
    source: 'MAILER-DAEMON bounce — raw headers',
    description: "Dale's mail server silently blocked Mara's emergency message to the police.",
  },
  {
    id: 4,
    title: "Clue 4: Mara's Notes",
    source: 'mara_notes.txt (email 5 attachment)',
    description:
      'Mara confirmed Dale used a master password to read and blackmail customers.',
  },
  {
    id: 5,
    title: 'Clue 5: Keycard Lock at 23:40',
    source: 'keycard_log.txt (email 7 attachment)',
    description:
      "User 'dwhitcomb' locked the server room from outside at 23:40 — trapping Mara inside.",
  },
  {
    id: 6,
    title: "Clue 6: Mara's Unsent Plea",
    source: 'Ghost draft (Drafts folder)',
    description: '"he locked the door. 23:40. i tried to send it. please send it."',
  },
]

// When T-3 lands: export ALL_CLUES from content/clues.ts with
// the same ClueDef shape, then replace CLUE_STUBS with ALL_CLUES.
const ALL_CLUES = CLUE_STUBS

// ----- Component --------------------------------------------

export function ClueNotebook() {
  const { state } = useGame()
  const { foundClues } = state

  const found = ALL_CLUES.filter((c) => foundClues.has(c.id))

  return (
    <div className="clue-notebook bevel-in">
      <div className="notebook-header">
        <span>CLUE NOTEBOOK</span>
        <span className="clue-counter" aria-label={`${found.length} of 6 clues found`}>
          {found.length}/6
        </span>
      </div>

      <div className="notebook-body" role="list" aria-label="Found clues">
        {found.length === 0 ? (
          <p className="notebook-empty">
            Inspect attachments and raw headers to log evidence…
          </p>
        ) : (
          found.map((clue) => (
            <div key={clue.id} className="clue-card" role="listitem">
              <strong className="clue-title">{clue.title}</strong>
              <span className="clue-source">Source: {clue.source}</span>
              <p className="clue-desc">{clue.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
