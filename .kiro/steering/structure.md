---
inclusion: always
---

# Project structure

```
.kiro/
  steering/     product, tech, structure rules (this folder)
  specs/        feature specs generated in Kiro (requirements / design / tasks)
  hooks/        agent hooks
api/            serverless function for AI reply classification
src/
  components/   UI: Inbox, MessageView, RawHeaders, ComposeReply, Drafts, ClueNotebook, DialUpSync
  content/      story data: emails, clues, reply branches, mutations (mirrors STORY.md)
  game/         game-state store, haunting-level rules, ending logic
  effects/      glitch, flicker, audio
public/         images (polaroid etc.) and audio files
reference/      design references, not shipped
STORY.md        story bible, source of truth for content
```

Do not put game rules inside components. Components read state and dispatch actions; `src/game/` decides what happens.
