# Voting Buddy: V0 (Super Lean)

Students form buddy groups of 2–5, ideally at the same polling unit or ward, and go to vote together. Non-partisan.

## What V0 does
- **Sign up** (about 1 minute): first name, WhatsApp number, campus, campus or home voter, PVC status, state, LGA, ward and optional PU code. Consent is required. No VIN is ever collected.
- **No passwords.** Each student gets a private link and a button to send it to their own WhatsApp. Coordinators can resend it.
- **Groups:**
  - Create a group to get a 6-letter code, then invite on WhatsApp. Join by code or through the invite link `/g/CODE`.
  - Maximum of 5 per group. Joining only works within the same campus.
  - The leader sets the meeting point, time and WhatsApp group link.
  - A warning shows if members are registered in different wards or LGAs.
  - If the leader leaves, leadership passes on automatically.
- **Captains:** the coordinator adds class or hall reps, and each gets a `/join?cap=CODE` link. Signups are credited to the captain.
- **Coordinator dashboard:** totals, PVC pipeline, filters for students with no group, no PVC or home voting, a groups table, home squads grouped by state/LGA, captain leaderboard, CSV export.
- **Admin** (`/admin/<ADMIN_KEY>`): add campuses and vetted coordinators.
- **Guides:** PVC help, election day guide (including what to do if the election is postponed), privacy.
- **Low data:** server-rendered pages of about 4–12KB, with no JavaScript, fonts or images. Works on Opera Mini.

**Not in V0 (planned for V1):** election-day check-ins, Election Day Card image, silent-group board, SMS fallback, automatic buddy matching.

## Run it
Needs Node 22.5 or newer. There are no dependencies.

```bash
cd voting-buddy
ADMIN_KEY=choose-a-long-secret npm start          # http://localhost:3000
```

To try it with fictional demo data, use a separate database:

```bash
DB_PATH=data/demo.db npm run seed:demo   # prints coordinator + student links
DB_PATH=data/demo.db npm start
```

## Environment variables
| Var | Purpose |
|---|---|
| `PORT` | default 3000 |
| `ADMIN_KEY` | enables `/admin/<key>`; must be at least 12 characters |
| `DB_PATH` | SQLite file (default `data/voting-buddy.db`). Put this on a persistent volume when deployed. |
| `BASE_URL` | public URL used in share links, e.g. `https://votingbuddy.ng` |

## Deploying
Any host that runs Node 22 with a persistent disk will work, for example Railway or Render with a volume, or a small VPS. Back up the SQLite file daily. Delete the data after the final election event, as promised on the privacy page.

## Security notes
- **Private links are the login,** so `Referrer-Policy: no-referrer` is set and pages aren't cached.
- **Phone numbers** are visible only within a group and to that campus's coordinator.
- **Abuse protection:** sign-ups and group joins are rate-limited per IP, and CSV export guards against spreadsheet formula injection.
