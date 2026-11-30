// =============================================================
// Dead Letter Office — clue definitions
// Source of truth: STORY.md §Clue notebook + content/EMAILS.md
// Text is verbatim from content/EMAILS.md.
// =============================================================

import type { ClueDef } from '../game/types'

export const ALL_CLUES: ClueDef[] = [
  {
    id: 1,
    title: 'Clue 1: Sticky Note ("DW = ROOT??")',
    source: "Nell's polaroid (polaroid.jpg)",
    description:
      'Sticky note on Mara\'s monitor: \'DW = ROOT??\' She suspected Dale had root (full admin) access to the mail server.',
  },
  {
    id: 2,
    title: 'Clue 2: Timestamp 23:47',
    source: "Dale's memorial email — raw headers",
    description:
      "Dale wrote the memorial at 23:47. The fire wasn't reported until 00:15. He knew before anyone else.",
  },
  {
    id: 3,
    title: 'Clue 3: X-Filter: DW-BLOCK',
    source: 'MAILER-DAEMON bounce — raw headers',
    description:
      "Mara's email to the police was blocked by a mail filter named DW-BLOCK, added by Dale two days before she died.",
  },
  {
    id: 4,
    title: "Clue 4: Mara's Notes",
    source: "mara_notes.txt — Nell's email attachment",
    description:
      "Mara's notes: Dale has a master password, reads everyone's mail and is blackmailing people. She was going to the police on Halloween.",
  },
  {
    id: 5,
    title: 'Clue 5: Keycard Lock at 23:40',
    source: 'keycard_log.txt — backup email attachment',
    description:
      'Door log: Dale locked the server room from outside at 23:40. Mara tried to get out three times.',
  },
  {
    id: 6,
    title: "Clue 6: Mara's Unsent Plea",
    source: 'Ghost draft (Drafts folder)',
    description:
      'An unsent draft, saved at 23:51, a minute before the power died. Mara is still trying to send it.',
  },
]
