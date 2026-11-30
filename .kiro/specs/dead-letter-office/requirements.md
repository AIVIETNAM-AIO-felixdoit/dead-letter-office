# Dead Letter Office — Requirements

> Source of truth for story content: `STORY.md`. All requirements below are derived from it; never invent characters, clues, or endings that contradict it.

## 1. Login screen and dial-up sync

### REQ-1.1
The app opens to a full-screen terminal login screen (CRT green-on-black, monospace). It displays the boot log:
```
HOLLOWBROOK ONLINE ISP - DRIVE RECOVERY UTILITY (1999-2026)
> Mounting /dev/hda1 (Quantum Fireball 6.4GB)... OK
> Scanning /var/spool/mail/...
> 1 active mailbox found: mara.vance@hollowbrook.net
> WARNING: Unsent queue locked since Oct 31 1999 23:40:12
```

### REQ-1.2
The login screen prompts for a "technician handle" (text input, max 20 chars). Submitting an empty handle defaults to `guest`. Pressing Enter or clicking the mount button starts the dial-up sync.

### REQ-1.3
After the handle is submitted, a dial-up sync progress bar fills over ~2 seconds with modem audio. On completion, the inbox view replaces the login screen.

### REQ-1.4
The player's handle is stored in game state and used in Ending B.

---

## 2. Game state store

### REQ-2.1
A single React context+reducer store in `src/game/` holds all mutable state:
- `playerHandle: string`
- `booted: boolean` — set to `true` only by the `BOOT_COMPLETE` action, after the dial-up sync animation completes
- `hauntingLevel: 0 | 1 | 2`
- `readEmails: Set<EmailId>`
- `unlockedEmails: Set<EmailId>`
- `foundClues: Set<ClueId>` (1–6)
- `repliesSent: Record<EmailId, ReplyThread[]>` — each thread item has `sender` and `text`
- `attachedClues: Set<ClueId>` — clues the player has checked for the ghost draft
- `currentEnding: 'none' | 'A' | 'B'`

### REQ-2.2
No game logic lives in components. Components dispatch actions; `src/game/` decides what changes.

### REQ-2.3
State persists for the session only (no localStorage). A "Reset Demo" button dispatches the `RESET` action, which returns the reducer to `initialState` without reloading the page.

---

## 3. Story content data files

### REQ-3.1
All story data lives in `src/content/` as TypeScript data files, not inside components.

### REQ-3.2
`src/content/emails.ts` exports the 8 email objects (7 inbox/sent + 1 ghost draft) exactly as defined in `STORY.md`. Each email object contains:
- `id`, `folder` (`inbox | drafts`), `from`, `subject`, `date`, `rawHeaders`
- `body`: a map of `{ 0: string; 1: string; 2: string }` for haunting-level mutations
- optional `attachment`: `{ filename, type: 'polaroid' | 'text', grantsClue: ClueId, text?: string }`
- optional `grantsHeaderClue: ClueId`
- optional `character: 'nell' | 'dale'`
- optional `isGhostDraft: boolean`
- `appearsAt`: the conditions under which the email unlocks (level, trigger event, or always)

### REQ-3.3
`src/content/clues.ts` exports all 6 clue definitions (id, title, source, description) matching `STORY.md`.

### REQ-3.4
`src/content/replyBranches.ts` exports the fixed intent branches for Nell and Dale exactly as defined in `STORY.md`. Each branch entry has: `character`, `intent`, `scripted_reply`, and `triggers` (side-effects: spawn email, increment haunting, go to ending).

---

## 4. Haunting level rules

### REQ-4.1 — Level 0 (Quiet)
Starting state. Inbox shows emails 1, 2, 3. Unread count is off by one (a small oddity).

### REQ-4.2 — Level 1 (Stirring)
Triggered when the player sends their first reply (to Nell or Dale). Causes:
- MAILER-DAEMON bounce (email 4) appears in inbox after ~1.8 s delay.
- Dale's "Who is this?" email (email 6) appears after ~3.5 s delay.
- Light UI flicker CSS class applied to the app.
- Email 3 (Dale, body) mutates to level-1 version.

### REQ-4.3 — Level 2 (Possessed)
Triggered when **both** clue 2 (23:47 timestamp) **and** clue 5 (keycard log) have been found. Causes:
- Ghost draft (email 8) appears in Drafts folder.
- Heavy CRT glitch CSS class applied.
- Emails 1, 2, 3, 4 show their level-2 body variants.
- Modem static audio plays.

### REQ-4.4
Haunting level can only increase, never decrease (except when Ending A resolves it).

---

## 5. Inbox, Drafts, and Sent folder views

### REQ-5.1
The main window has a Win98-style two-pane layout: a left sidebar (folder list + clue notebook) and a right content area (email list pane on top, reading pane below).

### REQ-5.2
The folder list shows Inbox, Drafts, Sent. Each shows a count badge. The active folder is highlighted with a Win98 blue selection.

### REQ-5.3
The email list shows columns: From, Subject, Date. Unread rows are bold. The selected row is highlighted.

### REQ-5.4
Clicking an email marks it read and displays it in the reading pane. Switching emails clears the raw-headers view.

### REQ-5.5
Emails appear in the folder they belong to (`inbox` or `drafts`). Sent items are added to `sent` after a reply or ghost draft send.

### REQ-5.6 — Haunting oddity at level 0
The inbox unread count displays one more than the actual number of unread emails.

---

## 6. Message view

### REQ-6.1
The reading pane shows: From, Subject, Date header block; the email body (with mutation applied for the current haunting level); optional attachment bar; optional reply thread (previous replies from the AI).

### REQ-6.2
Email bodies render as pre-formatted text (preserving line breaks). At haunting level 2, the body text uses glitch styling (CSS class `glitch-text`).

### REQ-6.3
When an email has an attachment, an attachment bar shows the filename and an "open" button.

---

## 7. View Raw Headers

### REQ-7.1
A "View Raw Headers" toolbar button is enabled whenever an email is selected. Clicking it toggles the raw-headers panel above the email body.

### REQ-7.2
The raw-headers panel renders in monospace, dark background, green text — matching the CRT aesthetic.

### REQ-7.3
Viewing raw headers on email 3 (Dale's memorial) for the first time logs **Clue 2** (23:47 timestamp).

### REQ-7.4
Viewing raw headers on email 4 (MAILER-DAEMON bounce) for the first time logs **Clue 3** (`X-Filter: DW-BLOCK`).

### REQ-7.5
Viewing raw headers on email 4 also triggers email 7 (nightly backup) to arrive after ~2.5 s, if not already unlocked.

---

## 8. Attachments

### REQ-8.1
Opening email 2's attachment (`polaroid.jpg`) displays a pixel-art polaroid rendered on a `<canvas>` element in a modal window, and logs **Clue 1**.

### REQ-8.2
At haunting level 2, the polaroid shows Mara looking directly at the camera instead of away.

### REQ-8.3
Opening `mara_notes.txt` (email 5) shows the note text in a monospace modal and logs **Clue 4**.

### REQ-8.4
Opening `keycard_log.txt` (email 7) shows the log text in a monospace modal, logs **Clue 5**, and triggers the haunting level 2 check (clues 2 + 5 found → level 2 if not already).

### REQ-8.5
Opening the ghost draft (email 8) for the first time logs **Clue 6**.

---

## 9. Reply composer

### REQ-9.1
Emails from Nell and Dale show a reply composer in the reading pane (a textarea + Send button).

### REQ-9.2
Sending a reply calls the serverless function at `api/classify-reply`. The request body is `{ character: 'nell' | 'dale', playerText: string }`. The response is `{ intent: string, flavorReply: string }`.

### REQ-9.3
If the API call fails or times out (> 8 s), the client falls back to the `OFF_TOPIC` branch with the pre-written reply from `src/content/replyBranches.ts`. The game must be fully playable offline.

### REQ-9.4
After a reply is sent, the player's text and the AI-flavored response appear in a reply thread below the email body in the reading pane.

### REQ-9.5
The sent reply is added to the Sent folder.

### REQ-9.6 — Nell reply branches (all send email 5 except off-topic)
| Intent | Trigger |
|---|---|
| `HONEST` — player says they're not Mara / found the server | Email 5 spawns |
| `ASKS_ABOUT` — asks about Mara or Dale | Email 5 spawns |
| `PRETENDS_MARA` — claims to be Mara | Nell is unnerved, email 5 spawns anyway |
| `OFF_TOPIC` | Short confused reply; email 5 does not spawn |

### REQ-9.7 — Dale reply branches
| Intent | Trigger |
|---|---|
| `PLAYS_DUMB` — agrees to delete / apologises | Email 7 spawns (Dale accidentally CCs backup list) |
| `ASKS_QUESTIONS` | Dale gets defensive; haunting level increments by 1, capped at **1** (level 2 is only reached via the clue-2 + clue-5 condition, never from Dale's branch alone) |
| `ACCUSES` — mentions murder, arson, blackmail, locked door, timestamps | Ending B triggers immediately |
| `OFF_TOPIC` | Generic corporate brush-off; no effect |

### REQ-9.8
The first reply sent (regardless of recipient) triggers haunting level 1.

---

## 10. Serverless API — reply classifier

### REQ-10.1
`api/classify-reply.ts` (or `.js`) is a Vercel serverless function. It reads `ANTHROPIC_API_KEY` (or `OPENAI_API_KEY`) from environment. The key must never reach the browser.

### REQ-10.2
The function sends a system prompt that:
- States the character, their voice, and the fixed intents for that character (copied verbatim from STORY.md).
- Instructs the model: "Return JSON `{ intent, flavorReply }`. `intent` must be one of the listed values. `flavorReply` is 1–2 sentences in-character. Never add new clues, change facts, or skip story steps."

### REQ-10.3
The function validates that the returned `intent` is one of the expected values for that character. If it is not, it returns the `OFF_TOPIC` branch.

### REQ-10.4
If the AI call fails for any reason (network, timeout, invalid response), the function returns a 200 response with `{ intent: 'OFF_TOPIC', flavorReply: '<pre-written fallback>' }` so the game always has something to show.

---

## 11. Clue notebook

### REQ-11.1
The clue notebook is always visible in the left sidebar. It shows a counter (`N/6`) and a list of found clues.

### REQ-11.2
Clues are logged automatically when triggered (opening an attachment, viewing raw headers, reading the ghost draft). The player does not need to click anything extra.

### REQ-11.3
Each clue card shows: title, source (which email/attachment it came from), and a one-sentence description of what it proves.

---

## 12. Ghost draft and evidence picker

### REQ-12.1
The ghost draft (email 8) appears in Drafts only at haunting level 2. It is from Mara, addressed to `police@hollowbrook.gov` (the same address as the bounced message in email 4), body: *"he locked the door. 23:40. i tried to send it. please send it."* Reading it logs Clue 6.

### REQ-12.2
The ghost draft composer shows checkboxes for every clue the player has found, so they can select which ones to attach as evidence. The send button label reads e.g. `"3/6 evidence attached — SEND TO POLICE"`.

### REQ-12.3
Sending the ghost draft with ≥ 3 clues including at least clue 2 or clue 5 triggers **Ending A**. Sending with fewer clues or without clue 2/5 triggers **Ending B**.

---

## 13. MAILER-DAEMON bounce

### REQ-13.1
Email 4 arrives at haunting level 1 as described. Its `from` field is `MAILER-DAEMON@hollowbrook.net`. It contains a corrupted partial copy of Mara's last message to the police, as defined in STORY.md.

### REQ-13.2
Viewing its raw headers reveals `X-Filter: DW-BLOCK` and logs Clue 3.

---

## 14. Email mutations

### REQ-14.1
Email 3 (Dale), level 1: "a tragic accident" shows with the word "accident" struck through. Level 2: an extra line appears — *"she should never have read the logs."*

### REQ-14.2
Email 2 (Nell), level 2: the polaroid canvas shows Mara looking at the camera.

### REQ-14.3
Email 1 (sysop), level 2: body replaces with *"1 account recovered. 1 account **trapped**."*

### REQ-14.4
Email 4 (MAILER-DAEMON), level 2: body replaces with *"I TRIED TO SEND IT. HE BLOCKED THE PORT. HELP ME."*

---

## 15. Endings

### REQ-15.1 — Ending A ("Delivered")
The dial-up bar animates to 100%. Status reads *"Message delivered."* All CSS glitch/flicker classes are removed. All mutated emails revert to their level-0 bodies. A final email from `mara.vance@hollowbrook.net` arrives: *"thank you. tell nell i'm sorry i was late for dinner."* The inbox goes quiet (no further interactions).

### REQ-15.2 — Ending B ("Return to Sender")
Dale replies: *"I'm afraid I can't let that happen. Best, Dale :)"* The account name in the title bar and status bar changes from `mara.vance` to `<playerHandle>`. The Sent folder items start bouncing back one by one. Final screen: *"This account has been permanently disabled. You are the new dead letter."*

---

## 16. Win98 UI

### REQ-16.1
Visual design follows the reference in `reference/gemini-mockup.html`: Win98 bevel borders, `#c0c0c0` chrome, `#008080` desktop background, `#000080` title bars, MS Sans Serif / Tahoma / Courier New fonts. Components are built from scratch as proper React components; the reference HTML is not copied.

### REQ-16.2
Window title bar shows `Hollowbrook WebMail - mara.vance@hollowbrook.net`. A haunting-state badge in the title bar reads `STATE: QUIET | STIRRING | POSSESSED`.

### REQ-16.3
A status bar at the bottom shows connection speed on the left and the active account on the right.

### REQ-16.4
CRT scanline overlay is applied as a fixed pseudo-element over the whole app.

---

## 17. Glitch effects and audio

### REQ-17.1
At haunting level 1, a CSS flicker animation runs on the CRT overlay.

### REQ-17.2
At haunting level 2, a heavy CSS glitch animation (horizontal translate) runs on the CRT overlay. The title bar gradient shifts to dark red. `glitch-text` class adds a colour-shadow effect to email bodies.

### REQ-17.3
All glitch animations must have a reduced version (`@media (prefers-reduced-motion)`) that replaces movement with an opacity pulse only.

### REQ-17.4
Audio is played via plain `HTMLAudioElement` (or Web Audio API synthesis). It starts only after a user click (the mount button is the first click). Three sounds: modem dial-up (login + "Check Mail"), keystroke click (typing in the reply textarea), glitch burst (haunting level increase).

### REQ-17.5
Audio is entirely optional for game completion. If the browser blocks audio, the game proceeds normally without it.

---

## 18. Deployment

### REQ-18.1
The app deploys to Vercel. `vite.config.ts` needs no special adapter for the front end. The `api/` directory provides serverless functions automatically.

### REQ-18.2
`npm install && npm run dev` must succeed at every point in development.

### REQ-18.3
The API key is read from `process.env.ANTHROPIC_API_KEY` (or `OPENAI_API_KEY`) server-side only. A `.env.example` file documents the variable names. `.env` is git-ignored.

---

## 20. Property-based tests

### REQ-20.1
The project uses **Vitest** as the test runner and **fast-check** for property-based testing. Both are `devDependencies`.

### REQ-20.2
`src/game/rules.test.ts` contains property-based tests over `src/game/rules.ts` and the reducer. The following four properties must hold for all arbitrary valid sequences of actions:

1. **Haunting level never decreases** — except when `TRIGGER_ENDING('A')` is dispatched, after which the level is considered resolved and further `SET_HAUNTING` actions below the current level are still ignored. The property: for any sequence of actions not containing `TRIGGER_ENDING('A')`, `state.hauntingLevel` is non-decreasing.

2. **Level 2 only when clues 2 and 5 are both found** — `state.hauntingLevel === 2` implies `state.foundClues.has(2) && state.foundClues.has(5)`.

3. **Ending A only when evidence requirements are met** — `currentEnding === 'A'` implies `attachedClues.size >= 3` and `(attachedClues.has(2) || attachedClues.has(5))`.

4. **Ghost draft never unlocked below level 2** — `unlockedEmails.has('e8')` implies `hauntingLevel >= 2`.

---

## 21. Accessibility

### REQ-21.1
The login form input and button have accessible labels.

### REQ-21.2
`prefers-reduced-motion` is respected for all CSS animations (see REQ-17.3).

### REQ-21.3
The clue notebook and email list are keyboard-navigable (focusable rows, Enter to select).
