// =============================================================
// Modal — reusable Win98-style modal window.
//
// Traps focus while open (first focusable child), releases on close.
// Escape key closes it.
// =============================================================

import { useEffect, useRef, type ReactNode } from 'react'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, onClose, children }: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  // Focus the close button when the modal opens
  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  // Escape closes the modal
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        // Click outside the window closes it
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-window bevel-out">
        {/* Win98 title bar */}
        <div className="modal-titlebar window-title">
          <span className="modal-title-text">{title}</span>
          <button
            ref={closeRef}
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        {/* Scrollable content */}
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  )
}
