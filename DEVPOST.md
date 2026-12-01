# Dead Letter Office: Devpost Submission

Live demo: https://dead-letter-office-six.vercel.app/
Repo: https://github.com/AIVIETNAM-AIO-felixdoit/dead-letter-office (MIT)

## Tagline

We resurrected the 1999 chain email, and this time replying actually changes what happens.

## Category: Resurrection

We are submitting to **Resurrection**. The haunted interface also fits the Costume Contest brief, so both are explained below, but Resurrection is our category.

**Resurrection.** We brought back a dead piece of software: a Windows 98 era dial-up webmail client. You mount a recovered hard drive from a defunct ISP (Hollowbrook Online), watch the inbox sync at 14.4 kbps, and read mail from 1999 in a faithful Win98 window with bevelled buttons, a folder tree and a raw-headers view. Inside it is a playable mystery. The dead sysadmin, Mara Vance, "bounces" around the server and can only speak through MAILER-DAEMON errors, mutated emails and an unsent draft. The old format is the game: the clues are timestamps, `X-Filter` headers and attachments, the things a 1999 mail client actually showed.

**Costume Contest.** The whole interface is the costume. A horror story wears the skin of a mail client: Win98 chrome, a green-on-black CRT boot screen, a scanline overlay that flickers at haunting level 1 and glitches at level 2, a pixel-art polaroid drawn on a canvas, and a synthesized modem handshake. The costume changes as the haunting grows. The title bar turns dark red and email bodies rewrite themselves.

## Who It's For and Why It Matters

Most people never look past the From line of an email, and phishing and spoofed mail rely on that. Dead Letter Office makes reading an email's metadata the core skill of the game. To solve the mystery you have to:

- open **raw headers** and notice that a message's `Date:` (when it was written) differs from when it was delivered,
- trace **Received:** hops to see which machine really sent a message,
- spot an **`X-Filter`** rule that silently blocked mail,
- treat attachments and logs as evidence instead of trusting what the message body claims.

These are the same habits that help people spot a spoofed or tampered email in real life. The audience is mystery and narrative-game players, and anyone curious about how email actually works. They learn by playing, without reading a tutorial.

## Inspiration

Three things:

1. **Win98 webmail nostalgia.** The grey bevels, the "Connected: 14.4 kbps" status bar, the modem screech.
2. **Psychological mystery.** A real email client is already a place where information is hidden in plain sight. The sender, the date header and the "who was CC'd" are all evidence.
3. **Found-footage storytelling.** You are not told a story. You recover a drive and read what is on it. The mystery of how Mara died is assembled from documents, the way found-footage horror assembles it from recordings.

## What It Does

You log in as a technician, mount the drive, and investigate Mara's mailbox.

- **Inbox investigation.** Eight emails (seven plus a ghost draft) from Nell (Mara's sister), Dale (the ISP owner), MAILER-DAEMON, a backup daemon and the sysop. New mail arrives on delays after you act.
- **Raw headers and attachments.** "View Raw Headers" reveals the clues that matter: a `Date:` of 23:47, 28 minutes before the fire was reported, and an `X-Filter: DW-BLOCK` header showing Mara's message to the police was silently blocked. Attachments (a polaroid, her notes, a keycard log) log evidence to a clue notebook automatically.
- **Free-text replies to Nell and Dale.** You type whatever you want. An AI classifier maps your reply to one of a fixed set of intents (for example honest, asks about Mara, pretends to be Mara, plays dumb, accuses Dale) and writes a line or two of in-character flavor. The plot moves only through scripted branches, so the mystery stays solvable.
- **Haunting escalation (levels 0, 1, 2).** Level 0 is a quiet inbox with small oddities (the unread count is off by one). Your first reply raises it to level 1: a bounce arrives, read emails start to mutate, the screen flickers. Finding both the 23:47 timestamp and the keycard log raises it to level 2: heavy glitches, rewritten emails, and a ghost draft appears in Drafts.
- **Two endings.** Attach at least three clues (including the timestamp or the keycard log) to Mara's ghost draft and press Send to reach **Ending A, "Delivered"**: the message finally reaches the police and Mara says goodbye. Accuse Dale, or send the draft without enough evidence, and you reach **Ending B, "Return to Sender"**: your sent mail bounces back one message at a time, the account name changes to yours, and you become the new dead letter.

## How We Built It & Kiro Workflow

**Stack.** React 19, TypeScript (strict) and Vite. All styling is hand-written CSS with no UI framework: Win98 bevel utilities, CRT scanlines, flicker and glitch keyframes. Audio is synthesized with the Web Audio API (dial tones, modem screech, keystroke clicks, glitch sweeps), so the repo ships zero audio files and zero image files. The polaroid is drawn on a `<canvas>`. Game state is one React context and reducer, with the game rules in pure functions in `src/game/`. Components only read state and dispatch.

**Pre-existing work, disclosed.** Early in the submission period one teammate made a single-file UI mockup with Gemini to agree on the look (`reference/gemini-mockup.html`). It is kept in the repo as a visual reference only. None of its code was copied; the app was built from the spec in Kiro. The project starts from the standard Vite + React + TypeScript template.

**AI, with limits.** Replies go to a Vercel serverless function, `/api/classify-reply`. The API key is read from an environment variable and never reaches the browser. The model may only choose one of the fixed intents and write a line of flavor. The function validates the intent against a hard-coded list. If the call fails, times out, or no key is set, the client falls back to a deterministic keyword classifier (`src/game/offlineClassifier.ts`) and the scripted reply, so every branch is reachable offline.

**Kiro workflow.**

- **Specs (`.kiro/specs/dead-letter-office/`).** `requirements.md`, `design.md` and `tasks.md` came first. `tasks.md` breaks the project into 16 tasks (T-1 to T-16) with explicit "can start after" dependencies and a dependency graph. That let three people work in parallel from day one: foundation, content and serverless API at the same time, then the UI pieces, then the story loop. Every task had to leave `npm run dev` working, so merges stayed safe.
- **Steering (`.kiro/steering/`).** Three always-on files: `product.md` (STORY.md is the source of truth; AI may only classify and add flavor; the demo must work offline), `tech.md` (stack, `prefers-reduced-motion`, keys never committed) and `structure.md` (no game rules inside components). These rules stopped drift. Generated code kept putting logic in `src/game/` and content in `src/content/`, and nobody had to repeat the rules.
- **Hooks (`.kiro/hooks/`).** Two agent hooks. *Story consistency check* fires when anything in `src/content/` is saved and compares emails, clues and reply branches with `STORY.md`. *Run tests on game logic save* runs `npm test` when game logic or a component is saved.
- **Where Kiro caught edge cases.** We asked Kiro to write property-based tests (Vitest + fast-check) for four invariants from the spec. Running them immediately found three real reducer bugs that no component currently triggered: `SET_HAUNTING(2)` could be dispatched without clues 2 and 5, `UNLOCK_EMAIL('e8')` could reveal the ghost draft below level 2, and `TRIGGER_ENDING('A')` could succeed with no evidence. The reducer now enforces all three itself. Kiro also resolved a merge conflict when two teammates built the reply composer in parallel: it kept the version already on `main` and re-applied only the audio change on top.

## Challenges We Ran Into

- **Contradictions in a branching story.** Replies, timed email arrivals and clue discoveries can happen in many orders. A player could reach a state the story cannot explain (a ghost draft before the haunting, a "delivered" ending with no evidence). We moved the guarantees into the reducer as invariants and covered them with property tests that fold random action sequences through it.
- **Playable with zero API keys.** The demo cannot depend on a model call. We built a keyword classifier that maps text to the same intents, and the client uses it on any failure, timeout or `OFF_TOPIC` result. The scripted replies are used verbatim.
- **Glitches vs. accessibility.** A haunted UI wants flicker and shaking. Some players cannot have that. Under `prefers-reduced-motion` the translate and scale animations become gentle opacity pulses, transitions are removed, and the ending animations switch off. Modals trap focus, the ending screens are labelled dialogs, and the background app is `inert` while one is open.

## Accomplishments That We're Proud Of

- All 16 tasks in the spec shipped, and the full path from login to both endings is playable on the live site.
- 84 passing automated tests, including property-based tests that check the story invariants and tests for every email mutation and unlock delay.
- Authentic zero-asset presentation: the dial-up modem, keystroke clicks and glitch sounds are synthesized with Web Audio, and the polaroid and CRT effects are drawn in code.
- A story where the AI can never break the plot, because it only chooses a branch.

## What We Learned & What's Next

**Learned.** Writing the rules down before the code (spec, steering) made parallel work cheap. Putting game rules in pure functions made them testable in a way UI code never would be. The strongest constraint on an AI feature was deciding what it is not allowed to do.

**Next.**
- Voice synthesis for Mara's voicemail fragments, played as corrupted audio attachments.
- More haunting side-threads: other customers whose mail Dale read.
- A case format, so other writers can add their own mystery by editing data files in `src/content/`.

## Demo Video Shot List (2–3 Minutes)

| Time | Shot | What to show / say |
|---|---|---|
| 0:00–0:10 | Title card, then the login screen | "Dead Letter Office: a haunted 1999 webmail client." Type a handle, click MOUNT DRIVE. |
| 0:10–0:25 | Dial-up sync | The progress bar fills with the modem sound. Inbox opens at level 0. Point out the unread count being off by one. |
| 0:25–0:50 | Clues at level 0 | Open Nell's email, open `polaroid.jpg` (sticky note "DW = ROOT??"). Open Dale's "In memory of Mara", click **View Raw Headers**: the 23:47 date. The clue notebook fills. |
| 0:50–1:15 | Replies and haunting 1 | Reply to Nell in plain text. The screen flickers, the MAILER-DAEMON bounce arrives, Dale's email now strikes through "accident". Reply to Dale ("sure, I'll delete it") and the backup email arrives. |
| 1:15–1:35 | Haunting 2 | Open `keycard_log.txt`. With the 23:47 and 23:40 clues, the title bar turns red, bodies glitch, and the ghost draft appears in Drafts. |
| 1:35–1:55 | Ending A | Open the draft, tick at least three clues, press SEND TO POLICE. The bar crawls to 100%, "Message delivered", Mara's last message. |
| 1:55–2:05 | Ending B (quick) | Press Reset, then reply to Dale accusing him. Show the bouncing sent items and the player's name in the title bar. |
| 2:05–2:20 | Kiro: specs | Open `.kiro/specs/dead-letter-office/`. Scroll `tasks.md` to the dependency graph and the three-person parallel table. |
| 2:20–2:30 | Kiro: steering and hooks | Show `.kiro/steering/` (`product.md`, `tech.md`, `structure.md`), then `.kiro/hooks/` and the story-consistency hook running after a save in `src/content/`. |
| 2:30–2:50 | Kiro: one concrete moment | Run `npm test`. Show `rules.test.ts` and explain that the first run caught three reducer bugs (a level-2 jump without clues, ghost draft unlocked early, Ending A without evidence). Optionally show the merge conflict on the audio PR and how it was resolved. |
| 2:50–3:00 | Close | Live URL on screen, Resurrection + Costume Contest, "We resurrected the chain email." |

Tip: pre-load the demo path from the README ("3-minute demo path") and use **Reset Demo** (or Ctrl+Alt+R) between takes. The game works with no API key, so the recording does not depend on the AI call.

## Bonus: Optional Social Blitz Post

```
#KiroweenHackathon26 We resurrected the 1999 chain email. Dead Letter Office is a haunted Win98 webmail client with a murder mystery inside: read raw headers, reply to the living, and decide if a dead sysadmin's last email finally gets delivered. Built with Kiro specs, steering and hooks. Play it: https://dead-letter-office-six.vercel.app/
```
