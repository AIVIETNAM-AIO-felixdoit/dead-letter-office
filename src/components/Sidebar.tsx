// =============================================================
// Sidebar — left pane: folder list stacked above clue notebook.
// =============================================================

import { FolderList } from './FolderList'
import { ClueNotebook } from './ClueNotebook'

export function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Folders and clue notebook">
      <FolderList />
      <ClueNotebook />
    </aside>
  )
}
