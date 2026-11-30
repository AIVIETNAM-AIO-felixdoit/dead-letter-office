// =============================================================
// RawHeaders — CRT-styled raw header panel.
//
// Purely presentational. Clue dispatch and the e7 side-effect
// are handled in MessageView (which knows which email is open).
// =============================================================

interface RawHeadersProps {
  headers: string
}

export function RawHeaders({ headers }: RawHeadersProps) {
  return (
    <div className="raw-headers-panel" role="region" aria-label="Raw email headers">
      <pre className="raw-headers-pre">{headers}</pre>
    </div>
  )
}
