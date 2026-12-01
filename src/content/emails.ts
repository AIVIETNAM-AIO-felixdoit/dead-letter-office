// =============================================================
// Dead Letter Office — email definitions
// Source of truth: STORY.md §Emails + content/EMAILS.md
// Every body, header block, and attachment text is verbatim
// from content/EMAILS.md. Do not invent plot details here.
// =============================================================

import type { EmailDef } from '../game/types'

// ----- Email 1: sysop intro ---------------------------------

const e1: EmailDef = {
  id: 'e1',
  folder: 'inbox',
  from: 'Hollowbrook SysOp <sysop@hollowbrook.net>',
  subject: 'Mail server restored: 1 account recovered',
  date: '11/30/2026 09:14',
  appearsAt: { type: 'always' },

  rawHeaders: `Return-Path: <sysop@hollowbrook.net>
Received: from localhost (recovery-utility) by mail.hollowbrook.net
        with LMTP; Mon, 30 Nov 2026 09:14:02 +0700
Message-ID: <recovery-0001@mail.hollowbrook.net>
Date: Mon, 30 Nov 2026 09:14:02 +0700
From: Hollowbrook SysOp <sysop@hollowbrook.net>
To: mara.vance@hollowbrook.net
Subject: Mail server restored: 1 account recovered
X-Mailer: hb-recover 0.9
X-Spool-Queue: 1 LOCKED (owner=mara.vance, since=19991031T234012)`,

  body: {
    0: `RECOVERY REPORT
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

-- automated recovery utility`,

    1: `RECOVERY REPORT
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

-- automated recovery utility`,

    2: `1 account recovered.
1 account trapped.`,
  },
}

// ----- Email 2: Nell, "are you there??" ---------------------

const e2: EmailDef = {
  id: 'e2',
  folder: 'inbox',
  from: 'Nell <nell.v@hollowbrook.net>',
  subject: 'are you there??',
  date: '11/07/1999 02:31',
  character: 'nell',
  appearsAt: { type: 'always' },

  rawHeaders: `Return-Path: <nell.v@hollowbrook.net>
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
X-Attachment: polaroid.jpg (41,288 bytes)`,

  body: {
    0: `mara...

i know you're not going to read this. i know. the funeral was
on thursday and i still sent this.

mom keeps saying it was the wiring. dale said it at the service
too, like he'd practiced it. "old building, old wiring."
you rewired that whole room yourself last spring. you showed me.

i found this in your camera. it's the last one on the roll.
you look tired in it. you look like you knew something.

are you there?? please just be there

- nell`,

    1: `mara...

i know you're not going to read this. i know. the funeral was
on thursday and i still sent this.

mom keeps saying it was the wiring. dale said it at the service
too, like he'd practiced it. "old building, old wiring."
you rewired that whole room yourself last spring. you showed me.

i found this in your camera. it's the last one on the roll.
you look tired in it. you look like you knew something.

are you there?? please just be there

- nell`,

    2: `mara...

i know you're not going to read this. i know. the funeral was
on thursday and i still sent this.

mom keeps saying it was the wiring. dale said it at the service
too, like he'd practiced it. "old building, old wiring."
you rewired that whole room yourself last spring. you showed me.

i found this in your camera. it's the last one on the roll.
you look tired in it. you look like you knew something.

are you there?? please just be there

- nell`,
  },

  attachment: {
    filename: 'polaroid.jpg',
    type: 'polaroid',
    grantsClue: 1,
  },
}

// ----- Email 3: Dale, "In memory of Mara" ------------------

// Level 1 body: "It was a tragic accident." → "It was a tragic <s>accident</s>."
// The <s> tag is rendered by MessageView, which checks hauntingLevel and
// applies the strikethrough. The body strings here use a sentinel token
// "~~accident~~" that the renderer converts to <s>accident</s>.

const e3: EmailDef = {
  id: 'e3',
  folder: 'inbox',
  from: 'Dale Whitcomb <dale@hollowbrook.net>',
  subject: 'In memory of Mara',
  date: '11/01/1999 08:02',
  character: 'dale',
  grantsHeaderClue: 2,
  appearsAt: { type: 'always' },

  rawHeaders: `Return-Path: <dale@hollowbrook.net>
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
X-Queue-Note: held (server room offline 23:52) - released after restart`,

  body: {
    0: `Dear Hollowbrook family,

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
Hollowbrook Online - "Your Town, Online!"`,

    // Level 1: "accident" becomes struck-through. The ~~…~~ sentinel
    // is recognised by the email body renderer in MessageView (T-6/T-12).
    1: `Dear Hollowbrook family,

It is with a heavy heart that I write to tell you that our
system administrator, Mara Vance, passed away late last night
in a fire in our server room.

The fire department believes the cause was faulty wiring.
It was a tragic ~~accident~~.

Mara kept this network running for four years. Many of you
knew her voice from the support line. She will be missed.

Service may be slow for a few days while we restore from
backups. Thank you for your patience and your kindness.

Best,
Dale :)
Dale Whitcomb, Owner
Hollowbrook Online - "Your Town, Online!"`,

    // Level 2: same strikethrough + extra line after signature
    2: `Dear Hollowbrook family,

It is with a heavy heart that I write to tell you that our
system administrator, Mara Vance, passed away late last night
in a fire in our server room.

The fire department believes the cause was faulty wiring.
It was a tragic ~~accident~~.

Mara kept this network running for four years. Many of you
knew her voice from the support line. She will be missed.

Service may be slow for a few days while we restore from
backups. Thank you for your patience and your kindness.

Best,
Dale :)
Dale Whitcomb, Owner
Hollowbrook Online - "Your Town, Online!"

she should never have read the logs.`,
  },
}

// ----- Email 4: MAILER-DAEMON bounce (level 1) --------------

const e4: EmailDef = {
  id: 'e4',
  folder: 'inbox',
  from: 'Mail Delivery Subsystem <MAILER-DAEMON@hollowbrook.net>',
  subject: 'Undeliverable: URGENT, please read',
  date: '10/31/1999 22:58',
  grantsHeaderClue: 3,
  // Arrives via timed UNLOCK_EMAIL('e4') after 1800 ms (dispatched by
  // ComposeReply on the first reply). NOT level-based — using 'trigger'
  // so getUnlockedEmails never shows it instantly on level change.
  appearsAt: { type: 'trigger', event: 'FIRST_REPLY_SENT' },

  rawHeaders: `Return-Path: <>
Received: from localhost by mail.hollowbrook.net (8.9.3/8.9.3);
        Sun, 31 Oct 1999 22:58:31 -0500
Message-ID: <19991031225831.DAEMON@hollowbrook.net>
Date: Sun, 31 Oct 1999 22:58:31 -0500
From: Mail Delivery Subsystem <MAILER-DAEMON@hollowbrook.net>
To: mara.vance@hollowbrook.net
Subject: Undeliverable: URGENT, please read
X-Failed-Recipients: police@hollowbrook.gov
X-Filter: DW-BLOCK (rule added by dwhitcomb 10/29/1999 01:12)
X-Original-Message-ID: <19991031225802.MV@hollowbrook.net>`,

  body: {
    0: `This is the mail system at host mail.hollowbrook.net.

I'm sorry to have to inform you that your message could not
be delivered to one or more recipients.

   <police@hollowbrook.gov>: delivery refused by local policy

----- Original message (partial) -----

To: police@hollowbrook.gov
Subject: URGENT, please read

My name is Mara Vance. I'm the system administrator at
Hollowbrook Online. The owner, Dale Whitcomb, has been using
a master password to read our customers' private email.
I have logs showing he used what he read to bl\u2592\u2592kmail at
least three p\u2592\u2592ple in town.

I'm bringing printed copies to the station tomorrow morning.
If something happens to me before then, the logs are on the
nightly backup tape.

He knows I f\u2592\u2592nd it. I think he \u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592

----- message truncated -----`,

    1: `This is the mail system at host mail.hollowbrook.net.

I'm sorry to have to inform you that your message could not
be delivered to one or more recipients.

   <police@hollowbrook.gov>: delivery refused by local policy

----- Original message (partial) -----

To: police@hollowbrook.gov
Subject: URGENT, please read

My name is Mara Vance. I'm the system administrator at
Hollowbrook Online. The owner, Dale Whitcomb, has been using
a master password to read our customers' private email.
I have logs showing he used what he read to bl\u2592\u2592kmail at
least three p\u2592\u2592ple in town.

I'm bringing printed copies to the station tomorrow morning.
If something happens to me before then, the logs are on the
nightly backup tape.

He knows I f\u2592\u2592nd it. I think he \u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592\u2592

----- message truncated -----`,

    2: `I TRIED TO SEND IT. HE BLOCKED THE PORT. HELP ME.`,
  },
}

// ----- Email 5: Nell, "i found her notes" (after Nell reply) -

const e5: EmailDef = {
  id: 'e5',
  folder: 'inbox',
  from: 'Nell <nell.v@hollowbrook.net>',
  subject: 'i found her notes',
  date: '11/09/1999 23:58',
  character: 'nell',
  appearsAt: { type: 'trigger', event: 'REPLY_SENT_TO_NELL' },

  rawHeaders: `Return-Path: <nell.v@hollowbrook.net>
Received: from dialup-17.hollowbrook.net ([10.0.4.17])
        by mail.hollowbrook.net (8.9.3/8.9.3) with SMTP id XAA02210;
        Tue, 9 Nov 1999 23:58:03 -0500
Message-ID: <19991109235803.2210@hollowbrook.net>
Date: Tue, 9 Nov 1999 23:58:01 -0500
From: Nell <nell.v@hollowbrook.net>
To: mara.vance@hollowbrook.net
Subject: i found her notes
X-Mailer: Microsoft Outlook Express 5.00.2615.200
X-Attachment: mara_notes.txt (512 bytes)`,

  body: {
    0: `whoever you are... i believe you. i don't know why but i do.

i went through her desk at home tonight. there was a notebook
under the drawer, taped there. like she was hiding it.
i typed up the last page. it's attached.

the police said the case is closed. please don't let it be.`,

    1: `whoever you are... i believe you. i don't know why but i do.

i went through her desk at home tonight. there was a notebook
under the drawer, taped there. like she was hiding it.
i typed up the last page. it's attached.

the police said the case is closed. please don't let it be.`,

    2: `whoever you are... i believe you. i don't know why but i do.

i went through her desk at home tonight. there was a notebook
under the drawer, taped there. like she was hiding it.
i typed up the last page. it's attached.

the police said the case is closed. please don't let it be.`,
  },

  attachment: {
    filename: 'mara_notes.txt',
    type: 'text',
    grantsClue: 4,
    text: `10/27  noticed root logins at 3am. not me. source = dw-office.
10/28  D has a master pw. reads everyone's mail. EVERYONE.
       copied 3 msgs he forwarded to himself: the pharmacist,
       the school board guy, mrs. kowalski.
10/29  he's blackmailing them. i'm sure now.
       printed the logs. 2nd copy on nightly backup tape.
10/30  D asked why i'm staying late. he smiled the whole time.
10/31  going to the police before halloween is over.
       if i'm wrong i lose my job. if i'm right he loses everything.`,
  },
}

// ----- Email 6: Dale, "Who is this?" (level 1) --------------

const e6: EmailDef = {
  id: 'e6',
  folder: 'inbox',
  from: 'Dale Whitcomb <dale@hollowbrook.net>',
  subject: 'Who is this?',
  date: '11/10/1999 07:15',
  character: 'dale',
  // Arrives via timed UNLOCK_EMAIL('e6') after 3500 ms (same first-reply burst
  // as e4). NOT level-based — 'trigger' keeps it off-screen until explicitly
  // unlocked so the delay is always visible.
  appearsAt: { type: 'trigger', event: 'FIRST_REPLY_SENT' },

  rawHeaders: `Return-Path: <dale@hollowbrook.net>
Received: from dw-office.hollowbrook.net ([10.0.1.2])
        by mail.hollowbrook.net (8.9.3/8.9.3) with SMTP id HAA02301;
        Wed, 10 Nov 1999 07:15:40 -0500
Message-ID: <19991110071540.2301@hollowbrook.net>
Date: Wed, 10 Nov 1999 07:15:38 -0500
From: Dale Whitcomb <dale@hollowbrook.net>
To: mara.vance@hollowbrook.net
Subject: Who is this?
X-Mailer: Microsoft Outlook 8.5
X-Priority: 1 (Highest)`,

  body: {
    0: `Hi there,

Our system shows activity on an account that was closed
after a death in our Hollowbrook family. I'm sure this is
just a misunderstanding!

For the family's sake, please delete this account and
everything in it. Some things are better left to rest.

If you have any questions, you can reply to me directly.
I always read my mail. :)

Best,
Dale :)`,

    1: `Hi there,

Our system shows activity on an account that was closed
after a death in our Hollowbrook family. I'm sure this is
just a misunderstanding!

For the family's sake, please delete this account and
everything in it. Some things are better left to rest.

If you have any questions, you can reply to me directly.
I always read my mail. :)

Best,
Dale :)`,

    2: `Hi there,

Our system shows activity on an account that was closed
after a death in our Hollowbrook family. I'm sure this is
just a misunderstanding!

For the family's sake, please delete this account and
everything in it. Some things are better left to rest.

If you have any questions, you can reply to me directly.
I always read my mail. :)

Best,
Dale :)`,
  },
}

// ----- Email 7: backup, "Nightly backup 10/31/1999" ---------

const e7: EmailDef = {
  id: 'e7',
  folder: 'inbox',
  from: 'backup@hollowbrook.net',
  subject: 'Nightly backup 10/31/1999',
  date: '11/01/1999 08:03',
  appearsAt: { type: 'trigger', event: 'REPLY_SENT_TO_DALE' },

  rawHeaders: `Return-Path: <backup@hollowbrook.net>
Received: from localhost by mail.hollowbrook.net (8.9.3/8.9.3);
        Mon, 1 Nov 1999 08:03:02 -0500
Message-ID: <19991101080302.BKP@hollowbrook.net>
Date: Mon, 1 Nov 1999 08:03:02 -0500
From: backup@hollowbrook.net
To: backup-list@hollowbrook.net
Cc: dale@hollowbrook.net, mara.vance@hollowbrook.net
Subject: Nightly backup 10/31/1999
X-Mailer: amanda-report 2.4.1`,

  body: {
    0: `NIGHTLY BACKUP REPORT - 10/31/1999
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
restarted.`,

    1: `NIGHTLY BACKUP REPORT - 10/31/1999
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
restarted.`,

    2: `NIGHTLY BACKUP REPORT - 10/31/1999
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
restarted.`,
  },

  attachment: {
    filename: 'keycard_log.txt',
    type: 'text',
    grantsClue: 5,
    text: `HOLLOWBROOK ONLINE - DOOR ACCESS LOG - 10/31/1999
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
23:52  -- POWER LOSS --`,
  },
}

// ----- Email 8: ghost draft (Drafts, level 2) ---------------

const e8: EmailDef = {
  id: 'e8',
  folder: 'drafts',
  from: '',
  subject: '',
  date: '10/31/1999 23:51',
  isGhostDraft: true,
  appearsAt: { type: 'level', min: 2 },

  rawHeaders: `X-Draft-Saved: Sun, 31 Oct 1999 23:51:58 -0500
X-Draft-Saved: Sun, 31 Oct 1999 23:51:59 -0500
X-Draft-Saved: Sun, 31 Oct 1999 23:51:59 -0500
X-Draft-Saved: [timestamp unreadable]
To: police@hollowbrook.gov
X-Mailer: Hollowbrook WebMail v2.1`,

  body: {
    0: `he locked the door. 23:40.
i tried to send it.
please send it.`,

    1: `he locked the door. 23:40.
i tried to send it.
please send it.`,

    2: `he locked the door. 23:40.
i tried to send it.
please send it.`,
  },
}

// ----- Export -----------------------------------------------

export const ALL_EMAILS: EmailDef[] = [e1, e2, e3, e4, e5, e6, e7, e8]
