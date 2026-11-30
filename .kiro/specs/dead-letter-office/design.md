# Dead Letter Office — Design

## Architecture overview

```
src/
  main.tsx                 — mounts <App /> into #root
  App.tsx                  — wraps <GameProvider>, renders <LoginScreen> or <MailClient> (gates on state.booted)
  game/
    types.ts               — all shared TypeScript types (EmailId, ClueId, GameState, Action, etc.)
    store.tsx              — GameContext, GameProvider (useReducer), useGame hook
    reducer.ts             — pure reducer: handles all actions, enforces invariants
    rules.ts               — side-effect-free helpers: shouldUnlockEmail, checkHauntingEscalation, endingCondition
    rules.test.ts          — Vitest + fast-check property-based tests (see REQ-20.2)
  content/
    emails.ts              — 8 EmailDef objects (see REQ-3.2)
    clues.ts               — 6 ClueDef objects
    replyBranches.ts       — fixed intent branches for Nell and Dale
    mutations.ts           — per-email, per-level body/attachment overrides (re-exported from emails.ts)
  components/
    LoginScreen.tsx        — boot log + handle input + dial-up progress bar
    DialUpSync.tsx         — animated progress bar sub-component
    MailClient.tsx         — outer chrome: title bar, toolbar, workspace, status bar
    Sidebar.tsx            — folder list + ClueNotebook
    FolderList.tsx         — Inbox / Drafts / Sent folder items with counts
    EmailList.tsx          — the email table pane
    MessageView.tsx        — reading pane: meta, raw headers, body, attachment bar, reply thread
    RawHeaders.tsx         — dark CRT headers panel (toggled)
    AttachmentViewer.tsx   — modal: image (canvas polaroid) or text viewer
    ComposeReply.tsx       — textarea + Send for Nell/Dale emails
    GhostDraftComposer.tsx — evidence checkboxes + Send for the ghost draft
    ClueNotebook.tsx       — sidebar clue list with counter
    EndingScreen.tsx       — full-screen overlay for Ending A and Ending B
    Modal.tsx              — reusable Win98 modal window wrapper
  effects/
    useCRTOverlay.ts       — attaches haunting-level class to <body>, exported as a hook
    useAudio.ts            — Web Audio API synthesis; initialised on first user click
    glitch.css             — keyframe animations (flicker, heavyGlitch, glitch-text, reduced-motion)
  index.css                — Win98 variables, bevel utilities, global resets
api/
  classify-reply.ts        — Vercel serverless function
public/
  audio/                   — (optional) pre-recorded fallback .wav files if Web Audio synthesis isn't enough
```

---

## Data model

### EmailDef (src/content/emails.ts)

```ts
type HauntingLevel = 0 | 1 | 2;

interface AttachmentDef {
  filename: string;
  type: 'polaroid' | 'text';
  grantsClue: ClueId;
  text?: string;             // only for 'text' type
}

interface EmailDef {
  id: EmailId;
  folder: 'inbox' | 'drafts';
  from: string;
  subject: string;
  date: string;
  rawHeaders: string;
  body: Record<HauntingLevel, string>;
  attachment?: AttachmentDef;
  grantsHeaderClue?: ClueId;
  character?: 'nell' | 'dale';
  isGhostDraft?: boolean;
  // Unlock condition evaluated by rules.ts, not stored in state
  appearsAt: UnlockCondition;
}
```

`UnlockCondition` is a discriminated union:
- `{ type: 'always' }` — in inbox from start
- `{ type: 'level', min: HauntingLevel }` — appears when haunting ≥ min
- `{ type: 'trigger', event: GameEventName }` — appears when a specific action has fired

### GameState (src/game/types.ts)

```ts
interface GameState {
  playerHandle: string;
  booted: boolean;           // true only after BOOT_COMPLETE; gates MailClient render
  hauntingLevel: HauntingLevel;
  unlockedEmails: ReadonlySet<EmailId>;
  readEmails: ReadonlySet<EmailId>;
  foundClues: ReadonlySet<ClueId>;
  repliesSent: Readonly<Record<EmailId, ReplyThread[]>>;
  attachedClues: ReadonlySet<ClueId>;
  currentEnding: 'none' | 'A' | 'B';
  selectedEmailId: EmailId | null;
  activeFolder: 'inbox' | 'drafts' | 'sent';
  showRawHeaders: boolean;
}

interface ReplyThread {
  sender: string;   // player handle or character name
  text: string;
}
```

### Actions (src/game/types.ts)

```ts
type Action =
  | { type: 'SET_HANDLE'; handle: string }
  | { type: 'BOOT_COMPLETE' }
  | { type: 'SELECT_EMAIL'; id: EmailId }
  | { type: 'TOGGLE_RAW_HEADERS' }
  | { type: 'UNLOCK_EMAIL'; id: EmailId }
  | { type: 'LOG_CLUE'; id: ClueId }
  | { type: 'SET_FOLDER'; folder: 'inbox' | 'drafts' | 'sent' }
  | { type: 'SET_HAUNTING'; level: HauntingLevel }
  | { type: 'SEND_REPLY'; emailId: EmailId; playerText: string; flavorReply: string; character: 'nell' | 'dale' }
  | { type: 'TOGGLE_ATTACHED_CLUE'; clueId: ClueId }
  | { type: 'TRIGGER_ENDING'; ending: 'A' | 'B' }
  | { type: 'RESET' }
```

---

## Reducer logic (src/game/reducer.ts)

The reducer is pure (no side-effects). Rules:

- `SET_HANDLE`: stores player handle, used in Ending B.
- `BOOT_COMPLETE`: sets `booted = true`. `App.tsx` renders `<MailClient>` only when `booted` is true, so the dial-up sync animation always completes before the inbox appears.
- `SELECT_EMAIL`: sets `selectedEmailId`, adds to `readEmails`, resets `showRawHeaders`.
- `TOGGLE_RAW_HEADERS`: flips `showRawHeaders`.
- `UNLOCK_EMAIL`: adds email id to `unlockedEmails`.
- `LOG_CLUE`: adds to `foundClues`; re-checks haunting escalation via `rules.checkHauntingEscalation` — if clues 2+5 are both found and level < 2, appends a `SET_HAUNTING(2)` application.
- `SET_HAUNTING`: sets level if strictly higher than current (`newLevel > state.hauntingLevel` only); at level 2 also adds ghost draft (`e8`) to `unlockedEmails`.
- `SEND_REPLY`: appends player text + AI flavor reply to `repliesSent[emailId]`; also adds the reply to `sent` implied by producing a "sent" record (components can derive a sent-folder list from `repliesSent` keys).
- `TRIGGER_ENDING`: sets `currentEnding`.
- `RESET`: returns to `initialState`.

---

## Side-effects from components (dispatch sequences)

Components call `dispatch` and schedule secondary `dispatch` calls via `setTimeout` for delayed email arrivals. This keeps the reducer pure while still producing timed effects.

Example — first reply sent:
```
dispatch({ type: 'SEND_REPLY', ... })
// component sees hauntingLevel was 0, dispatches:
dispatch({ type: 'SET_HAUNTING', level: 1 })
setTimeout(() => dispatch({ type: 'UNLOCK_EMAIL', id: 'e4' }), 1800)
setTimeout(() => dispatch({ type: 'UNLOCK_EMAIL', id: 'e6' }), 3500)
```

The rule for "which secondary dispatches to fire" is encoded in `src/game/rules.ts` as pure functions that return a list of `DelayedAction`, which components execute.

---

## Component responsibilities

### LoginScreen
- Renders boot log, text input, submit button.
- On submit: dispatches `SET_HANDLE`, starts the dial-up sync animation, dispatches `BOOT_COMPLETE` on completion.
- Plays modem audio on mount (after the button click that submitted the form is the first user interaction).

### MailClient
- Reads `hauntingLevel` from context, applies `haunting-{n}` class to the wrapper.
- Renders `Sidebar`, `EmailList`, `MessageView` in the two-pane layout.
- Renders `EndingScreen` as an overlay when `currentEnding !== 'none'`.

### MessageView
- Reads selected email from `emails.ts` by `selectedEmailId`.
- Derives `bodyText = email.body[hauntingLevel]`.
- If `showRawHeaders`, renders `<RawHeaders />`.
- If the email has an attachment, renders `<AttachmentViewer />` trigger button.
- If `email.character` is set, renders `<ComposeReply />`.
- If `email.isGhostDraft`, renders `<GhostDraftComposer />`.

### ComposeReply
- On Send: calls `api/classify-reply`, dispatches `SEND_REPLY` with the flavor reply.
- On API failure: uses the scripted `OFF_TOPIC` fallback from `replyBranches.ts`.
- After dispatch, runs the side-effects from `rules.ts` (haunting escalation, email unlocks, ending trigger).
- Dale's `ASKS_QUESTIONS` branch increments haunting by 1, **capped at level 1**. It never triggers level 2 directly; level 2 is reached only when clues 2 and 5 are both found.

### GhostDraftComposer
- Lists found clues as checkboxes. Each toggle dispatches `TOGGLE_ATTACHED_CLUE`.
- Send button label: `"{n}/6 evidence attached — SEND TO POLICE"`.
- The send button's visible destination is `police@hollowbrook.gov` (matching the ghost draft's `To:` header and the original bounce address in email 4).
- On Send: evaluates ending condition via `rules.endingCondition`, dispatches `TRIGGER_ENDING`.

### AttachmentViewer
- For `type: 'polaroid'`: renders a `<canvas>` and draws the pixel-art polaroid (haunted variant at level 2).
- For `type: 'text'`: renders the text in `<pre>`.
- On open: dispatches `LOG_CLUE` for the attachment's `grantsClue`.

### RawHeaders
- Purely presentational: renders the `rawHeaders` string in a CRT-styled `<pre>`.
- Clue dispatch happens in `MessageView` when `TOGGLE_RAW_HEADERS` fires (not inside `RawHeaders` itself).

### ClueNotebook
- Reads `foundClues` and maps to `clueDefs` from `clues.ts`.
- Renders each found clue as a sticky-note card (yellow, `#ffffe1`).

### EndingScreen
- Overlay rendered by `MailClient` when `currentEnding !== 'none'`.
- Ending A: green CRT terminal style, dial-up bar, final Mara message, "Play Again" button.
- Ending B: dark red terminal, bouncing sent items list, account-name rewrite in title bar, "Reboot Drive" button.

---

## Serverless function design (api/classify-reply.ts)

```
POST /api/classify-reply
Body: { character: 'nell' | 'dale', playerText: string }
Response: { intent: string, flavorReply: string }
```

### System prompt structure
```
You are classifying a player reply in a 1999 horror webmail game.
Character: {character name and voice from STORY.md}
Fixed intents for this character: {list from replyBranches.ts}
Rules:
  - Return JSON: { "intent": "<one of the listed values>", "flavorReply": "<1–2 sentences in-character>" }
  - flavorReply must be in the character's voice.
  - Never add new clues, change facts, or skip story steps.
  - If the reply does not match any intent, use "OFF_TOPIC".
Player reply: {playerText}
```

### Validation
After receiving the AI response, the function checks `intent` against `VALID_INTENTS[character]`. Invalid → returns `OFF_TOPIC` fallback.

### Offline fallback
On any error, timeout, or parse failure: return HTTP 200 with `{ intent: 'OFF_TOPIC', flavorReply: <pre-written string from replyBranches.ts> }`.

---

## CSS architecture

`src/index.css` defines:
```css
:root {
  --win-bg: #c0c0c0;
  --win-dark: #808080;
  --win-darker: #404040;
  --win-light: #ffffff;
  --win-blue: #000080;
  --win-blue-light: #1084d0;
  --crt-green: #33ff33;
  --blood-red: #990000;
}
/* .bevel-out, .bevel-in utility classes */
/* button base styles */
/* global reset */
```

`src/effects/glitch.css` defines:
- `@keyframes flicker` — opacity dip, used at level 1
- `@keyframes heavyGlitch` — translate + opacity, used at level 2
- `.haunting-1 .crt-overlay { animation: flicker ... }`
- `.haunting-2 .crt-overlay { animation: heavyGlitch ... }`
- `.glitch-text { color: #990000; text-shadow: 1px 0 #ff0000, -1px 0 #00ffff }`
- `@media (prefers-reduced-motion)` — replaces all translate/scale with opacity-only pulse

---

## Audio design (src/effects/useAudio.ts)

Synthesised via Web Audio API (no audio file dependencies for MVP):
- **Modem dial-up**: sequence of oscillators at different frequencies; plays on login completion and "Check Mail".
- **Keystrokes**: short noise burst on each keydown in the reply textarea.
- **Glitch burst**: sawtooth oscillator sweep; plays on each haunting level increase.

`useAudio` hook returns `{ playModem, playKeyClick, playGlitch }`. Audio context is created lazily on first user interaction (mount button click). If `AudioContext` is unavailable, all functions are no-ops.

---

## Routing

No router needed. The app has two top-level states: `booted === false` → `<LoginScreen>`, `booted === true` → `<MailClient>`. `booted` is set by the `BOOT_COMPLETE` action, which `LoginScreen` dispatches only after the dial-up sync animation finishes. Setting `playerHandle` (via `SET_HANDLE`) does not trigger the transition — the sync bar must complete first.

---

## Vercel deployment

`vite.config.ts` — no changes needed; Vite outputs `dist/` for the front end.  
`api/classify-reply.ts` — Vercel auto-detects the `api/` directory and deploys it as a serverless function.  
`vercel.json` — may need a rewrite rule if the dev proxy isn't configured; see task T-11.

### Environment variables
| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Primary AI key (Anthropic Claude) |
| `OPENAI_API_KEY` | Alternative (OpenAI) |

Only one is needed. The function tries `ANTHROPIC_API_KEY` first.

---

## Polaroid canvas rendering

The polaroid is drawn programmatically on a 256×192 `<canvas>`:
- Dark server-room background
- Blocky CRT monitor silhouette with the sticky note "DW = ROOT??" visible
- Mara silhouette: at level 0–1 she is turned away; at level 2 she faces the camera with visible eyes (red pixel highlights)
- Scanline grain pass at the end

This avoids any image file dependency for the MVP.

---

## Open questions resolved for the spec

| Question (from STORY.md) | Decision |
|---|---|
| Player name for Ending B: ask on login or fixed "guest"? | Ask on login (REQ-1.2). The handle is used in Ending B title bar / status bar. |
| Nell's emails: timers or triggers? | Triggers only (simpler, demo-reliable). Email 5 arrives ~2.2 s after a valid Nell reply. |
| Art: real photos or pixel-art polaroid? | Pixel-art polaroid drawn on `<canvas>` (no asset dependency). |
