# Email copy (final text for T-3)

All player-facing text for `src/content/`. Plot facts follow `STORY.md`; this file only adds the actual wording. When T-3 runs, Kiro should copy this text verbatim into `emails.ts`, `clues.ts` and `replyBranches.ts`.

**Timeline used in headers:** Mara's bounced police email 22:58 → Dale locks the server room 23:40 → Dale's memorial email written 23:47 → fire reported 00:15 → mail server back up and queue flushed Nov 1, 08:02.

**The trick behind clue 2:** the inbox list shows when an email was *delivered* (Nov 1, 08:02, after the server came back). Only the raw headers show when it was *written* (23:47, 28 minutes before anyone reported the fire).

---

## Email 1: sysop

- **From:** `Hollowbrook SysOp <sysop@hollowbrook.net>`
- **To:** `mara.vance@hollowbrook.net`
- **Subject:** Mail server restored: 1 account recovered
- **List date:** `11/30/2026 09:14`

**Body (levels 0–1):**
```
RECOVERY REPORT
---------------
Source:   Quantum Fireball 6.4GB (salvaged, Hollowbrook Online)
Spool:    /var/spool/mail
Status:   1 account recovered

Account:  mara.vance@hollowbrook.net
Messages: 3 delivered, 1 queued (locked since 10/31/1999 23:40)

The queue lock could not be cleared. Some messages may arrive
late as the spool rebuilds.

Tip: every message keeps its original routing data.
Select a message and click "View Raw Headers" to see it.

-- automated recovery utility
```

**Body (level 2):**
```
1 account recovered.
1 account trapped.
```

**Raw headers:**
```
Return-Path: <sysop@hollowbrook.net>
Received: from localhost (recovery-utility) by mail.hollowbrook.net
        with LMTP; Mon, 30 Nov 2026 09:14:02 +0700
Message-ID: <recovery-0001@mail.hollowbrook.net>
Date: Mon, 30 Nov 2026 09:14:02 +0700
From: Hollowbrook SysOp <sysop@hollowbrook.net>
To: mara.vance@hollowbrook.net
Subject: Mail server restored: 1 account recovered
X-Mailer: hb-recover 0.9
X-Spool-Queue: 1 LOCKED (owner=mara.vance, since=19991031T234012)
```

---

## Email 2: Nell, "are you there??"

- **From:** `Nell <nell.v@hollowbrook.net>`
- **Subject:** are you there??
- **List date:** `11/07/1999 02:31`
- **Attachment:** `polaroid.jpg` → **Clue 1**

**Body:**
```
mara...

i know you're not going to read this. i know. the funeral was
on thursday and i still sent this.

mom keeps saying it was the wiring. dale said it at the service
too, like he'd practiced it. "old building, old wiring."
you rewired that whole room yourself last spring. you showed me.

i found this in your camera. it's the last one on the roll.
you look tired in it. you look like you knew something.

are you there?? please just be there

- nell
```

**Polaroid description (for the canvas drawing):** Mara at her desk in the server room, half turned away, a CRT monitor beside her. A yellow sticky note on the monitor bezel reads **DW = ROOT??** Handwritten on the white strip at the bottom: *"10/29, late again"*. At level 2 she is facing the camera.

**Raw headers:**
```
Return-Path: <nell.v@hollowbrook.net>
Received: from dialup-17.hollowbrook.net ([10.0.4.17])
        by mail.hollowbrook.net (8.9.3/8.9.3) with SMTP id CAA01977;
        Sun, 7 Nov 1999 02:31:44 -0500
Message-ID: <19991107023144.1977@hollowbrook.net>
Date: Sun, 7 Nov 1999 02:31:40 -0500
From: Nell <nell.v@hollowbrook.net>
To: mara.vance@hollowbrook.net
Subject: are you there??
X-Mailer: Microsoft Outlook Express 5.00.2615.200
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="----=_NextPart_000_0003"
X-Attachment: polaroid.jpg (41,288 bytes)
```

---

## Email 3: Dale, "In memory of Mara"

- **From:** `Dale Whitcomb <dale@hollowbrook.net>`
- **To:** `all-users@hollowbrook.net`
- **Subject:** In memory of Mara
- **List date:** `11/01/1999 08:02` (delivery time, NOT the real write time)
- **Raw header clue:** `Date: Sun, 31 Oct 1999 23:47:09` → **Clue 2**

**Body (level 0):**
```
Dear Hollowbrook family,

It is with a heavy heart that I write to tell you that our
system administrator, Mara Vance, passed away late last night
in a fire in our server room.

The fire department believes the cause was faulty wiring.
It was a tragic accident.

Mara kept this network running for four years. Many of you
knew her voice from the support line. She will be missed.

Service may be slow for a few days while we restore from
backups. Thank you for your patience and your kindness.

Best,
Dale :)
Dale Whitcomb, Owner
Hollowbrook Online - "Your Town, Online!"
```

**Level 1:** same text, but the line becomes `It was a tragic <s>accident</s>.`

**Level 2:** level 1 text, plus this line after the signature:
```
she should never have read the logs.
```

**Raw headers:**
```
Return-Path: <dale@hollowbrook.net>
Received: from mail.hollowbrook.net (queue flush)
        by mail.hollowbrook.net (8.9.3/8.9.3) with ESMTP id IAA00412;
        Mon, 1 Nov 1999 08:02:17 -0500
Received: from dw-office.hollowbrook.net ([10.0.1.2])
        by mail.hollowbrook.net (8.9.3/8.9.3) with SMTP id XAA00411;
        Sun, 31 Oct 1999 23:47:12 -0500
Message-ID: <19991031234709.411@hollowbrook.net>
Date: Sun, 31 Oct 1999 23:47:09 -0500
From: Dale Whitcomb <dale@hollowbrook.net>
To: all-users@hollowbrook.net
Subject: In memory of Mara
X-Mailer: Microsoft Outlook 8.5
X-Queue-Note: held (server room offline 23:52) - released after restart
```

**Clue 2 notebook text:** "Dale wrote the memorial at 23:47. The fire wasn't reported until 00:15. He knew before anyone else."

---

## Email 4: MAILER-DAEMON bounce (appears at level 1)

- **From:** `Mail Delivery Subsystem <MAILER-DAEMON@hollowbrook.net>`
- **Subject:** Undeliverable: URGENT, please read
- **List date:** `10/31/1999 22:58`
- **Raw header clue:** `X-Filter: DW-BLOCK` → **Clue 3**

**Body (levels 0–1):**
```
This is the mail system at host mail.hollowbrook.net.

I'm sorry to have to inform you that your message could not
be delivered to one or more recipients.

   <police@hollowbrook.gov>: delivery refused by local policy

----- Original message (partial) -----

To: police@hollowbrook.gov
Subject: URGENT, please read

My name is Mara Vance. I'm the system administrator at
Hollowbrook Online. The owner, Dale Whitcomb, has been using
a master password to read our customers' private email.
I have logs showing he used what he read to bl▒▒kmail at
least three p▒▒ple in town.

I'm bringing printed copies to the station tomorrow morning.
If something happens to me before then, the logs are on the
nightly backup tape.

He knows I f▒▒nd it. I think he ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒

----- message truncated -----
```

**Body (level 2):**
```
I TRIED TO SEND IT. HE BLOCKED THE PORT. HELP ME.
```

**Raw headers:**
```
Return-Path: <>
Received: from localhost by mail.hollowbrook.net (8.9.3/8.9.3);
        Sun, 31 Oct 1999 22:58:31 -0500
Message-ID: <19991031225831.DAEMON@hollowbrook.net>
Date: Sun, 31 Oct 1999 22:58:31 -0500
From: Mail Delivery Subsystem <MAILER-DAEMON@hollowbrook.net>
To: mara.vance@hollowbrook.net
Subject: Undeliverable: URGENT, please read
X-Failed-Recipients: police@hollowbrook.gov
X-Filter: DW-BLOCK (rule added by dwhitcomb 10/29/1999 01:12)
X-Original-Message-ID: <19991031225802.MV@hollowbrook.net>
```

**Clue 3 notebook text:** "Mara's email to the police was blocked by a mail filter named DW-BLOCK, added by Dale two days before she died."

---

## Email 5: Nell, "i found her notes" (after a non-off-topic reply to Nell)

- **From:** `Nell <nell.v@hollowbrook.net>`
- **Subject:** i found her notes
- **List date:** `11/09/1999 23:58`
- **Attachment:** `mara_notes.txt` → **Clue 4**

**Body:**
```
whoever you are... i believe you. i don't know why but i do.

i went through her desk at home tonight. there was a notebook
under the drawer, taped there. like she was hiding it.
i typed up the last page. it's attached.

the police said the case is closed. please don't let it be.
```

**`mara_notes.txt`:**
```
10/27  noticed root logins at 3am. not me. source = dw-office.
10/28  D has a master pw. reads everyone's mail. EVERYONE.
       copied 3 msgs he forwarded to himself: the pharmacist,
       the school board guy, mrs. kowalski.
10/29  he's blackmailing them. i'm sure now.
       printed the logs. 2nd copy on nightly backup tape.
10/30  D asked why i'm staying late. he smiled the whole time.
10/31  going to the police before halloween is over.
       if i'm wrong i lose my job. if i'm right he loses everything.
```

**Raw headers:**
```
Return-Path: <nell.v@hollowbrook.net>
Received: from dialup-17.hollowbrook.net ([10.0.4.17])
        by mail.hollowbrook.net (8.9.3/8.9.3) with SMTP id XAA02210;
        Tue, 9 Nov 1999 23:58:03 -0500
Message-ID: <19991109235803.2210@hollowbrook.net>
Date: Tue, 9 Nov 1999 23:58:01 -0500
From: Nell <nell.v@hollowbrook.net>
To: mara.vance@hollowbrook.net
Subject: i found her notes
X-Mailer: Microsoft Outlook Express 5.00.2615.200
X-Attachment: mara_notes.txt (512 bytes)
```

**Clue 4 notebook text:** "Mara's notes: Dale has a master password, reads everyone's mail and is blackmailing people. She was going to the police on Halloween."

---

## Email 6: Dale, "Who is this?" (appears at level 1)

- **From:** `Dale Whitcomb <dale@hollowbrook.net>`
- **Subject:** Who is this?
- **List date:** `11/10/1999 07:15`

**Body:**
```
Hi there,

Our system shows activity on an account that was closed
after a death in our Hollowbrook family. I'm sure this is
just a misunderstanding!

For the family's sake, please delete this account and
everything in it. Some things are better left to rest.

If you have any questions, you can reply to me directly.
I always read my mail. :)

Best,
Dale :)
```

**Raw headers:**
```
Return-Path: <dale@hollowbrook.net>
Received: from dw-office.hollowbrook.net ([10.0.1.2])
        by mail.hollowbrook.net (8.9.3/8.9.3) with SMTP id HAA02301;
        Wed, 10 Nov 1999 07:15:40 -0500
Message-ID: <19991110071540.2301@hollowbrook.net>
Date: Wed, 10 Nov 1999 07:15:38 -0500
From: Dale Whitcomb <dale@hollowbrook.net>
To: mara.vance@hollowbrook.net
Subject: Who is this?
X-Mailer: Microsoft Outlook 8.5
X-Priority: 1 (Highest)
```

---

## Email 7: backup, "Nightly backup 10/31/1999"

- **From:** `backup@hollowbrook.net`
- **To:** `backup-list@hollowbrook.net`
- **Subject:** Nightly backup 10/31/1999
- **List date:** `11/01/1999 08:03`
- **Attachment:** `keycard_log.txt` → **Clue 5**

**Body:**
```
NIGHTLY BACKUP REPORT - 10/31/1999
----------------------------------
Job:       nightly-full
Started:   10/31/1999 23:30:00
Status:    INCOMPLETE (power loss at 23:52)
Recovered: 3 of 7 volumes

Files recovered before failure:
  /var/log/access/keycard_log.txt   OK
  /var/log/mail/maillog.1           PARTIAL
  /home/mvance/                     FAILED

This report was generated automatically when the server
restarted.
```

**`keycard_log.txt`:**
```
HOLLOWBROOK ONLINE - DOOR ACCESS LOG - 10/31/1999
TIME   DOOR          EVENT           USER
-----  ------------  --------------  ----------
18:02  FRONT         UNLOCK          mvance
18:04  SERVER_ROOM   ENTER           mvance
21:15  FRONT         UNLOCK          dwhitcomb
23:38  SERVER_ROOM   DOOR OPEN       (inside)
23:39  SERVER_ROOM   DOOR CLOSE      (inside)
23:40  SERVER_ROOM   LOCK (ext)      dwhitcomb
23:41  SERVER_ROOM   EXIT REQ DENIED mvance
23:41  SERVER_ROOM   EXIT REQ DENIED mvance
23:42  SERVER_ROOM   EXIT REQ DENIED mvance
23:44  FRONT         LOCK            dwhitcomb
23:52  -- POWER LOSS --
```

**Raw headers:**
```
Return-Path: <backup@hollowbrook.net>
Received: from localhost by mail.hollowbrook.net (8.9.3/8.9.3);
        Mon, 1 Nov 1999 08:03:02 -0500
Message-ID: <19991101080302.BKP@hollowbrook.net>
Date: Mon, 1 Nov 1999 08:03:02 -0500
From: backup@hollowbrook.net
To: backup-list@hollowbrook.net
Cc: dale@hollowbrook.net, mara.vance@hollowbrook.net
Subject: Nightly backup 10/31/1999
X-Mailer: amanda-report 2.4.1
```

**Clue 5 notebook text:** "Door log: Dale locked the server room from outside at 23:40. Mara tried to get out three times."

---

## Ghost draft (Drafts folder, level 2)

- **From:** (blank)
- **To:** `police@hollowbrook.gov`
- **Subject:** (blank)

**Body:**
```
he locked the door. 23:40.
i tried to send it.
please send it.
```

**Raw headers:**
```
X-Draft-Saved: Sun, 31 Oct 1999 23:51:58 -0500
X-Draft-Saved: Sun, 31 Oct 1999 23:51:59 -0500
X-Draft-Saved: Sun, 31 Oct 1999 23:51:59 -0500
X-Draft-Saved: [timestamp unreadable]
To: police@hollowbrook.gov
X-Mailer: Hollowbrook WebMail v2.1
```

**Clue 6 notebook text:** "An unsent draft, saved at 23:51, a minute before the power died. Mara is still trying to send it."

## Clue 1 notebook text

"Sticky note on Mara's monitor: 'DW = ROOT??' She suspected Dale had root (full admin) access to the mail server."

---

## Reply branches: scripted replies

Each reply is shown as the character's answer in the thread. The AI may replace or extend it with 1–2 lines of flavor in the same voice, but the **intent and its effect** always come from this table. The `OFF_TOPIC` text is also the offline fallback.

### Nell

| Intent | Scripted reply | Effect |
|---|---|---|
| `HONEST` | "...you're not her. i knew that. i think i knew that. thank you for telling me the truth. nobody else has. wait. i need to check something at her house." | Email 5 arrives (~2.2 s) |
| `ASKS_ABOUT` | "dale owns hollowbrook. mara said he was 'friendly in a way that makes your skin crawl.' she'd been staying late all week. she wouldn't tell me why. hold on, i want to look through her things." | Email 5 arrives (~2.2 s) |
| `PRETENDS_MARA` | "...mara never called me nell. she called me nellie bean. who is this. ...i don't care. if you're in her account then you can help her. give me a minute." | Email 5 arrives (~2.2 s) |
| `OFF_TOPIC` | "i don't understand... are you someone who knew her? if you know anything about mara, please. anything." | none |

### Dale

| Intent | Scripted reply | Effect |
|---|---|---|
| `PLAYS_DUMB` | "Wonderful, thank you so much for understanding! I've gone ahead and cleared the old backup list as well, so you won't get any more automated mail. Best, Dale :)" | Email 7 arrives (he accidentally re-sent the backup report while "clearing" the list) |
| `ASKS_QUESTIONS` | "I'm not sure why you'd want to dig into a closed account. Some questions don't have happy answers. I'd delete it. Best, Dale" | Haunting +1 (max level 1) |
| `ACCUSES` | "I'm afraid I can't let that happen. Best, Dale :)" | **Ending B** |
| `OFF_TOPIC` | "Thanks for reaching out to Hollowbrook Online! For account questions, please call our support line during business hours. Best, Dale :)" | none |

Note: Dale's `ASKS_QUESTIONS` reply drops the ":)". It's his first crack.

---

## Ending A: final email from Mara

- **From:** `mara.vance@hollowbrook.net`
- **To:** you
- **Subject:** (no subject)
- **List date:** `--/--/---- --:--`

```
it went through.

thank you. tell nell i'm sorry i was late for dinner.
```

**Status bar during the send:** `Connecting to mail.hollowbrook.gov... Sending (1 of 1)... Message delivered.`

## Ending B text

- Dale's reply: `I'm afraid I can't let that happen. Best, Dale :)`
- Each Sent item comes back as: `Undeliverable: <subject> - recipient account disabled`
- Title bar changes to: `Hollowbrook WebMail - <handle>@hollowbrook.net`
- Final screen:
```
This account has been permanently disabled.

You are the new dead letter.
```
