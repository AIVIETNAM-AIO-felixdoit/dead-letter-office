// =============================================================
// GhostDraftComposer — evidence picker + Send for Mara's draft.
//
// Lists the clues found so far as checkboxes (TOGGLE_ATTACHED_CLUE).
// On Send, rules.endingCondition decides A or B and the result is
// dispatched as TRIGGER_ENDING. The reducer re-checks the same rule,
// so Ending A can never be reached without enough evidence.
// =============================================================
import { ALL_CLUES } from '../content/clues'
import { endingCondition } from '../game/rules'
import { useGame } from '../game/store'

export function GhostDraftComposer() {
  const { state, dispatch } = useGame()
  const { foundClues, attachedClues, currentEnding } = state

  const found = ALL_CLUES.filter((c) => foundClues.has(c.id))
  const attachedCount = attachedClues.size
  const sent = currentEnding !== 'none'

  function handleSend() {
    if (sent) return
    dispatch({ type: 'TRIGGER_ENDING', ending: endingCondition(attachedClues) })
  }

  return (
    <fieldset className="ghost-composer" disabled={sent}>
      <legend className="ghost-legend">Attach evidence</legend>
      <p className="ghost-to">
        <strong>To:</strong> police@hollowbrook.gov
      </p>

      {found.length === 0 ? (
        <p className="ghost-empty">No evidence found yet.</p>
      ) : (
        <ul className="ghost-clue-list">
          {found.map((clue) => {
            const inputId = `attach-clue-${clue.id}`
            return (
              <li key={clue.id} className="ghost-clue-item">
                <input
                  type="checkbox"
                  id={inputId}
                  name={inputId}
                  checked={attachedClues.has(clue.id)}
                  onChange={() => dispatch({ type: 'TOGGLE_ATTACHED_CLUE', clueId: clue.id })}
                />
                <label htmlFor={inputId}>{clue.title}</label>
              </li>
            )
          })}
        </ul>
      )}

      <div className="ghost-actions">
        <button
          className="ghost-send-btn"
          onClick={handleSend}
          aria-label={`Send to police with ${attachedCount} of 6 evidence attached`}
        >
          {attachedCount}/6 evidence attached — SEND TO POLICE
        </button>
      </div>
    </fieldset>
  )
}
