// =============================================================
// ClueNotebook — sidebar panel showing logged evidence.
// =============================================================

import { useGame } from '../game/store'
import { ALL_CLUES } from '../content/clues'

export function ClueNotebook() {
  const { state } = useGame()
  const { foundClues } = state

  const found = ALL_CLUES.filter((c) => foundClues.has(c.id))

  return (
    <div className="clue-notebook bevel-in">
      <div className="notebook-header">
        <span>CLUE NOTEBOOK</span>
        <span className="clue-counter" role="img" aria-label={`${found.length} of 6 clues found`}>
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
