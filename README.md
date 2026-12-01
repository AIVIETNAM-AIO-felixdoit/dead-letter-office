# Dead Letter Office

A haunted 1999 webmail client with a mystery inside. Read the mail, dig through raw headers and bounce-backs, reply to the characters, and decide whether a dead woman's last email finally gets delivered.

Kiroween hackathon entry by team Kiroo. Categories: Resurrection, Costume Contest.

## Run it

```bash
npm install
npm run dev
```

## Reply classifier API (`api/classify-reply.ts`)

`POST /api/classify-reply` with `{ "character": "nell" | "dale", "playerText": "..." }` returns `{ intent, flavorReply }`. The AI only picks one of the fixed intents and writes 1–2 lines of flavor. Without a key, or on any error or timeout, it returns HTTP 200 with `OFF_TOPIC` and a pre-written reply, so the game works offline.

## Deploy to Vercel

1. `npm i -g vercel` and `vercel login`.
2. `vercel link` in this folder (framework preset: Vite).
3. Add the key (one is enough; Anthropic is tried first):
   ```bash
   vercel env add ANTHROPIC_API_KEY production
   vercel env add OPENAI_API_KEY production   # optional alternative
   ```
   Optional overrides: `ANTHROPIC_MODEL`, `OPENAI_MODEL`.
4. `vercel --prod`.
5. Smoke test:
   ```bash
   curl -X POST https://<your-app>.vercel.app/api/classify-reply \
     -H "content-type: application/json" \
     -d '{"character":"dale","playerText":"you started the fire"}'
   ```
   Expect `"intent":"ACCUSES"`. `OFF_TOPIC` with the scripted reply means the key is missing or the call failed.

### Local API

Copy `.env.example` to `.env` (git-ignored) and fill in a key. Run `vercel dev` (serves the front end and `/api` on port 3000). Plain `npm run dev` has no API; Vite proxies `/api` to `http://localhost:3000` (override with `API_PROXY_TARGET`), and the client falls back to the offline reply if nothing answers.

## Tests

`npm test` runs Vitest once (property-based tests with fast-check live in `src/game/rules.test.ts`; mutation and unlock-delay tests in `src/game/mutations.test.ts`; keyword classifier tests in `src/game/offlineClassifier.test.ts`).

## 3-minute demo path

Walk these steps to reach Ending A from a fresh load:

1. **Login** — type any handle (or leave blank for `guest`), click **MOUNT DRIVE**, wait for the dial-up bar to fill.
2. **Inbox level 0** — three emails visible. Open **"are you there??"** (Nell), then click the 📎 `polaroid.jpg` attachment. The sticky note **"DW = ROOT??"** is Clue 1.
3. **Raw headers** — open **"In memory of Mara"** (Dale), click **View Raw Headers**. The `Date:` line reads `23:47` — 28 minutes before the fire was reported at 00:15. Clue 2.
4. **Reply to Nell** — type anything honest (e.g. *"I found this server on an old hard drive"*) and press **Send Reply**. Haunting rises to level 1. Within ~2 s the MAILER-DAEMON bounce arrives; within ~3.5 s Dale's "Who is this?" email arrives. Dale's memorial now reads "tragic ~~accident~~".
5. **Reply to Dale** — type *"sure, I'll delete it"* and send. Within ~2 s the **Nightly backup 10/31/1999** email arrives (Dale accidentally re-sent the backup report).
6. **Keycard log** — open the backup email, click `keycard_log.txt`. The 23:40 door lock by `dwhitcomb` is Clue 5. With both Clues 2 and 5 found, haunting escalates to level 2 — heavy glitches, the ghost draft appears in Drafts.
7. **Ghost draft** — switch to Drafts, open the draft. Clue 6 is logged automatically. In the evidence picker, check at least 3 clues including Clue 2 or Clue 5.
8. **Send** — click **SEND TO POLICE**. The dial-up bar crawls to 100%. *"Message delivered."* All glitches fade. Mara's final message arrives.

**Ending B** (quick demo): at step 5, reply to Dale with *"you locked the door at 23:40"* instead. The game ends immediately.

**Reset**: click **Reset Demo** or press **Ctrl+Alt+R** (not Ctrl+Shift+R, which is the browser hard-reload).

## Offline fallback

No API key is needed to play. When `/api/classify-reply` is unavailable (network error, timeout, or the server returns `OFF_TOPIC` because no key is configured), `ComposeReply` falls back to `src/game/offlineClassifier.ts` — a pure keyword classifier that maps the player's text to one of the same fixed intents. The scripted reply from `src/content/replyBranches.ts` is used verbatim. Every story branch is reachable offline.

## Where things are

- `STORY.md`: the story bible (source of truth for all content)
- `.kiro/steering/`: rules Kiro follows for this project
- `.kiro/specs/`: feature specs made in Kiro
- `reference/gemini-mockup.html`: early UI mockup, reference only

## Working in Kiro

Everyone builds in [Kiro](https://kiro.dev). Open this folder in Kiro, and do feature work through specs so it shows up in `.kiro/specs/`. Do not add `.kiro/` to `.gitignore`: it is part of the submission.
