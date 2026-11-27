---
inclusion: always
---

# Tech stack

- Vite + React 19 + TypeScript (strict). No UI framework; hand-written CSS that looks like a 1999 Windows mail client.
- State: a single game-state store (React context + reducer) holding: haunting level (0–2), read/opened emails, found clues, replies sent, current ending.
- Story content lives in data files (`src/content/`), not inside components, so writers can edit emails without touching UI code.
- AI reply classification runs through a small serverless function (`api/`) so the API key never reaches the browser. Read the key from an environment variable; never commit `.env`.
- Audio (modem, keystrokes) via plain `HTMLAudioElement`, started only after a user click.
- Deploy target: Vercel.

## Conventions
- Functional components, named exports, one component per file.
- Respect `prefers-reduced-motion`: glitch animations get a reduced version.
- Keep it runnable with `npm install && npm run dev` at all times.
