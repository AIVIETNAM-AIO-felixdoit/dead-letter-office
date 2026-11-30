// =============================================================
// Modal — reusable Win98-style modal window.
//
// Traps Tab focus inside the dialog while open, and returns focus to the\n// element that opened it on close.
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
  const windowRef = useRef<HTMLDivElement>(null)

  // Focus the close button on open; restore previous focus on close
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    return () => previous?.focus?.()
  }, [])

  // Escape closes; Tab / Shift+Tab cycle within the dialog
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab' || !windowRef.current) return
      const focusable = windowRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (!windowRef.current.contains(active)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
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
      <div className="modal-window bevel-out" ref={windowRef}>
        {/* Win98 title bar */}
        <div className="modal-titlebar window-title">
          <span className="modal-title-text">{title}</span>
          <button
            ref={closeRef}
            className="modal-close-btn"
            onClick={onClose}
            aria-label={`Close ${title}`}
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
