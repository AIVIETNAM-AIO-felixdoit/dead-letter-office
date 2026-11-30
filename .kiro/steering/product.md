---
inclusion: always
---

# Product: Dead Letter Office

A haunted 1999 webmail client that hides a playable mystery. Built for the Kiroween hackathon (categories: Resurrection + Costume Contest). Deadline: Dec 4, 2026.

Pitch: "We resurrected the chain email, and this time replying actually changes what happens."

## Source of truth
- `STORY.md` holds the full story: characters, emails, clues, haunting levels, reply branches, endings. Never invent plot, clues or endings that contradict it. If something in the story needs to change, update `STORY.md` first.
- `content/EMAILS.md` holds the final wording of every email, raw header, attachment, clue note and scripted reply. Use it verbatim when building `src/content/`.
- `reference/gemini-mockup.html` is a visual reference for the Win98-style UI only. Do not copy its code wholesale; rebuild components properly.

## Rules that keep the game solvable
- The plot moves only through scripted branches defined in `STORY.md`.
- AI is used for two things only: classifying a player reply into one of the fixed intents, and writing 1–2 lines of in-character flavor text. AI output must never add new clues, change facts or skip steps.
- If the AI call fails or times out, fall back to the "off-topic" branch with a pre-written reply. The demo must work offline.

## Scope (MVP)
1 inbox, 3 characters (Nell, Dale, Mara-as-ghost), 7 emails + 1 ghost draft, 6 clues, haunting level 0–2, 2 endings, clue notebook. Anything else is a stretch goal.
