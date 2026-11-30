# Dead Letter Office: Story Bible (draft v1)

> Pitch: *"We resurrected the chain email, and this time replying actually changes what happens."*

## Premise

It's 2026. You've recovered an old hard drive from a 1999 dial-up ISP, **Hollowbrook Online**, and booted its webmail server. One account is still active: **mara.vance@hollowbrook.net**.

Mara was Hollowbrook's sysadmin. She died in a server-room fire on **Halloween night, 1999**, and it was ruled an accident.

As soon as you log in, the inbox starts syncing, and emails dated 1999 keep arriving. Someone is still writing to Mara, and something inside the server is trying to write back.

## The truth (what actually happened)

- Dale Whitcomb, the owner of Hollowbrook, used a master password to **read every customer's email** and blackmail people.
- Mara found out. On Oct 31 she emailed the police, but **Dale's mail filter silently blocked it**.
- That night Dale **locked Mara inside the server room** (23:40) and started the fire to destroy the logs.
- At **23:47** he sent his "tragic accident" email to all users. The fire wasn't reported until **00:15**.
- Mara's message to the police was never delivered. She has been "bouncing" inside the server ever since.

**Goal:** figure out what happened, collect the evidence, and finally deliver Mara's message.

## Characters

| Character | Role | Voice |
|---|---|---|
| **Nell Vance** | Mara's younger sister. She keeps emailing the account hoping Mara will answer. Ally. | Warm, desperate, lowercase, lots of "..." |
| **Dale Whitcomb** | Hollowbrook owner, the killer. Friendly on the surface, threatening once he realizes someone is reading. | Corporate, cheerful, signs off "Best, Dale :)" |
| **Mara (the ghost)** | Never emails directly. She speaks only through MAILER-DAEMON bounces, raw headers, mutated emails and ghost drafts. | Fragmented, glitchy, urgent |

## Haunting level

| Level | Trigger | What changes |
|---|---|---|
| **0: Quiet** | Start | Clean retro inbox. Dial-up sync bar on login. Small oddities (an unread count that's off by one). |
| **1: Stirring** | First reply sent (to anyone) | MAILER-DAEMON bounce appears. Read emails begin to mutate. Light UI flicker. Dale notices you. |
| **2: Possessed** | Find the 23:47 header clue **and** the keycard log | Ghost draft appears in Drafts. Heavy glitches, modem static. Dale's email rewrites itself. |

## Emails

| # | From | Subject | Appears | Attachment / hidden clue |
|---|---|---|---|---|
| 1 | sysop@hollowbrook.net | Mail server restored: 1 account recovered | Lvl 0 | Intro/tutorial: "Tip: View Raw Headers on any message." |
| 2 | Nell | are you there?? | Lvl 0 | `polaroid.jpg`: Mara at her desk, sticky note on the monitor reads "DW = ROOT??" **[Clue 1]** |
| 3 | Dale | In memory of Mara | Lvl 0 | Body says "faulty wiring, a tragic accident." **Raw headers: `Date: Sun, 31 Oct 1999 23:47`**, before the fire was reported at 00:15. **[Clue 2]** |
| 4 | MAILER-DAEMON | Undeliverable: URGENT, please read | Lvl 1 | Mara's bounced message to police@hollowbrook.gov, partly corrupted. **Raw headers: `X-Filter: DW-BLOCK`** **[Clue 3]** |
| 5 | Nell | i found her notes | After replying to Nell | `mara_notes.txt`: "D has a master pw. reads everyone's mail. going to the police before Halloween." **[Clue 4]** |
| 6 | Dale | Who is this? | Lvl 1 | "This account was closed. Please delete it, for the family's sake. Best, Dale :)" |
| 7 | backup@hollowbrook.net | Nightly backup 10/31/1999 | After replying to Dale **or** opening clue 3 | `keycard_log.txt`: `23:40 SERVER_ROOM LOCK (ext) user=dwhitcomb` **[Clue 5]** |
| Draft | (no sender) | (no subject) | Lvl 2 | Ghost draft from Mara: "he locked the door. 23:40. i tried to send it. please send it." Already addressed to police@hollowbrook.gov. **[Clue 6]** |

### Mutations (read emails that change)

- **Email 3 (Dale), lvl 1:** "a tragic accident" turns into "a tragic ~~accident~~."
- **Email 3 (Dale), lvl 2:** a new last line appears: "she should never have read the logs."
- **Email 2 (Nell), lvl 2:** in the polaroid, Mara is now looking at the camera.
- **Email 1 (sysop), lvl 2:** the body is replaced with "1 account recovered. 1 account **trapped**."
- **Email 4 (MAILER-DAEMON), lvl 2:** the body is replaced with "I TRIED TO SEND IT. HE BLOCKED THE PORT. HELP ME."

## Reply branching (AI-assisted)

The AI **classifies** the player's reply into a fixed intent, then writes 1–2 lines of in-character flavor. The plot only moves through these scripted branches, so the mystery is always solvable.

**Replying to Nell**
| Intent | Result |
|---|---|
| Honest ("I'm not Mara, I found this server") | Nell is shaken but helps → sends Email 5 |
| Asks about Mara / Dale | Nell shares what she knows → sends Email 5 |
| Pretends to be Mara | Nell: "...mara never called me nell." Then sends Email 5 anyway, scared |
| Off-topic | Short confused reply, hint to ask about Mara |

**Replying to Dale**
| Intent | Result |
|---|---|
| Plays dumb / agrees to delete | Dale relaxes and sends Email 7 by accident (he CC'd the backup list) |
| Asks questions | Dale gets defensive, haunting +1 |
| **Accuses him** | → **Ending B** |
| Off-topic | Generic corporate brush-off |

## Endings

### Ending A: "Delivered" (good)
**How:** open the ghost draft, attach at least **3 of the 6 clues** (must include Clue 2 or Clue 5), and press Send.
**What happens:** the dial-up bar crawls to 100%, then: *"Message delivered."* Glitches fade, and every mutated email returns to normal. One last email from Mara arrives: *"thank you. tell nell i'm sorry i was late for dinner."* The inbox goes quiet.

### Ending B: "Return to Sender" (bad)
**How:** accuse Dale in a reply, or send the ghost draft without enough evidence.
**What happens:** Dale replies *"I'm afraid I can't let that happen. Best, Dale :)"* Your Sent folder starts bouncing back to you one message at a time. The account name in the corner changes from *mara.vance* to **your name**. Final screen: *"This account has been permanently disabled."* You are the new dead letter.

## Clue notebook

Clues are logged automatically when found (opening an attachment, using View Raw Headers on the right email, reading the draft). Each entry shows a short note and its source email. The Send button on the ghost draft shows how many clues are attached, e.g. "3/6 evidence attached".

## 3-minute demo path

1. Login → dial-up sync → inbox (lvl 0). Open Nell's email and the polaroid.
2. Open Dale's memorial → **View Raw Headers** → 23:47 timestamp (Clue 2).
3. Reply to Nell → haunting 1 → MAILER-DAEMON bounce appears. Dale's email mutates in front of the viewer.
4. Reply to Dale "sure, I'll delete it" → backup email → keycard log → haunting 2, glitches, ghost draft.
5. Attach evidence to the ghost draft → Send → **"Message delivered."**
6. (Optional) Show Ending B quickly by accusing Dale.

## Open questions for the team
- Player's name for Ending B: ask on login, or use a fixed "guest"?
- Should Nell's emails arrive on timers (more "alive") or only after triggers (simpler)?
- Art: real photos or pixel-art polaroid?
