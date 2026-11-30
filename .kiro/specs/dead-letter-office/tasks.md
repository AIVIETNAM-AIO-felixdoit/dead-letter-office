# Dead Letter Office — Tasks

> **Goal:** a playable path from login → Ending A by Dec 1, then polish through Dec 4.
>
> **Dependency notation:** `[needs: T-N]` means this task cannot start until T-N is merged.
>
> **Parallelism:** tasks without shared dependencies can run simultaneously across three people.
> Every task must leave `npm install && npm run dev` working when merged to main.

---

## Phase 1 — Foundation (run in parallel, merge order: T-1 → T-2/T-3 together → T-4)

### T-1: Project scaffold and Win98 CSS foundation
**Can start:** immediately  
**Owner:** 1 person

- Delete the default Vite boilerplate (`src/App.css`, `src/App.tsx`, `src/assets/react.svg`, `src/index.css` content).
- Create `src/index.css` with Win98 CSS variables (`--win-bg`, `--win-blue`, etc.), `.bevel-out`, `.bevel-in` utility classes, and `button` base styles (from the reference in `design.md`).
- Create `src/effects/glitch.css` with `@keyframes flicker`, `@keyframes heavyGlitch`, `.glitch-text`, `.haunting-1`, `.haunting-2` rules, and the `@media (prefers-reduced-motion)` overrides.
- Create a minimal `src/App.tsx` that renders `<div className="app-placeholder">Dead Letter Office</div>` so the dev server stays green.
- Confirm `npm run dev` loads a page and `npm run build` succeeds.

**Outputs:** `src/index.css`, `src/effects/glitch.css`, `src/App.tsx` (stub)

---

### T-2: Game state store
**Can start:** after T-1  
**Owner:** 1 person

- Create `src/game/types.ts`: `EmailId`, `ClueId`, `HauntingLevel`, `GameState`, `Action`, `ReplyThread`, `DelayedAction` types (see `design.md` data model).
- Create `src/game/rules.ts`: pure functions:
  - `getUnlockedEmails(state: GameState, allEmails: EmailDef[]): EmailId[]`
  - `checkHauntingEscalation(state: GameState): HauntingLevel`
  - `endingCondition(attachedClues: Set<ClueId>): 'A' | 'B'`
  - `getSideEffects(action: Action, prevState: GameState): DelayedAction[]`
- Create `src/game/reducer.ts`: pure reducer covering all action types in `design.md`.
- Create `src/game/store.tsx`: `GameContext`, `GameProvider`, `useGame` hook.
- Update `src/main.tsx` to wrap `<App />` in `<GameProvider>`.

**Outputs:** `src/game/types.ts`, `src/game/rules.ts`, `src/game/reducer.ts`, `src/game/store.tsx`

---

### T-3: Story content data files
**Can start:** after T-1 (types from T-2 needed; stub the types locally if T-2 isn't merged yet — reconcile when both merge)  
**Owner:** 1 person

- Create `src/content/clues.ts`: 6 `ClueDef` objects exactly as in `STORY.md §Clue notebook`.
- Create `src/content/replyBranches.ts`: `NellBranch[]` and `DaleBranch[]` with `intent`, `scripted_reply`, and `triggers` matching `STORY.md §Reply branching`.
- Create `src/content/emails.ts`: 8 `EmailDef` objects — id, folder, from, subject, date, rawHeaders, body (all 3 levels), attachment (where applicable), grantsHeaderClue, character, isGhostDraft, appearsAt — matching `STORY.md §Emails` **exactly**. No plot invention.
- Export a `ALL_EMAILS` and `ALL_CLUES` const from each file.

**Outputs:** `src/content/clues.ts`, `src/content/replyBranches.ts`, `src/content/emails.ts`

---

## Phase 2 — Playable skeleton (target: end of Nov 30)

These four tasks can run in parallel once T-2 and T-3 are merged.

### T-4: Login screen and dial-up sync
**Can start:** after T-1, T-2  
**Owner:** 1 person

- Create `src/components/LoginScreen.tsx`: CRT green-on-black terminal appearance, boot log pre-text, handle input (max 20 chars, defaults to `guest`), mount button, `<DialUpSync />` progress bar.
- Create `src/components/DialUpSync.tsx`: animated progress bar, calls `onComplete` callback when done.
- On submit: dispatch `SET_HANDLE`, start the dial-up bar, dispatch `BOOT_COMPLETE` **only when the progress bar animation completes** (not immediately after the handle is set).
- Update `src/App.tsx` to render `<LoginScreen>` when `state.booted === false`, `<MailClient />` when `state.booted === true`. Do not gate on `playerHandle` — that would skip the sync bar.
- Create a `src/components/MailClient.tsx` stub that renders `<div>Inbox coming soon</div>`.

**Outputs:** `src/components/LoginScreen.tsx`, `src/components/DialUpSync.tsx`, updated `src/App.tsx`, `src/components/MailClient.tsx` (stub)

---

### T-5: Win98 mail client shell
**Can start:** after T-1, T-2  
**Owner:** 1 person

- Flesh out `src/components/MailClient.tsx` into the full two-pane chrome:
  - Title bar: `Hollowbrook WebMail - mara.vance@hollowbrook.net`, haunting-state badge (reads from context).
  - Toolbar: "Check Mail" button, "View Raw Headers" button (disabled when no email selected), "Reset Demo" button.
  - Workspace: `<Sidebar />` left (230 px), `<div className="content-area">` right.
  - Status bar: left = connection string, right = `Tech: {handle} | mara.vance@hollowbrook.net`.
- Create `src/components/Sidebar.tsx`: renders `<FolderList />` and `<ClueNotebook />` with bevel-in styling.
- Create `src/components/FolderList.tsx`: Inbox / Drafts / Sent folder items with counts derived from state; dispatches `SET_FOLDER` on click.
- Create `src/components/ClueNotebook.tsx`: reads `foundClues` from context, renders counter and clue cards (title + description from `clues.ts`). Shows italic placeholder when empty.
- Apply `haunting-{n}` class to the MailClient wrapper element (drives glitch CSS).

**Outputs:** `src/components/MailClient.tsx`, `src/components/Sidebar.tsx`, `src/components/FolderList.tsx`, `src/components/ClueNotebook.tsx`

---

### T-6: Email list and basic message view
**Can start:** after T-2, T-3  
**Owner:** 1 person

- Create `src/components/EmailList.tsx`: Win98 table (From, Subject, Date columns). Derives visible emails from `unlockedEmails ∩ activeFolder`. Bold rows = unread. Selected row = blue. Click dispatches `SELECT_EMAIL`. Inbox unread count is `+1` at level 0 (the haunting oddity).
- Create `src/components/MessageView.tsx`: reads `selectedEmailId` from context, looks up `EmailDef`. Renders meta block (From, Subject, Date), raw-headers placeholder, body (mutated by `hauntingLevel`), and "No message selected" placeholder. Applies `glitch-text` class to body at level 2.
- Wire `MailClient` to include `<EmailList />` and `<MessageView />` in the content area.
- Clue/attachment/composer sub-areas are stubbed out as `{/* TODO: T-7 */}` comments for now.

**Outputs:** `src/components/EmailList.tsx`, `src/components/MessageView.tsx`

---

### T-7: Raw headers, attachments and clue logging
**Can start:** after T-6  
**Owner:** 1 person

- Create `src/components/RawHeaders.tsx`: presentational; renders `rawHeaders` string in a CRT-styled `<pre>`.
- In `MessageView.tsx`, wire the "View Raw Headers" toolbar button (via `MailClient` toolbar → dispatch `TOGGLE_RAW_HEADERS`). When headers are toggled on and the email has `grantsHeaderClue`, dispatch `LOG_CLUE`. If `grantsHeaderClue === 3`, also schedule `UNLOCK_EMAIL('e7')` after 2500 ms.
- Create `src/components/Modal.tsx`: reusable Win98 modal window (title bar + close button + scrollable body).
- Create `src/components/AttachmentViewer.tsx`: opens in `<Modal>`. For `type: 'polaroid'`: 256×192 `<canvas>` with the pixel-art drawing (non-haunted version for now). For `type: 'text'`: `<pre>` with the text. On open: dispatch `LOG_CLUE` for `attachment.grantsClue`.
- In `MessageView.tsx`, render the attachment bar with an open button when the email has an attachment; clicking opens `<AttachmentViewer>`.
- Implement the haunted polaroid variant (Mara facing camera) in `AttachmentViewer` at `hauntingLevel === 2`.

**Outputs:** `src/components/RawHeaders.tsx`, `src/components/Modal.tsx`, `src/components/AttachmentViewer.tsx`, updated `src/components/MessageView.tsx`

---

## Phase 3 — Core story loop (target: Dec 1)

### T-8: Serverless reply classifier
**Can start:** independently (no front-end dependency)  
**Owner:** 1 person

- Create `api/classify-reply.ts` as a Vercel Edge/Node serverless function.
- Accept `POST` with body `{ character: 'nell' | 'dale', playerText: string }`.
- Build the system prompt from the character voice + fixed intents (hard-code the intent list from `replyBranches.ts` — do not import from `src/`).
- Call the AI API (Anthropic Claude preferred; OpenAI as fallback). Key from `process.env.ANTHROPIC_API_KEY`.
- Validate the returned `intent` against `VALID_INTENTS[character]`. If invalid, substitute `OFF_TOPIC`.
- On any error/timeout: return HTTP 200 `{ intent: 'OFF_TOPIC', flavorReply: '<pre-written fallback>' }`.
- Create `.env.example` with `ANTHROPIC_API_KEY=` and `OPENAI_API_KEY=` (empty values).
- Confirm `.env` is listed in `.gitignore`.
- Test the function with `curl` or a local Vercel dev server (`vercel dev`).

**Outputs:** `api/classify-reply.ts`, `.env.example`, updated `.gitignore`

---

### T-9: Reply composer and branching logic
**Can start:** after T-6, T-8  
**Owner:** 1 person

- Create `src/components/ComposeReply.tsx`:
  - Textarea + Send button.
  - On Send: `POST /api/classify-reply`; on success dispatch `SEND_REPLY`; on failure use `OFF_TOPIC` fallback from `replyBranches.ts`.
  - After dispatch, run `rules.getSideEffects` to get `DelayedAction[]` and execute them (haunting escalation, email unlocks, ending trigger).
  - First reply ever (hauntingLevel === 0 before send) triggers: `SET_HAUNTING(1)`, `UNLOCK_EMAIL('e4')` after 1800 ms, `UNLOCK_EMAIL('e6')` after 3500 ms.
  - Dale's `ASKS_QUESTIONS` branch fires `SET_HAUNTING(Math.min(1, state.hauntingLevel + 1))` — it raises haunting to at most level 1. Level 2 is reached only by the clue-2 + clue-5 condition, never from Dale's reply branch alone.
  - Add the sent reply to a sent-folder view: dispatch `SET_FOLDER`-compatible info so the email appears in Sent.
- In `MessageView.tsx`, render `<ComposeReply />` for emails with `character` set.
- Render the reply thread (previous `repliesSent[emailId]`) below the email body in `MessageView`.

**Outputs:** `src/components/ComposeReply.tsx`, updated `src/components/MessageView.tsx`

---

### T-10: Ghost draft and endings
**Can start:** after T-7, T-9  
**Owner:** 1 person

- Create `src/components/GhostDraftComposer.tsx`:
  - Lists found clues as checkboxes. Dispatch `TOGGLE_ATTACHED_CLUE` on each change.
  - Send button: `"{n}/6 evidence attached — SEND TO POLICE"`.
  - On Send: call `rules.endingCondition`, dispatch `TRIGGER_ENDING`.
- Create `src/components/EndingScreen.tsx`:
  - Overlay rendered by `MailClient` when `currentEnding !== 'none'`.
  - Ending A: green CRT terminal, modem-bar animation to 100%, final Mara message, "Play Again" reloads.
  - Ending B: dark-red terminal, bouncing sent-items list, title bar + status bar use `playerHandle`, "Reboot Drive" reloads.
- In `MessageView.tsx`, render `<GhostDraftComposer />` for `isGhostDraft` emails. Reading the ghost draft for the first time dispatches `LOG_CLUE(6)`.
- In `MailClient.tsx`, render `<EndingScreen />` as a fixed overlay when `currentEnding !== 'none'`.

**Outputs:** `src/components/GhostDraftComposer.tsx`, `src/components/EndingScreen.tsx`, updated `src/components/MessageView.tsx`, updated `src/components/MailClient.tsx`

---

## Phase 4 — Full story and polish (target: Dec 2–3)

### T-11: Vercel deployment config
**Can start:** after T-8 (front end can be deployed separately; needs API for full smoke test)  
**Owner:** 1 person

- Create `vercel.json` to proxy `/api/*` correctly in both dev and production.
- Confirm `vercel dev` runs both the front end and the API locally.
- Document deployment steps in `README.md` (env variable setup, `vercel --prod`).
- Smoke-test the full classify-reply function in production against a real key.

**Outputs:** `vercel.json`, updated `README.md`

---

### T-12: Mutations and haunting-level escalation polish
**Can start:** after T-6, T-9  
**Owner:** 1 person

- Verify all 4 email mutations render correctly at their respective haunting levels (see REQ-14.1–14.4).
  - Email 3 level 1: "accident" in `<s>` strikethrough.
  - Email 3 level 2: extra last line.
  - Email 1 level 2: full body replacement.
  - Email 4 level 2: full body replacement.
  - Email 2 level 2: polaroid canvas redraws with haunted variant.
- Verify the `+1 unread count` oddity at level 0.
- Verify that email 7 (nightly backup) arrives when: (a) the player plays dumb with Dale, or (b) raw headers on email 4 are opened.
- Verify the 23:47 clue + keycard clue together trigger haunting level 2 and the ghost draft appears in Drafts.
- Fix any state-transition bugs found during this verification pass.

**Outputs:** no new files; fixes/adjustments to existing components and rules.

---

### T-13: Audio effects
**Can start:** after T-4 (needs first-click guarantee)  
**Owner:** 1 person

- Create `src/effects/useAudio.ts`: Web Audio API hook with `playModem()`, `playKeyClick()`, `playGlitch()`. Lazy context initialisation on first user interaction.
- Plug `playModem` into `DialUpSync` (on animation start), and the "Check Mail" button in `MailClient`.
- Plug `playKeyClick` into the reply textarea `onKeyDown` in `ComposeReply`.
- Plug `playGlitch` into the `SET_HAUNTING` action side-effect (play when haunting level increases).
- If `AudioContext` is unavailable or blocked, all calls are no-ops.
- Verify no audio plays before the first user click.

**Outputs:** `src/effects/useAudio.ts`, updated `LoginScreen.tsx`, `MailClient.tsx`, `ComposeReply.tsx`

---

### T-14: Accessibility and reduced-motion pass
**Can start:** after T-5, T-13  
**Owner:** 1 person

- Audit all interactive elements for accessible labels (login form input + button, folder items, email rows, toolbar buttons, attachment open buttons, reply send button, ghost draft send button, clue checkboxes, modal close button).
- Add `aria-label` or `aria-describedby` where missing.
- Verify `@media (prefers-reduced-motion)` in `glitch.css` replaces all translate/scale animations with opacity pulse only.
- Verify keyboard navigation: Tab through folder list, email rows (focusable `<tr>` with `tabIndex={0}` + `onKeyDown Enter`), toolbar buttons, reply textarea.
- Check that no focus trap exists when a modal is open (modal should trap focus while open, release on close).

**Outputs:** updated components and `glitch.css`

---

### T-15: Demo reset, status bar polish, and final QA
**Can start:** after T-10, T-12  
**Owner:** 1 person

- Wire "Reset Demo" button in toolbar to `dispatch({ type: 'RESET' })` — this returns the reducer to `initialState` without a page reload. The user returns to the login screen immediately.
- Confirm `Ctrl+Shift+R` also dispatches `RESET` (not `location.reload()`).
- Status bar left side: shows "Receiving 1 new message..." during email spawn delays; reverts to "Connected: 14.4 kbps (Recovered Spool)" after.
- Walk the full 3-minute demo path from `STORY.md §3-minute demo path` and confirm every step works end-to-end.
- Walk Ending B path (accuse Dale) and confirm it triggers immediately.
- Fix any cosmetic bugs (column widths, bevel rendering, font fallbacks).
- Update `README.md` with the demo path and a note about the offline fallback.

**Outputs:** updated `MailClient.tsx`, `README.md`, bug fixes across components

---

### T-16: Property-based tests (Vitest + fast-check)
**Can start:** after T-2  
**Owner:** 1 person

- Install `vitest` and `fast-check` as `devDependencies`.
- Add a `"test"` script to `package.json`: `vitest run` (single-pass, no watch mode).
- Create `src/game/rules.test.ts`. Use fast-check arbitraries to generate random but structurally valid sequences of `Action` values, fold them through the reducer starting from `initialState`, and assert the following four properties:

  1. **Haunting never decreases** — for any action sequence that contains no `TRIGGER_ENDING('A')`, the `hauntingLevel` values across the fold are non-decreasing.
  2. **Level 2 ⟹ clues 2 and 5 found** — after any sequence, if `hauntingLevel === 2` then both `foundClues.has(2)` and `foundClues.has(5)` are true.
  3. **Ending A ⟹ evidence requirements met** — after any sequence, if `currentEnding === 'A'` then `attachedClues.size >= 3` and `(attachedClues.has(2) || attachedClues.has(5))`.
  4. **Ghost draft never unlocked below level 2** — after any sequence, `unlockedEmails.has('e8')` implies `hauntingLevel >= 2`.

- Confirm `npm test` (i.e., `vitest run`) passes with all four properties holding.
- Confirm `npm run dev` and `npm run build` are unaffected.

**Outputs:** `src/game/rules.test.ts`, updated `package.json` (`devDependencies` + `test` script)

---

## Dependency graph summary

```
T-1 (scaffold + CSS)
  ├─ T-2 (game store)          ──────────────────┐
  ├─ T-3 (story content)       ──────────────────┤
  │                                              │
  T-4 (login screen) ← T-1, T-2                 │
  T-5 (mail client shell) ← T-1, T-2            │
  T-6 (email list + msg view) ← T-2, T-3 ───────┤
  T-8 (serverless API) ← independent            │
  T-16 (property tests) ← T-2                   │
                                                 ↓
  T-7 (headers + attachments) ← T-6
  T-9 (composer + branching) ← T-6, T-8
     └─ T-10 (ghost draft + endings) ← T-7, T-9
         └─ T-12 (mutations polish) ← T-6, T-9
         └─ T-15 (final QA) ← T-10, T-12

  T-11 (Vercel deploy) ← T-8
  T-13 (audio) ← T-4
  T-14 (a11y) ← T-5, T-13
```

## Suggested parallel work streams

| Person | Day 1 (Nov 30) | Day 2 (Dec 1) | Day 3 (Dec 2) | Day 4 (Dec 3) | Day 5 (Dec 4) |
|---|---|---|---|---|---|
| A | T-1, T-2 | T-4, T-5 | T-9 | T-10, T-15 | buffer / QA |
| B | T-3 | T-6 | T-7 | T-12, T-14 | buffer / QA |
| C | T-8 | T-11, T-16 | T-13 | T-14 | buffer / QA |

> Ending A is fully playable once T-1 through T-10 are complete — target end of Dec 1.
> Polish tasks (T-11 through T-15) fill Dec 2–3, leaving Dec 4 as buffer.
