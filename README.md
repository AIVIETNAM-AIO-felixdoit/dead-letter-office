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

`npm test` runs Vitest once (property-based tests with fast-check live in `src/game/rules.test.ts`).

## Where things are

- `STORY.md`: the story bible (source of truth for all content)
- `.kiro/steering/`: rules Kiro follows for this project
- `.kiro/specs/`: feature specs made in Kiro
- `reference/gemini-mockup.html`: early UI mockup, reference only

## Working in Kiro

Everyone builds in [Kiro](https://kiro.dev). Open this folder in Kiro, and do feature work through specs so it shows up in `.kiro/specs/`. Do not add `.kiro/` to `.gitignore`: it is part of the submission.
