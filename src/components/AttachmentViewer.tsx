// =============================================================
// AttachmentViewer — opens an attachment in a Modal.
//
// Supported types:
//   'polaroid' — 256×192 canvas pixel-art drawing (REQ-8.1/8.2)
//   'text'     — monospace <pre> viewer
//
// Dispatches LOG_CLUE for the attachment's grantsClue on open.
// Ghost-draft opening (clue 6) is handled in T-10.
// =============================================================

import { useEffect, useRef } from 'react'
import { Modal } from './Modal'
import { useGame } from '../game/store'
import type { AttachmentDef } from '../game/types'

// ----- Polaroid canvas --------------------------------------

/**
 * Draws the polaroid for email 2 onto a 256×192 canvas.
 *
 * Description from content/EMAILS.md:
 *   "Mara at her desk in the server room, half turned away, a CRT
 *   monitor beside her. A yellow sticky note on the monitor bezel
 *   reads DW = ROOT?? Handwritten on the white strip at the bottom:
 *   '10/29, late again'. At level 2 she is facing the camera."
 */
function drawPolaroid(canvas: HTMLCanvasElement, haunted: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const W = 256
  const H = 192

  // ---- Background: dark server room ----
  ctx.fillStyle = haunted ? '#1a0404' : '#1a2634'
  ctx.fillRect(0, 0, W, H)

  // ---- Floor / desk surface ----
  ctx.fillStyle = haunted ? '#2a0808' : '#1e3040'
  ctx.fillRect(0, 120, W, H - 120)

  // ---- CRT monitor body ----
  ctx.fillStyle = '#8c8c8c'
  ctx.fillRect(28, 58, 90, 72)   // outer casing

  // Monitor screen
  ctx.fillStyle = haunted ? '#5a0000' : '#1a3d2a'
  ctx.fillRect(36, 66, 74, 54)

  // Screen glow — faint scanlines
  ctx.fillStyle = 'rgba(0, 255, 100, 0.06)'
  for (let y = 66; y < 120; y += 3) ctx.fillRect(36, y, 74, 1)

  // Monitor base/stand
  ctx.fillStyle = '#707070'
  ctx.fillRect(60, 130, 42, 8)
  ctx.fillRect(50, 138, 62, 5)

  // ---- Sticky note on monitor bezel ----
  // Position: top-right corner of the monitor casing
  ctx.fillStyle = '#ffe94d'
  ctx.fillRect(96, 60, 46, 28)

  // Sticky note text
  ctx.fillStyle = '#000'
  ctx.font = 'bold 8px "Courier New", monospace'
  ctx.fillText('DW =',    99, 72)
  ctx.fillText('ROOT??',  99, 83)

  // ---- Mara silhouette ----
  if (!haunted) {
    // Level 0–1: half-turned away — we see her back/side
    ctx.fillStyle = '#0d1a26'

    // Body (torso + shoulders)
    ctx.fillRect(148, 102, 68, 90)

    // Head, turned slightly away from camera
    ctx.beginPath()
    ctx.ellipse(182, 88, 20, 24, -0.15, 0, Math.PI * 2)
    ctx.fill()

    // Hair — darker mass behind head
    ctx.fillStyle = '#060f18'
    ctx.beginPath()
    ctx.ellipse(178, 80, 22, 18, -0.2, 0, Math.PI * 2)
    ctx.fill()

  } else {
    // Level 2: facing the camera, pale face, glowing red eyes
    // Body
    ctx.fillStyle = '#1a0505'
    ctx.fillRect(148, 102, 68, 90)

    // Face — pale
    ctx.fillStyle = '#d4c0b0'
    ctx.beginPath()
    ctx.ellipse(182, 86, 19, 23, 0, 0, Math.PI * 2)
    ctx.fill()

    // Hair
    ctx.fillStyle = '#0a0505'
    ctx.beginPath()
    ctx.ellipse(182, 72, 21, 16, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(163, 72, 38, 20)

    // Eyes — left
    ctx.fillStyle = '#1a0000'
    ctx.fillRect(170, 81, 7, 6)
    ctx.fillStyle = '#cc0000'
    ctx.fillRect(172, 83, 3, 3)

    // Eyes — right
    ctx.fillStyle = '#1a0000'
    ctx.fillRect(185, 81, 7, 6)
    ctx.fillStyle = '#cc0000'
    ctx.fillRect(187, 83, 3, 3)

    // Mouth — slight grimace
    ctx.strokeStyle = '#8a4040'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(174, 97)
    ctx.lineTo(190, 97)
    ctx.stroke()
  }

  // ---- Desk objects ----
  // Keyboard suggestion (dark rectangle on desk)
  ctx.fillStyle = haunted ? '#1a0808' : '#152030'
  ctx.fillRect(28, 138, 80, 12)
  // Keyboard key hints
  ctx.fillStyle = '#2a3848'
  for (let x = 32; x < 100; x += 10) {
    ctx.fillRect(x, 141, 7, 6)
  }

  // ---- Polaroid white strip at bottom ----
  ctx.fillStyle = '#ece8e0'
  ctx.fillRect(0, 170, W, 22)

  // Handwritten caption
  ctx.fillStyle = '#333'
  ctx.font = 'italic 10px "Courier New", monospace'
  ctx.fillText(haunted ? 'SHE SEES YOU' : '10/29, late again', 10, 185)

  // ---- Scanline grain pass ----
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1)
}

// ----- Polaroid canvas component ----------------------------

function PolaroidCanvas({ haunted }: { haunted: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (canvasRef.current) drawPolaroid(canvasRef.current, haunted)
  }, [haunted])

  return (
    <div className="polaroid-frame">
      <canvas
        ref={canvasRef}
        width={256}
        height={192}
        className="polaroid-canvas"
        role="img"
        aria-label={haunted ? 'Mara facing the camera' : "Mara at her desk, 10/29, late again"}
      />
      <div className="polaroid-caption">
        {haunted ? 'SHE SEES YOU' : '10/29, late again'}
      </div>
    </div>
  )
}

// ----- AttachmentViewer -------------------------------------

interface AttachmentViewerProps {
  attachment: AttachmentDef
  emailId: string
  onClose: () => void
}

export function AttachmentViewer({ attachment, onClose }: AttachmentViewerProps) {
  const { state, dispatch } = useGame()

  // Log the clue once when the viewer opens
  useEffect(() => {
    dispatch({ type: 'LOG_CLUE', id: attachment.grantsClue })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])   // intentionally empty — fires once on mount

  const haunted = state.hauntingLevel === 2

  return (
    <Modal title={attachment.filename} onClose={onClose}>
      {attachment.type === 'polaroid' ? (
        <PolaroidCanvas haunted={haunted} />
      ) : (
        <pre className="attachment-text">{attachment.text ?? ''}</pre>
      )}
    </Modal>
  )
}
