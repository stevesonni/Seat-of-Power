# Voting Buddy: V1

Students form buddy groups of 2–5, ideally at the same polling unit or ward, and go to vote together. Everything is invite-only and private by design.

## Who sees what
| Role | How they get in | What they see |
|---|---|---|
| **Student** | Invite link only (captain link or group invite). Open sign-up is blocked. | Their own account and their own group. Nothing else. No browsing or search. |
| **Group leader** | A *verified* student who created a group | Their group's private invite link (can reset it if it leaks) |
| **Coordinator** | Private link from an admin (can be deactivated or rotated) | **Their own campus only** |
| **Admin** (you, Morris) | `/admin/<your key>`, one key per person | **Everything:** national totals, every campus, all problem reports, controls |

- **Joining a group:** only by opening the group's invite link. There are no guessable codes.
- **Creating a group:** only after a coordinator or admin has verified the student.
- **Bad links:** more than 20 failed secret-link attempts from one connection in 10 minutes are blocked.
- **Hidden from search engines:** pages carry `noindex`, and `robots.txt` disallows everything.

## Features
- **Sign-up:** first name, WhatsApp number, campus or home voter, PVC status, state, LGA, ward and PU code. The campus comes from the invite.
- **Groups:** leader-only invite link and reset; meeting point, time and WhatsApp group link; a warning when members are in different wards.
- **Election-day check-ins:** Met up → At PU → Accredited → Voted → Home safe, plus **Report a problem** (violence, intimidation, vote buying, BVAS, missing officials, PVC not working, lost my buddies).
- **Election Day Card:** a screenshot-friendly page plus a downloadable SVG with the meeting point, polling unit, buddies' numbers, coordinator and SMS codes.
- **Silent-group board:** a group is flagged SILENT if nobody has checked in within an hour of check-ins opening, or the last check-in was over 2 hours ago and not everyone is home safe. Open problems are listed with a "Resolved" button.
- **SMS fallback:** for students without data (needs an SMS provider; see below).
- **Buddy matching (coordinator-side only):** for each student without a group, the dashboard suggests groups with space (same polling unit, then ward, then LGA) and gives a one-tap WhatsApp button that sends that student the group's invite link. Students never see other groups.
- **Admin controls:**
  - election-day mode on/off (turn it off and on again if the vote is postponed);
  - election date;
  - a banner on every page for plan changes;
  - the ad ticker;
  - campuses and coordinators (deactivate, or issue a new link).
- **Ad ticker:** scrolls at the top of every page, labelled **AD**. It hides automatically:
  - during the campaign blackout (the day before the election through election day);
  - whenever election-day mode is on.

## Run it
Needs Node 22.5 or newer. There are no dependencies.

```bash
cd voting-buddy
ADMIN_KEYS=long-secret-for-steve,long-secret-for-morris npm start
```

Demo with fictional data (add `ELECTION=1` to simulate election day):

```bash
DB_PATH=data/demo.db ELECTION=1 npm run seed:demo
DB_PATH=data/demo.db ADMIN_KEYS=demo-admin-key-123 npm start
```

## Environment variables
| Var | Purpose |
|---|---|
| `ADMIN_KEYS` | Comma-separated admin keys, at least 12 characters each. Use long random ones. |
| `DB_PATH` | SQLite file. Put it on a persistent, encrypted volume. |
| `BASE_URL` | Public URL used in invite links |
| `SMS_KEY` | Secret path segment for the inbound SMS webhook: `POST /sms/inbound/<SMS_KEY>` |
| `SMS_NUMBER` | Number shown to students for SMS check-ins |
| `PORT` | default 3000 |

**SMS fallback:** set up 2-way SMS with a Nigerian provider (for example Africa's Talking or Termii) and point its inbound webhook at `/sms/inbound/<SMS_KEY>`. The webhook accepts form or JSON with `from` and `text`. Students text `1` to `5` to check in, or `HELP <message>` to report a problem.

## Security notes and limits
- **Private links are the login.** Treat them like passwords. Referrer leaks are blocked, and a strict Content Security Policy is set.
- **Rotate leaked links.** Coordinator links can be rotated or deactivated, and group invites can be reset by the leader.
- **The app can't stop someone who gets a real invite from a class rep.** Verification is the defence: only verify people you have confirmed.
- **Keep the data small and short-lived.** Back up the database securely and delete the data after the final election event.
