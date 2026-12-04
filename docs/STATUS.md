# Seat of Power — status (4 Oct)




## Sharing, counted honestly; web players counted at all (4 Dec, latest)

- **Owner:** "are people sharing their cards outside the game?" The dashboard's "shared a card" counted the press of Share, not a share; nobody arriving from a card could be seen.
- **Every share path now counts what happened** (`sendCard`):
  - `card_share`: Share was pressed;
  - `card_share_sent`: the phone confirmed the share;
  - `card_share_cancel`: the share sheet was closed;
  - `card_share_wa`: there was no share sheet, so WhatsApp opened instead.
  - This covers the term cards, achievement cards, the Wikipedia record, the daily decision and the result's WhatsApp button.
- **Every shared link carries the card's tag:** `seatofpower.online/?c=ach_builder` (`SYS.shareLink`, `SYS.tagShareText`).
  - A card's link opens the landing page (other codes still go straight into the game), which keeps the tag.
  - The game reports `arrived_card` once per device.
- **Web players were never counted:** events and play time were sent only inside Lagos Life. Players on seatofpower.online now send them to `/api/open/track` and `/api/open/play`, under an anonymous id for the device (no name), limited per address. From now on the experiment and the drop-off chart include web players.
- **Dashboard:**
  - "shared a card" now means sent or WhatsApp; a new column, "pressed Share", keeps the old meaning.
  - A new **Shared cards** section shows pressed, sent, closed and WhatsApp; who arrived from a card, how many played 5+ minutes, and how many reached an ending; and the most shared cards and the cards that brought players in.
- **Tests:** `tests/shares.test.mjs`, `tests/e2e/shares.mjs` (on the real server).

## Below 30% party support, the whole caucus crosses the carpet (2 Dec)

- **Owner:** "if your party support goes below 30% you lose every single member of the House. They cross carpet. All of them."
- **Built:** at the year's turn, if party support is under 30% (`SYS.CARPET_BELOW`), every member still on your side defects, in the House of Assembly for a Governor and the National Assembly for a President. You get:
  - a note with the count and what impeachment now needs;
  - a front page ("MASS DEFECTION: ALL 15 ASSEMBLY MEMBERS DUMP GOVERNOR");
  - a line in the Wikipedia controversies.
- **Warning:** a year with party support between 30% and 36% says so: below 30%, every member will cross.
- **Test:** `tests/e2e/carpet.mjs` (25%: 15 of 15 cross; 33%: the usual drift only).

## The minimum wage goes to the National Industrial Court (2 Dec)

- **Owner:** "for both president and governor, anything short of raising it to 70,000, or for governor paying in full, invites a judgment from the National Industrial Court."
- **Built** (`econbrief.js`, the "wage" letter):
  - Every option short of the full wage is marked before you choose: "⚖️ Risk: the Industrial Court", and a note that the court can order the full wage with arrears.
  - The next year, the NLC wins at the National Industrial Court (Section 254C: exclusive jurisdiction over labour disputes, the minimum wage among them). You pay the wage from then on and the arrears at once, and lose approval:
    - Governor, lowest grades only: ₦0.6B arrears, ₦0.5B a year more, approval −2.
    - Governor, refused: a three-day strike, then ₦1.2B arrears, ₦0.8B a year, approval −4.
    - President, smaller rise: ₦1B arrears, ₦0.6B a year, approval −2.
    - President, refused: a general strike, then ₦2B arrears, ₦1B a year, approval −4, party −2.
- **Test:** `tests/economy.test.mjs`.

## A President's ministers come from all of Nigeria (29 Nov)

- **What a player said:** "I'm the President. I need ministers and only northern ministers are available?"
- **Why:** the three nominees for a new ministry took the President's home zone and the next two in the list. The list runs North-West, North-East, North-Central, then the South, so a North-West President always got three northern nominees. Their names also came from the President's home state.
- **Fixed:**
  - A President's nominees come from three different zones, those with the fewest ministers first, each from a state with no minister yet where there is one (Section 147(3): a minister from every state; Section 14(3), federal character).
  - Each name belongs to that state, and the card says where the nominee is from ("from Enugu State, South-East").
  - The same goes for replacing a sacked minister and for a new name.
  - A Governor's nominees stay the state's own.
- **Test:** `tests/e2e/fed-nominees.mjs`.

## Two players' feedback, answered (28 Nov)

- **Strikes** (Gozie: "If there is more than one strike and I open one, I will never be able to get to the other"):
  - The strike cards showed only on the full Today screen, so half of players (the simple Today of the A/B test) never saw them.
  - Tori's link always opened the first strike.
  - Now every strike shows on both layouts, each with its own roundtable, and Tori's link opens the right one, or the list when there are several. When both rounds with a union are used, the card says talks reopen in January. Test: `tests/e2e/strikes-board.mjs`.
- **Things that come and go** (Gozie: "I see the visit the President… and then it's gone"):
  - An **Opportunities** tray on both layouts lists the once-a-year chances: visit the President, a trade mission, visit your godfather, host a Space, and the Economic Advisory Council for the President.
  - It shows what is done, says they close when the year ends, and notes a missed visit.
  - Before the year ends, the adviser gives one last call if any are still open. Test: `tests/e2e/opportunities.mjs`.
- **Costs before choosing** (Gozie: "flying blind"):
  - Programme choices (who owns a plant, how a programme is done locally) now show their effects, their risk in plain words ("About 1 in 3: a white elephant") and any later bonus.
  - The project proposal shows what it uses of the year's big moves.
- **Political capital** (Gozie: "stifling the gameplay"; the top-row meter stays removed, as decided on 20 Nov):
  - Small works and equipping a finished project are free.
  - You earn more during the year: a law signed, a project opened, or the godfather's blessing, up to 2 a year.
  - One unused point carries into the next year.
- **Broken buttons** (Chisom):
  - The feedback form asks which button did not work, and sends the last 8 buttons the player pressed; both show on the feedback page.
  - `tests/e2e/dead-buttons.mjs` presses every button on the main pages and lists any that change nothing.
- **More politicking** (Chisom):
  - **Visit your godfather**, once a year: ask his blessing (+1 political capital, party +4, he will want a favour), bring an envelope (₦0.5B), give him two appointments, or tell him the sharing is over (approval +3; about 1 in 3, he turns against you).
  - **Senators serve more terms**: a re-elected senator can go on to term 2, 3 and so on, gaining standing in Abuja while the district tires of the same face. Test: `tests/e2e/senate.mjs`.
- **Two new careers** (Chisom: "more positions"), both free, in Careers (`game/systems/roles.js`, `RoleCareer`):
  - **Deputy Governor:**
    - Three starts: the Governor's loyalist, the zoning pick, or the godfather's man.
    - Eight half-years of matters: the Governor abroad without a Section 190 letter, the godfather's plot, a starved office budget, flood relief money, town halls, clashes in your LGA, and an impeachment notice once the Governor turns on you (Section 188).
    - Verdicts: the party's candidate, on the ticket again, dropped, or impeached.
  - **Minister:**
    - Three starts (technocrat, party man, the President's friend) and four ministries (Works, Health, Power, Education), each with its own crisis.
    - Senate screening first (Section 147); then FEC contracts, budget defence, the Permanent Secretary, strikes, envelopes, reshuffle rumours and oversight summons.
    - Verdicts: promoted, term complete, or sacked.
  - Every choice shows its effects and its risk before it is made. Each career has its own notebook of how the office really works.
  - Tests: `tests/roles.test.mjs`, `tests/e2e/roles.mjs`.
- **Not built:** a Speaker career. Conflict and violence events already exist widely (convoys, ambushes, thugs, plots).

## The adviser's "Unblock…" works (27 Nov)

- **What the owner saw:** "Unblock Patch the potholes on the busiest road" → Open Projects did nothing useful, many times.
- **Why:** the button only opened the list; a suspended project had no button to resume it (a dead end); and an abandoned project kept the advice up forever, though nothing could be done.
- **Fixed:** the advice covers only stalled and suspended sites ("Resume …" for a suspended one) and opens that project. A suspended project has **Resume the work** (the bank pays this year's share at the year's end) and **Abandon**. Test: `tests/e2e/unblock.mjs`.
- **The other adviser buttons, checked:**
  - Most were sound: each calls its action, or opens another page that has what it promises.
  - "Publish an audit before EFCC does" opened the Wiki biography, which has no audit. It is now "Audit a ministry" and opens a commissioner's meeting, where "Audit their books" is (Ministries if none is appointed).
  - "Inbox clear enough to sponsor a bill" now opens the Bills tab.
  - The non-urgent "Start a visible flagship project" came before the urgent notes (corruption, approval crisis, stalled sites) and kept them from ever showing; it now comes after them.
  - The desk passes over the notes shown elsewhere on it (budget, allegations) to the next one instead of going silent.
  - An old "Award a contractor" note that saves no longer reach was removed.
  - Test: `tests/e2e/adviser-buttons.mjs`.

## The economy page: real GDP, sectors, industries, credit rating (27 Nov)

- **What a player asked for:** the real GDP of the state and the country, more on each sector, industries at state level, and a credit rating.
- **Built** (`game/systems/economy.js`, the `EconOverview` panel at the top of the Economy page):
  - **GDP:** Nigeria starts at ₦372.8 trillion (NBS, rebased, 2024). A state starts at its share of BudgIT's 2021 state estimates; 13 states are published, and the rest are estimated from their rank and marked as estimates. GDP then moves with the game's economy, and the page shows the rank and the change since taking office.
  - **Sectors:** six cards (education, health, agriculture, economy, infrastructure, security) in measures people know, each with "what moves it".
  - **Industries:** up to four per state, from what it grows and digs (cassava, cocoa, cement on limestone, Nasarawa lithium, Ondo bitumen, the Aba hub). Build asks who owns it: the state (full cost, white-elephant risk), a partnership, or the investor (tax holidays, walk-away risk). The state's plant and a partnership go through the project steps like any project (an industrial project: the Commerce ministry, the budget, the contractor award); the investor's own plant does not, because it is not a state contract (owner, 28 Nov: "I didn't even get to award it"). The panel shows where each stands: awaiting a contractor, being built, open.
  - **Credit rating:** rated every year from debt against revenue, arrears, unpaid loans, corruption and a late budget. States are rated by Agusto & Co.; Nigeria by S&P and Fitch, on the global scale (B at the start). A bond needs BBB or better; every loan's interest moves with the grade; a change makes the front page.
- **Build time:** a project's proposal shows "Expected: 18 months" (`SYS.expectedMonths`, `BUILD_MONTHS` in projects.js) in place of "Takes about 2 years". Each figure falls inside the project's last year in play, and a bigger job adds 12 months a year. **Speed it up** (every project): a second contractor on site halves the months, for 25% more (was: a second contractor only on jobs too big for the ministry, +12%).
- **Tests:** `tests/economy.test.mjs`, `tests/e2e/economy.mjs`, `tests/e2e/build-time.mjs`.

## Money that says what it does; bankruptcy that means something (23 Nov)

- **What the owner saw:**
  - "How does the state become bankrupt, and what happens?"
  - "I came back from the US but the money didn't reflect in my treasury… even when the treasury has zero balance, money is still being spent. The money system is broken."
- **What was happening:**
  - **Spending at ₦0:** whatever the Treasury cannot pay is borrowed (`SYS.pay`), up to the lenders' limit; wages and running costs are borrowed past it. This was noted only in the log.
  - **Trip money** raised own revenue (IGR) by "₦2B" *a year*, arriving month by month. Only the travel cost left the Treasury that day.
  - **Bankruptcy** happened only if yearly revenue fell under about ₦2.2B, which is almost never.
- **Fixes:**
  - **Borrowing is shown:** every borrowed payment pops up "🏦 The Treasury was short: ₦X borrowed for … Debt is now ₦Y." This covers `spendB` and decision costs (`scFx`).
  - **The meter:** with ₦0 and a debt, the Treasury meter reads "owes ₦Y".
  - **Trips:** a quarter of a trip deal's yearly revenue is paid into the Treasury at once. The result card says "Paid into the Treasury now (first instalment)" and "Own revenue, every year from now: +₦X a year".
  - **Bankruptcy:** debt at 1.5× the lenders' limit (2.4× a year's revenue on Medium) with salaries 3 or more months behind.
    - **The first time,** Abuja bails you out with conditions: salaries are paid, the debt grows, approval −3, party −4.
    - **The second time,** the state is bankrupt and your government falls.
    - **The old rule** (revenue collapsing under the floor) still applies.
- **Tests:** `tests/e2e/money-honest.mjs` (test hook `SOP.spendTest`).

## Lose the Speaker race, lose the House (23 Nov)

- **What the owner asked:** "First I lose majority in the House, so I have to deal with the Speaker to get my bills and programmes through. The Speaker has his own programmes that he wants done. If my own person wins then I am safe."
- **The race** (`SYS.speakerRace`): the result is `hostile` when the winner is not your party's candidate and you did not back him.
  - **If your candidate wins,** or you backed the winner, you are safe, as before.
  - **If the race is hostile,** you lose your majority at once. The House drops to just under half. The new Speaker has two programmes of his own (`SYS.speakerAsks`), for example:
    - township roads in his constituency;
    - a specialist hospital in his home town;
    - a new Assembly complex;
    - financial autonomy for the House;
    - an empowerment scheme;
    - a university campus.
- **The Speaker's price,** every year after the race (always kept):
  - **Fund one of his programmes:** his bloc votes with you that year, budget included. Once both are funded, he stops being hostile.
  - **Committee chairs and contracts for his members:** a deal for this year (corruption +, approval −).
  - **Refuse:** you stay without a majority. Your bills stay off the order paper (a blocking objection on every bill), and new programmes get no money ("The House will not fund it").
- **Tests:**
  - `tests/e2e/speaker-hostile.mjs`: paying wins the House back with one programme still owed; refusing keeps you without a majority.
  - `tests/e2e/living-house.mjs` now walks through the farewell. Its end-of-career checks pass again.

## A strike on election day sinks you (23 Nov)

- **What the owner asked:** "If ASUU or NLC is on strike by the time the election comes around, without an MoU in place or full payment, nothing can ever make your party or successor win the election. Nothing."
- **The rule** (`liveStrikes()`: any strike with `on`; an MoU suspends a strike and payment ends it):
  - **Re-election** (the governor's or the President's): you lose, whatever the record, the campaign or the test boost. The result says "The ASUU strike was still on…", and no petition is offered.
  - **Your successor's race:** your candidate loses, at 38% at most. The record explains why. A successor decided without a race also loses.
  - **A warning** at the start of each election year (year 4 and the last year) while a strike is on, and on the successor's race screen.
- **Tests:** `tests/e2e/strike-election.mjs` (it plays to the re-election).

## Japa money is never forgotten (23 Nov)

- **What the owner saw:** "This is the second time money is being japaed. I got nothing in the visit to the President or even a letter on how to recover it. For the presidency, the same."
- **The cause:** hiring a new contractor for the site cleared the project's `fled` flag. With it went three things:
  - the project's "Get the money back" button;
  - the Aso Rock visit's recovery request;
  - the next year's japa letter, which also needed the site to still be stalled.
- **Fixes:**
  - **The money stays owed** (`japaOwed`: `fledM`, not recovered, not let go), whoever is on site now.
  - **The japa letter still comes after a new contractor.** It offers recovery or "Let the money go", and hire/abandon only while the site is stalled.
  - **A yearly letter** (`japa_remind`, always kept) says how to get it back. The governor flies to Aso Rock to ask the President; the President has the Attorney-General ask. Each shows your standing against the bar needed. The other choices are "Not this year" and "Let the money go".
  - **A firm that fled never bids again** (`fledId`/`fledFirm` excluded in `eligible`).
- **Tests:** `tests/e2e/japa-owed.mjs`. The japa, japa-president, visit and state-visit browser tests pass, and 452 unit tests pass.

## The FCT has a minister, not a governor (23 Nov)

- **What the owner saw:** the trade mission listed "FCT · Gov. Damilola Inuwa (your party)". The FCT is run by a Minister of the Federal Capital Territory, whom the President appoints.
- **Fixes:**
  - **In the game:** "Minister …", labelled "appointed by the President" instead of "your party" or "opposition" (`nGov`, `nbSide`). This covers the trade mission, the neighbours list and the rivalry.
  - **On Tori:** the account is `@FCTMinister`, "Minister of the Federal Capital Territory · appointed by the President". The FCT's posts no longer say "FCT State" or "Government House".
- **Tests:** a unit test in `tests/plans.test.mjs`. The councils and calendar browser tests pass.

## Your first post on Tori (23 Nov)

- **What the owner asked:** "My first post on Tori should be announcing that I am happy to have been elected (or we have reclaimed our mandate via the tribunal) and we look forward to getting on with our agenda."
- **How it works:** at the start of the first year, once the government is formed, your account posts once (`SYS.toriFirstPost`). This applies to the governor and the President.
  - **After a normal win:** "Thank you, Ogun! I am humbled and happy to have been elected your Governor. To those who voted for us and those who did not: I will serve you all. Now we get on with the work: Build, Build, Build. #ANewDawn"
  - **After winning at the tribunal:** "Justice has prevailed. The tribunal has restored the mandate you gave us at the polls…" The tribunal win is carried into the game as `setup.wonInCourt`. For the governor it comes from the reinstated petition; for the President, from `petitionWon`.
- **The second term** ("make sure it spreads into our second term"): year 5 opens with its own post.
  - **After re-election:** "Thank you, Ogun, for re-electing us! Your trust is humbling. Four more years to finish what we started: … #FourMoreYears"
  - **After winning a re-election petition:** "We have reclaimed our mandate to continue. The tribunal has restored what you gave us at the polls…" This uses `stc.reWonInCourt`.
- **Tests:** `tests/e2e/tori-first.mjs`. All four versions post once, at the start of their term.

## The last month in office: closure before the record (23 Nov)

- **What the owner asked:** "now if i finish, next thing i see is see results and i am out… how best to give closure… build it. let lovable generate the images". Later: "i dont want that two years later", so the ending stops at 29 May.
- **Who gets it:** a governor or President who leaves on their own feet: a full term, stepping down, or losing re-election. These are `SYS.FAREWELL_ENDS`. The record still comes after it.
- **The five beats** (`game/systems/farewell.js`, `farewellView` in the game screen), each one tap or one choice:
  1. **The commissioning rush.** Cut up to two ribbons. A finished project gives approval +1. A site 50% or more built can be commissioned anyway: approval +2, a Controversies line in your biography, and a little more EFCC exposure.
  2. **The last Executive Council** (or Federal Executive Council for the President). Each commissioner says one line in character, and no two say the same thing. The most corrupt one asks for "one last approval": sign it or refuse.
  3. **The midnight files.** Each is tempting, and each feeds the EFCC's file and your successor's mood:
     - appoint loyalists to boards for five years;
     - sign a pardon list with a friend on it;
     - give the last big contract to a friend (₦150M into your campaign fund);
     - share out the lagoon plots.
  4. **The farewell broadcast:** proud, humble, or fighting. The tone sets the newspaper's front page, approval, and how your successor speaks of you.
  5. **29 May:**
     - the handover notes;
     - the successor takes the oath, and your immunity ends;
     - the successor's speech: warm, polite or a snub, depending on who they are, the handover dossier, your broadcast and your midnight files;
     - the convoy, or for the President the jet from Eagle Square;
     - home to your own LGA, where your people line the road if they liked you.
- **What the choices change:** approval, party support, the campaign fund, biography lines, and the EFCC file. The record's EFCC verdict adds the farewell's exposure.
- **Pictures:** Lovable's 10 pictures (`docs/LOVABLE-FAREWELL.md`) are in `public/art/farewell/`. Existing art stays as a stand-in if one fails to load (`SYS.FAREWELL_ART`).
- **Nothing pops up over the farewell:** the career record, the Hall of Governors question, the cabinet share card and the feedback question now wait for it (`endReady`). They also count its choices in the score.
- **The test bot knows the farewell's buttons** (`tests/e2e/lib.mjs` PRIO).
- **Tests:**
  - `tests/farewell.test.mjs` (451 unit tests pass).
  - `tests/e2e/farewell.mjs`: all five beats, then the record, with the midnight files feeding the EFCC. It also passes after a lost re-election.
  - Test hook: `SOP.endTest(kind)`.

## The guide, like Lagos Life's wiki (23 Nov)

- **What the owner asked:** "See how they did their how to play… build all."
- **One source:** `game/systems/guide.js` holds the guide for both the game and the website. When the game changes, change this file and `GUIDE_UPDATED`. It has:
  - `QUICK`: how to play in 5 minutes, each step with where to tap ("Desk → Mailbox").
  - `TOPICS`: 11 topics named the way a player thinks: Start here, A year in office, Your four meters, Money, Projects, Your government, Politics, Courts & the law, Tori & the people, Other careers, Help & FAQ.
  - `HOWTO`: 39 quick answers.
  - The glossary (from `glossary.js`, each meaning once).
  - `searchGuide`: searches word stems across all of it.
- **In the game:** How to play → the five basics → "Read the full guide" opens the guide (`GuideView`). It has:
  - a search box;
  - the five steps;
  - "How to… 39 quick answers";
  - the topics, the glossary and the Civic Lens;
  - "Was this helpful?";
  - "Last updated".
- **Retired:** the old 19-section guide, which read like developer notes ("Economic Production Engine") with stale facts. The basics' third card is now "Four things to watch": People, Party, Treasury, Godfather.
- **On the website** (`server/wiki.mjs`):
  - **The pages:** `/wiki`, `/wiki/<topic>`, `/wiki/how-to`, `/wiki/glossary` and `/wiki/search?q=`. They can be shared and found by search engines, and follow the phone's dark mode.
  - **Links to it:** the landing page links to it.
  - **What the server image needs:** the Dockerfile copies `guide.js` and `glossary.js`.
- **"Was this helpful?" votes:** `POST /api/guide-vote` counts a yes or no for each page, at most 40 a day per address, in `DATA_DIR/guide-votes.json`. The feedback page shows the counts.
- **Also:** the market project's video (`public/art/reels/market.mp4`, Gemini). It plays when a market is built.
- **Tests:**
  - `tests/guide.test.mjs` (446 unit tests pass): every link inside the wiki goes to a real page, no stale or builder's words appear, the server serves `/wiki`, and votes are counted.
  - `tests/e2e/guide.mjs`: the five steps, search, a topic, a vote, a quick answer and the glossary.
  - `tests/e2e/glossary.mjs` now checks the underlining on the Money topic.

## The courts are back (23 Nov)

- **What the owner asked:** "We used to have industrial court and other courts where we were sued after investors came in, and we could fight it all the way to the Supreme Court. What happened to it?"
- **What happened:** the courts were never removed, but the yearly cap on decisions (since 5 Oct) hid them.
  - **Lowest urgency:** a lawsuit (`judiciary`) and the National Industrial Court's ruling (`nic_ruling`) had the lowest urgency. So they were nearly always "handled by your chief of staff".
  - **Never came back:** the case was still marked as seen, so it never returned.
  - **Lost in the mailbox:** a case left unopened there was dropped too.
- **Fixes:**
  - **Always seen:** lawsuits and the Industrial Court's ruling are always kept (WAR). The appeal chain is unchanged: State High Court → Court of Appeal → Supreme Court.
  - **Never lost:** a court case left unopened is adjourned to next year ("It has not gone away"). The Industrial Court's ruling waits too.
  - **Investors come first more often:** investor visits move up the queue (42 → 56), so their land and mining deals, and the lawsuits that follow, happen again.
- **Tests:** `tests/e2e/courts.mjs`. A governor who forced the budget through is sued by the opposition at the State High Court, and can fight (and appeal if they lose) or comply.

## One device at a time (23 Nov)

- **What the owner asked:** the "You're playing on another device · Play here" screen, so two phones never overwrite each other's game.
- **How it works:**
  - **Who owns the save:** each open of the game has its own device id. The newest open owns the save (`activeDev` in `server/vatar-server.mjs`). A save from another device is refused with `moved: true`. Saves without a device id (older pages) still work.
  - **The older device stops:** it shows "You're playing on another device. Your game moved there just now. Play here to bring it to this phone. Nothing is lost." It no longer saves, even to the phone, so it can't overwrite the newer game.
  - **When it checks:** on every save, every 30 seconds while the game is open, when the phone comes back to the game, and when Vatar resumes it.
  - **Play here** (`/api/device/claim`): takes the save back, puts the server's newer copy on this phone, and reloads.
  - **Not now:** leaves the game on screen, asleep, with a "Play here" bar at the bottom.
  - **After a server restart,** the first device to save owns the save again.
- **Where it works:** Lagos Life only. Our own site (seatofpower.online) still merges the phone's and the server's saves as before.
- **Tests:** `tests/saves-server.test.mjs` covers the newest open owning the save, the older phone's save being refused, Play here taking the save back, and the other phone then being the one asleep.

## Plans you can carry out, and ministers on Tori (22 Nov)

- **What the owner asked:**
  - Ministers and commissioners should have their own Tori accounts, where they post what they are doing.
  - A minister asked to come back with a plan should bring a real plan that the player can carry out, and that changes things when it is carried out.
- **Recovery plans** (`game/systems/plans.js`). The plan option can come from you, from the Chief of Staff or from the Head of Service's brief.
  - **The plan comes back as a letter.** The following year the commissioner or minister writes, signed with their own name. The letter lists each step with its cost and what it does (`recoveryPlan`).
  - **Stalled projects come first.** The first steps restart up to two of the ministry's stalled projects by paying what they still need.
  - **Then the sector's own steps,** three for each sector: works, health, education, farming, security, justice and administration. Examples: re-tendering the contracts, hiring 300 nurses, getting seeds out before the rains.
  - **The President's plans cost ten times more.**
- **Your choices:**
  - **Approve the whole plan.**
    - The money is paid now, and the stalled sites restart now.
    - The ministry's performance rises.
    - The plan's results land the following year as a "because you…" card (`planEffect`). They are scaled by how well the ministry delivers.
  - **Approve the first two steps only.**
  - **Send it back.** Nothing is spent, and the minister's loyalty drops by 3.
- **Crooked ministers:** a crooked minister pads the plan. Your adviser flags the padding, and less of the plan gets done.
- **The card is never dropped** (WAR `sc#rplan_`).
- **Ministers on Tori** (`toriCabinet`). Each year up to four ministers or commissioners post from their own accounts. A handle looks like @HonOladipo_works, with the line "Commissioner · Works" (or "Minister · …" for the President).
  - **What they post:** the first step of the plan you approved; a project opening; progress on a site, with the percentage done; an honest or evasive line about a stalled site; their own sector's day-to-day work.
  - **The weak make excuses,** and a disloyal minister throws shade.
- **Tests:**
  - `tests/plans.test.mjs` (440 unit tests pass).
  - `tests/e2e/recovery-plan.mjs`: the letter lists 4 costed steps, and approving restarts the stalled road and raises the ministry's performance from 38 to 46. Next year's results are booked, and the commissioners post on Tori.

## Printed money is felt: inflation (22 Nov)

- **What the owner asked:** "There has to be a stronger consequence … the consequence has to be felt."
- **How it works now** (`game/systems/inflation.js`):
  - **Printing raises inflation:** Ways and Means (from the FAAC card or a strike payout) raises it in proportion to the amount against the federal year's revenue (`printImpact`, at least +6 points; it starts at 18%).
  - **The print card** (`printCard`) spells out the cost: inflation before → after, what every programme and project will cost, approval each year, the dollar debt, the NLC and food protests.
- **While inflation is above 15%:**
  - **Prices:** every programme and project costs more (`SYS.priceF`: +1% per point above 15). Programme cards, the yearly cost and project estimates include it.
  - **Approval** drains every year (up to −8).
  - **The naira falls,** so the dollar debt grows.
  - **Strike:** past 25% the NLC strikes for a pay rise (cause "prices").
  - **Food protests:** past 30% there are food-price protests (approval −2 and a front page).
  - **The Central Bank's card** (kept every year when inflation is 20% or more): back it and raise rates (inflation falls 3× faster; approval −2 now), or overrule it (+3 points).
  - **On screen:** the budget header says it ("Inflation 34%: every programme and project costs 19% more"), and the Treasury has an Inflation tile.
- **Tests:** `tests/stateprofile.test.mjs` (435 unit tests pass) and `tests/e2e/inflation.mjs`.
  - `tests/e2e/federation.mjs` now reads the Treasury meter in any unit (₦0, ₦40M, ₦2.0B). It had broken with the words review.

## No half-done letters (22 Nov)

- **What the owner saw:** a letter that read only "Hon.", and the White House and UN Geneva letters with no text at all.
- **Fixes:**
  - **The letter opening** (`two`) keeps whole sentences and never stops at a title (Hon., Dr., Gen., Prof. …). A short first sentence brings the second with it.
  - **War and diplomatic letters** (`sc.letter`: the White House, the UN in Geneva …) show their own sender, office and full text.
  - **A letter with its own lines** reads them (the students' letter used to read "Since the ASUU strike").
- **Test:** `tests/e2e/letters-full.mjs` plays a governor and a President and reads every letter that arrives (44 in its run). None has a short body. `SOP.lettersTest()` is a test hook.

## Buildings are projects; the President's year is federal; invitations read in full (22 Nov)

- **A building chosen at the cabinet meeting is a real project** (`DEBATES[*].projB`). The owner asked why "40 classroom blocks" didn't go through the normal project process. It now does:
  - Choosing a build option opens the project plan, prefilled and run by the winning commissioner's ministry. It no longer spends at once.
  - The build options are 40 classroom blocks, a specialist hospital, 40 patrol vehicles, an irrigation dam, girls' boarding schools, a tech park and a housing estate.
  - Test: `tests/e2e/exco-project.mjs`.
- **The President is not asked about hand pumps and classrooms:**
  - The cabinet-meeting card (state commissioners debating a flagship) no longer runs for the President.
  - Quick wins are federal for the President (`FED_QUICK_WINS`): the port backlog, resident doctors' arrears, the Lagos–Ibadan expressway, the grain reserve, soldiers' pensions, power for the teaching hospitals.
  - The money leaks read in federal terms (`leakNames`): ghost workers on the federal payroll, padded federal contracts, agencies keeping revenue off the books, port fees taken in cash.
  - A scripted 4-year presidency shows none of the governor's items.
- **Invitations read as the full letter.** The Netherlands letter used to say only "Ports, flowers and farm technology." It now shows who is inviting (the Dutch Agri-Energy Investors' Forum, The Hague), what it is (a €40M farm and solar project; you are on the shortlist), and what going or sending someone means. The Abuja and wedding invitations work the same way.

## The words review, round 1: Perplexity's fixes (22 Nov)

From Perplexity's review of `docs/PERPLEXITY-WORDS-REVIEW.md` (Routes A and B):
- **Broken text fixed:**
  - "₦0.0B" now reads "₦0", and small sums read in millions (`naira`).
  - "app -3" and "APP hit by shock" now read "Approval fell because of the …".
  - "Hon. Hon." can no longer happen (`addL`), and "Last year Hon." is no longer cut off at "Hon." (first-sentence rule).
  - "0K jobs" is fixed.
  - "one of its one yearly targets" now reads correctly.
  - "Delivered: Delivered" is gone, and "[CHAIR]" now reads "· Chair".
  - "each districts" is fixed (`plainwords` keeps the singular).
  - Lower-case "lg chairman" is fixed.
  - Debt interest is no longer shown when nothing is owed.
  - Biography sentences no longer have a colon in the middle ("the economy, 2027: Left …", "ASUU: …").
- **One name for each thing:**
  - "In the bank" / "Bank" / "Into the bank" now read **Treasury** everywhere (bank accounts stay bank accounts).
  - **Party support**, and **the state's own revenue** (**independent revenue** for the President).
  - **from Abuja (FAAC)** and **debt payments**.
  - **Special Adviser**, no longer "SA".
  - **Permanent Secretary**, no longer "Perm Sec" or "PS".
  - "Head of the Civil Service" now reads "top civil servant".
  - The Record shows **Year N**, no longer "T N". Efficiency, Resistance to change and Corruption are spelled out.
  - "the mailbox" is used for letters, and "Every letter is answered" replaces "The tray is clear".
- **Units:**
  - Meter changes are points ("Security +5", "Approval −3"; `fxChip`, `statRows`).
  - Money is in naira, and Abuja's share is in %.
  - Programme cost reads "₦2.0B a year · 1 year", not "× 1y".
  - Risk chips say what can happen ("30% chance of a backlash", "chance it fails", "chance it comes back").
- **Time:** a turn is a year. The budget is "to share out this year" (no more "the next six months"), and "On to year two" / "On to the next year".
- **The budget shows its sum:** own revenue + from Abuja − debt payments = the total.
- **Bills show the votes:** "Likely to pass · 18 of 30 back you, 16 needed".
- **Plain labels:**
  - "Fixes:" replaces "Answers:".
  - "Risk: some of the money may be stolen" replaces "Money can leak".
  - "Abuja sent 90% of the money expected" replaces "The allocation came in at 90%".
  - "PUBLIC IMAGE" replaces "NARRATIVE SHIFT".
  - The protest card no longer names #EndSARS, and "slum corridor" becomes "a poor neighbourhood".
  - The biography no longer says "Wikipedia": it is "Your biography" and "Profile", and "Still in office" replaces "Incumbent".
- **Glossary:** 20 new terms, including executive order, arrears, swing voters, C of O, PHC, Amotekun, Hisbah, NERC, mini-grid, derivation, Eurobond, the Excess Crude Account, the Federation Account, okada and keke. Translations were added for Treasury, Party support and the state's own revenue.
- **Tests:** unit tests 434 pass. These browser tests pass: rebuild, mail, cabinet, labour, peace, assent, local-state, projects and tours. president.mjs still has only its 2 earlier failures.

## Films: power, seaport, refinery (22 Nov)

- `public/art/reels/power.mp4`, `seaport.mp4` and `refinery.mp4` come from the owner's Gemini videos: 1024 px wide, muted, 10 s.
  - Power plants and rural electrification play their own film now; a pipeline borrows the refinery's.
  - The refinery was cut at the scene change (10.17 s) of the 20-second clip.
- The patrol fleet video (`vehicles.mp4`) is installed too, at the owner's request, though it shows Toyota badges and a crest. `docs/GEMINI-REELS.md` has a re-prompt for a cleaner version.

## The presidency is a presidency: works on their routes, the Federation Account, current laws (22 Nov)

- **Federal works go where they make sense** (`SYS.FED_WHERE`, `fedFits`, `fedPlace`). The owner saw "a coastal road in Jigawa".
  - The coastal highway goes only to the 8 coastal states. The railway follows Lagos–Kano, the gas pipeline follows Ajaokuta–Kaduna–Kano, the refineries go to the Delta, the dam to Taraba, and a Niger bridge to the river.
  - A need only lists works that can go to its state (`needType` filters the fixes).
  - Two new programmes work anywhere: **Rebuild the federal trunk roads** and **A special economic zone**.
  - A typed "coastal road" or a seaport in a state with no coast is refused (`SYS.siteProblem`), and the plan is checked again at approval.
  - Federal project costs follow the state's land.
- **The President's megaprojects ask the President's question** (`SYS.fedProgramme`), using the same local question sheet:
  - coastal highway: Lagos beach, re-route inland, or toll
  - railway: foreign loan, budget, or concession
  - pipeline: army, ex-militant contracts, or communities
  - refineries: national company, private operators, or licensing the illegal refiners
  - bridge: toll or free
  - dam: settle the arbitration, restart, or an export bank
  - grid: the transmission company, a concession, or the states
- **The money comes in monthly** (`SYS.fedMonth`, `fedMonthRows`). The governor's FAAC day card no longer runs for the President. Instead:
  - **FAAC · the Federation Account** shows the month: the gross account, 13% derivation to the oil states, then the states 26.72%, the councils 20.60% and the Federal Government 52.68%, plus the agencies' own revenue.
  - On a short month the President chooses: make the national oil company remit in full, Ways and Means from the Central Bank (inflation next year), a Eurobond, hold capital releases, or owe federal workers.
  - **The Governors' Forum** comes to the Villa for a bailout: augment from the Excess Crude Account, bailout loans against their FAAC, or refuse.
  - The treasury tiles, the inherited-treasury card and the yearly banner use federal words. `FAAC_` and `SYS.keepWord` keep "FAAC" and "governors" from being swapped on the President's screen.
- **Federal bills and programmes reflect the laws already passed:**
  - Electricity Act 2023 → its amendment
  - Petroleum Industry Act 2021 → 5% for host communities
  - Tax Acts 2025 → end the waivers
  - Local government autonomy → enforcement of the 2024 Supreme Court ruling
  - Minimum Wage Act 2024 → its review
  - Proceeds of Crime Act 2022 → unexplained wealth
  - Not Too Young to Run 2018 → lower the ages again
  - The student loans fund (2024), the national ID and the payroll are now framed as widening or finishing them.
  - The railway and the pipeline say what is already built.
- **The word swapper:** "State Secretariat" becomes "Federal Secretariat".
- **Tests:**
  - `tests/stateprofile.test.mjs` (434 unit tests pass). A scripted 4-year presidency run flagged no state wording.
  - `federation`, `japa-president` and `local-state` pass.
  - `president.mjs` still fails 2 checks (the President's Tori chip and the Villa compound image). These fail on the earlier code too.

## Every state's own programmes and bills (22 Nov)

- **What changed.** A new module, `game/systems/stateprofile.js`, gives every state a short profile of real facts:
  - its land (creeks, lagoon city, gullies, rainforest, savannah, plateau, the dry north)
  - whether it runs its own power market (NERC's list of 15 states), or, for Abia, the Aba ring-fenced area
  - its oil, Sharia law, the Hisbah, almajiri children, bandits or insurgents, and floods
  - the laws it already has (grazing law and year, Child Rights Act, VAPP)
  - its security corps (Amotekun, Ebube Agu, Community Watch Corps, Civilian JTF …)
- **Programmes follow the state** (`SYS.localProgramme`). The card says "📍 In <state>: …".
  - Rural electrification, water, roads, irrigation, classrooms, free education, health centres and the security corps ask one local question before they start.
  - The answers have real trade-offs. In Abia: meters in the Aba ring or mini-grids outside it. In Lagos and the other own-market states: license developers, build, or partner the federal agency. In bandit states: who guards the sites. In the creeks: flared gas or solar on stilts.
  - Each answer changes the cost (`costF`) and the years. Its result, good or bad, is rolled once (seeded) and lands next year as a "because you…" card.
  - Some programmes change shape:
    - irrigation in the rainforest becomes farm processing (palm, cocoa, rice mills)
    - irrigation in the creeks becomes fish farms
    - dry-season irrigation does not exist in the south
    - free education in almajiri states adds almajiri integration
    - school feeding serves the state's own food
- **Project costs follow the land** (`SYS.estimate` with `opts.state`). Gully country and Lagos cost more, solar in strong-sun country costs less, and deep boreholes in the dry north cost more.
- **Site trouble follows the land.** A gully opens in the rains, and gunmen hit unguarded sites in bandit country.
- **Bills follow the state** (`SYS.localBills`, `SYS.stateBills`, `SYS.localHouseBills`).
  - A law the state already has becomes the law that funds it: the grazing law becomes an enforcement law, the Child Rights Act becomes Family Courts, VAPP becomes referral centres.
  - The north gets a Grazing Reserves law.
  - Each state has its own extra bills: the State Electricity Market Law (which switches the state to its own regulator) or a consumer law; a host community trust (oil states) or a revenue law; erosion control; flood plain; waterways safety; forest guards; the Hisbah board.
  - Bills show the fact behind them (📚).
- **Pictures:** all 40 from `docs/LOVABLE-STATES.md` were delivered and are in `public/art/variants/`. Programme cards, bill cards, the local question and the assent desk show the state's own picture. A unit test checks every picture is shipped and used.
- **Tests:** `tests/stateprofile.test.mjs` (431 unit tests pass) and `tests/e2e/local-state.mjs` (Ogun: the question, the plan, Ogun's bills).

## The Council remembers; Lagos produce (22 Nov)

- **The calendar letter's buttons now call the latest council functions** (`calFns`). Before, a letter written at New Year opened the Council with the game as it stood then, so a later answer (the debt, the export plan) could look unanswered.
- **The year-start update keeps the latest debt plan** (`setStc(p => ({ ...next, oldDebt: p.oldDebt }))`).
- **Lagos produces seafood and rice** (Imota rice), not "manufactured goods". The Council says "produces" and "<crop> producers", and the safety line covers fishing grounds.
- **Test:** `tests/e2e/council-once.mjs` (calendar letter → debt → export plan → the next sitting asks neither).

## The debt question is asked once (22 Nov)

- **The bug.** In year one, if the State Economic Council sat before the first budget (the yearly calendar letter makes this common), your answer about the last government's debt was wiped when the budget set up the year's accounts, so the Council asked again.
  - The accounts set-up now keeps a plan already chosen.
  - Closing the question without an answer also settles it on the four-year plan.
- **Test:** `tests/e2e/debt-once.mjs`. It fails on the old code and passes now.

## Create a missing ministry from inside a project, and carry on (22 Nov)

- **What changed.** When a new project needs a ministry you do not have, "Create the Ministry of …" no longer throws the plan away.
  - The plan is kept (`resumeFlow`), the ministry sheet opens, and after "Create and swear in" the same plan reopens with the new ministry in charge.
  - If the House refuses the money, or you close the sheet ("Back to the project"), you return to the plan as it was.
- **Tests:**
  - `tests/e2e/project-ministry.mjs`.
  - `tests/e2e/defence.mjs` now closes an open result card before approving the procurement. That was a test-timing failure from earlier, not a game bug.

## The tribunal after losing the short start; successors rarely betray (22 Nov)

- **The tribunal in the short start.** Losing election night in the short start now offers "Challenge the result at the tribunal", as in the long campaign:
  - three courts (Tribunal, Court of Appeal, Supreme Court) and four grounds;
  - lawyers paid from what is left of the war chest; evidence is better the closer the margin;
  - the "settle the panel" option if you can afford it.
  - Win and you take the oath. Lose and you can run again or go home.
  - `SOP_TEST.lose` forces a loss for tests (`tests/e2e/short-tribunal.mjs`).
- **Successor betrayal is the exception:** `(1 − loyalty) × 0.5`, +0.1 for high corruption, between 3% and 40%.

## Silence on Tori costs you; a settled strike takes its letters (22 Nov)

- **A year with no Tori post.** It costs approval −2 at the start of the next year, with a note saying so.
  - Citizens' posts in the feed: "#<Surname>MustGo", "too big to talk to us", "why can't … answer questions", "hiding behind proxies", "we elected you, tell us what is going on".
  - The opposition counts the years of silence.
  - Posting again ends it (game/systems/tori.js `toriSilence`; ctx `silent`).
- **A strike that ends takes its letters with it.** The strike's letters for the year (`sc#lab_tw_<union>_…`, for example the students' leader's letter about ASUU) leave the mailbox as soon as the strike is no longer on.
- **Tests.** The test bot now declines the yearly calendar letter ("Not this year") unless a test asks for it, so it does not leave a council open.

## A new game: you choose the state, the agenda and the running mate (22 Nov)

- **What changed.** With a politician already made, New game opens the short start (ExpressStart). It used to pick the state (your home state), the agenda and the deputy for you. Now it asks first:
  - **The state:** any state except the FCT, with your home state marked and selected.
  - **The agenda:** every flagship, showing its promise and which one the state needs most.
  - **The running mate:** the four candidates. Each shows its kind, what it costs you, any allegation and a same-district warning.
  - Picking anyone but the party's favourite starts with the party cooler (70).
- **Then as before:** the godfather's deal, the rally, election night and the oath.
- **Tests:** `tests/e2e/rebuild.mjs`, which also checks that the choices are kept in the saved game.

## Get the money back from Projects, and the lights-on film (22 Nov)

- **"Get the money back from …" button.** A project whose contractor fled now has this button in Projects, any year, until the money is home.
  - **President:** the Attorney-General asks the country, once a year. They agree at a standing abroad of 55+, and the money arrives at the year's end.
  - **Governor:** you fly to Aso Rock and ask the President (the year's visit).
- **The film.** The owner's Gemini film (`public/art/reels/dam.mp4`): a village at night, the lights come on, people pour out cheering. It is cropped, muted and 10 s long.
  - It plays when a dam is finished (the 3,000 MW hydropower dam included) and, through `REEL_SHARE`, for every power project: power plants, solar mini-grids and rural electrification.
  - The lights-on animation stays only for players who turn motion off.
- **Tests:** `tests/e2e/japa-president.mjs` and `tests/reels.test.mjs`.

## Lights on: the dam and power plants (21 Nov)

- **The new film.** When a dam (including the President's 3,000 MW hydropower dam) or a power plant is finished, the film should show a dark village with the lights spreading out. docs/GEMINI-REELS.md has the new prompts for `dam.mp4` and `power.mp4`, for Gemini to make.
- **The stand-in.** Until the films arrive, the result card plays a lights-on animation: `scenes/national-grid-dark` starts dark, a flash at the power line, then the lit city revealed outwards (public/seat-of-power.html, `o.lights`).
  - It is a still picture for players who turn motion off.
  - Installing a film (and adding it to `REELS`) replaces the stand-in.

## The President can ask again for fled money (21 Nov)

- **How the money comes back.** When a contractor flees abroad, the President's card offers "Have the Attorney-General ask … to freeze it and send it home". It works at a standing abroad of 55/100 or more. Summits and state visits, higher approval and lower corruption raise that standing. The full amount comes home the next year.
- **New: asking again.** If the country refuses, a card "Ask … again" comes back every year with the current standing, until the money is home or you let it go (chain kind `japa_ask`).
- **Tests:** `tests/e2e/japa-president.mjs`.

## Ultramodern classroom blocks (21 Nov)

- **New programme: "Build Ultramodern Classroom Blocks".** It costs ₦3.5B, takes 2 years, and gives literacy +5, health +1 and approval +7: 300 blocks with roofs, desks, toilets, fans and solar.
- **It is now the fix for the need "Pupils in … sit on the floor"**, together with recruiting teachers. School feeding no longer counts as an answer to children sitting on the floor.
- **Pictures (from Lovable, in the game):** `decisions/classrooms` on the programme card, `scenes/classroom-floor-before` on the need, and `scenes/classroom-commissioning` on the front page when the blocks are finished.

## The 9th letter, neighbours on Tori, and a deal with every neighbour (21 Nov)

- **The 9th letter.** Every year the Chief of Staff's "On this year's calendar" letter arrives outside the 8-letter cap, and the yearly card limit never drops it.
  - Its buttons open the State Economic Council and a trade mission to a neighbour (for the President, the Economic Advisory Council).
  - Picking one sends a follow-up letter for whatever is still not done.
- **Neighbouring governors on Tori** (game/systems/tori.js `toriNeighbours`). Each year a few of them post about their own work, and about the deal with you: warm if relations are good, sour if not.
  - An opposition governor jabs across the border when you are struggling.
  - All of them salute you once you have a deal with every neighbour.
- **A deal with every neighbour** (game/systems/interstate.js `tradeCoverage`; deals that later ended still count) pays out once:
  - approval +5 and party +3, and every neighbour warms to you;
  - a front page, the honour "Regional statesman", and +100 to the career score.
  - The limit on deals in force is now the number of neighbours, so every state can reach it.
- **XP pop-ups removed.** XP still counts in the progress sheet.
- **Tests:** `tests/neighbours.test.mjs` and `tests/e2e/calendar.mjs`.

## Tori posts that reflect what is going on (21 Nov)

- **The aide drafts posts about this year.** When you open Compose, server/tori-ai.mjs `makeToriCompose` (`/api/tori/compose`) drafts five posts from the record:
  - the best thing this year, and an honest post owning the worst problem;
  - a reply to the opposition by name, and a dated promise;
  - a tempting spin that the record contradicts.
  - Each draft carries how people reply, and the call-out when it is false. Drafts are cached per career and year.
  - This works for every office: governor, President, senator, chairman and ambassador.
- **The quick posts come from the record too** (game/systems/tori.js `toriOptions`):
  - this year's best and worst events, with an honest answer and a spin;
  - the approval change since last year, and complaints (answered or not);
  - salaries (owed or paid), projects, strikes, needs and fled contractors;
  - the opposition by name, and the trending tag.
  - The fresh ones come first.
- **Tests:** `tests/e2e/tori-live.mjs` checks the drafts (stubbed) and the record-based quick posts.

## Every bill you send comes back for you to sign (21 Nov)

- **Your own bills (the Bills tab).** When the House of Assembly or the National Assembly passes one, it no longer becomes law on its own. An "On your desk for assent" card opens. Sign it into law (the money is spent and the effects apply), or veto it (party −3, approval −1, not law, and you can send it again).
  - A bill waiting for your signature is saved with the game.
- **Bills in storylines** (the flagship bill and the President's crisis bills, including ones pushed through after a stall) come back the next year as "The … Bill is on your desk" (game/systems/storylines.js, the `_assent` beat).
  - Signing makes it law and moves the story on.
  - Vetoing sends the story down the bill's "failed" path, and the vetoed bill is not offered again.
- **Tests:** `tests/e2e/assent.mjs` and `tests/storylines.test.mjs`.

## Your opponent, your deputy and who comes after you (21 Nov)

- **The opposition on Tori is the person you actually beat**, with their party (`setup.election`). In the second term it is the person you faced at the re-election (`stc.reOpp`). Older saves get the rival's name corrected when they load.
- **A fallen-out deputy or Vice-President runs against you.** If the feud with the deputy (game/systems/rivalry.js) started and did not end in a truce, the deputy crosses to the opposition party and takes its re-election ticket. A red banner on the first campaign week says so. Once the deputy has defected, they lead the Tori attacks from Year 4.
- **The succession (second term, deputy still on side)**, in game/systems/succession.js:
  - **Year 6:** the deputy moves for your seat with the party chairman behind them. You can bless them, say it is too early, or tell them to stand down.
  - **Year 7:** you back the deputy, or anoint someone else: your best-performing commissioner or minister, or the Speaker.
  - **Year 8:** if you anointed someone else, the primary decides. You can pay the delegates, work the phones, or allow a free vote. The result depends on your party standing and approval, with some luck.
  - The outcome goes into the career story.
- **Tests:** `tests/succession.test.mjs`.

## New home screen: Abuja at Dusk (21 Nov)

The owner chose design A from the round-three canvas.
- **The picture.** The Abuja skyline at dusk fills the screen. On a laptop the content sits on the left; on a phone it sits below the picture, with the Seat of Power logo in between.
- **The banner.** A gold rally banner hangs on two cords over the skyline and sways slowly: "SAI <surname>!", from the player's politician (or the saved game's name). It always shows. It stays still for players who turn motion off.
- **Buttons.** Continue is the one gold button when a game is running. Without a save, the gold button is New game. Today's decision and New game (or Careers) sit below it as cards.
- **Top strip.** Streak, level and Ballots are labelled with words and open their sheets.
- **The rest.** On a laptop, language is a chip in the top strip and the credit sits small in the bottom-right corner. On a phone, both are in the menu. "Bring back an earlier career" is in the menu. The old lineup of portraits and the tagline are gone.
- **Tests.** The state picker now has the id `sop-origin`; the browser test helper selects it by that id.

## XP, levels, daily quests, Ballots and XP leagues (21 Nov)

The owner asked to "go full Duolingo". Everything here is won inside the game; no real money is paid out.

- **XP.** The game's own tracked events earn XP in every career: letters, Tori replies and posts, Spaces, trips, Senate votes and hearings, council work, the daily decision, each finished year or session, and a career's end grade (A earns 100). The rules are in `game/systems/xp.js`, and a green "+N XP" pops up after each one.
- **Levels.** Each level needs a little more XP than the last. Titles climb from Ward Volunteer to Elder Statesman. Every level-up pays 20 Ballots.
- **Daily goal.** The player picks 30, 50, 100 or 150 XP a day. The title-screen chip shows a ring that fills towards the goal.
- **Daily quests.** Three a day, of different kinds, the same for everyone that day. Each pays Ballots.
- **Ballot shop.** Streak Freeze (200; up to 2 held; spent before paid freezes), Double XP for 15 minutes (100), the Ballot Green portrait frame (300; worn at once, and it can be changed under Profile), and the title "Chief" (500; the Hall and leagues show "Chief" in place of "Hon.").
- **Leagues.** The weekly Ward-to-Villa leagues now rank players by the week's XP (`/api/xp/week`, stored as `xp-week-<w>.json`). The league falls back to Hall scores for weeks with no XP. The progress sheet shows the table and the countdown. The top three in each league get 50, 30 and 20 Ballots, claimed once when the player next opens the sheet.
- **Storage.** The store is `sop_xp`, synced with the web account and with Vatar storage.
- **Tests.** `tests/xp.test.mjs` and `tests/e2e/xp.mjs`.

## Trade with the neighbours (26 Oct)
From a player (Olajire Samuel, Ogun): "what about if Governors go on trips to other neighbouring states to do trade exchange with them". game/systems/interstate.js.
- **Real neighbours:** every state's land borders (checked both ways in tests). Each neighbour has a fictional governor, your party or the opposition, and relations that move with how you treat them.
- **The trade mission** (State → Economy, the councils page, the State Economic Council, and a Desk prompt): pick a neighbour, pick the deal, then go yourself (one big move, better odds) or send the Commissioner for Commerce (free). A no comes with their price: a share of the earnings, your vote at the Governors' Forum, or a boundary quarrel settled their way. One mission a year; three deals at most.
- **Four deals:** supply pact (their crop for your markets and factories), market access (your goods into theirs), a joint road and border market (half each, two years to build), a security pact (joint patrols on the shared highway). Each earns, or pays back, every year.
- **Six storylines:** the toll gates (a state on the route charges levies; call its governor, build a way round, or retaliate and start a trade war), the half-built road (the partner stops paying), a new governor tears the deal up, the boundary quarrel, goods leaking across the border, and success (a joint processing plant).
- **The President:** once a term, two governors at war over levies come to the Villa: mediate, back your party's governor, or ban state levies by executive order.
- **Tests:** tests/interstate.test.mjs; tests/e2e/councils.mjs signs a supply pact with Oyo from Ogun in the browser.
- **Art:** stand-ins for now; the request to Lovable is docs/LOVABLE-INTERSTATE.md.

## Councils at the table, trade, and exports (26 Oct)
From player feedback (Chinaza: programmes should depend on money, LGAs should show their district; Ben: earning money should be easier, with exports and imports) and the owner's trade design. Both offices.
- **Real senatorial districts** (game/systems/districts.js): all 36 states and the FCT, each LGA in its real district, named as INEC names them ("Ogun Central"). LGA lists show the district.
- **Programmes** are limited by money and the ministry's capacity, not by slots: two running per sector, three when the minister or commissioner performs at 75+.
- **Councils at the table** (CouncilTable in game/seat-of-power.jsx): every council sits around an oval table, the council's wax seal at its centre, you presiding at the head. Each member speaks in turn (one line, tied to the game: the worst front, the reserves, the factories), then the decision.
  - President: the Federal Executive Council (first sitting; a yearly retreat that publishes or keeps the scorecards), the National Security Council (first sitting; an emergency session where you choose the front), and the new Economic Advisory Council.
  - Governor: the State Executive Council and the Traditional Rulers Council when first formed, and the new State Economic Council.
  - Seals: fec, nsc, eac, exco, rulers, econ (game/systems/chief.js), with Lovable's pictures. Each council has its own chamber; the economic team, Customs, the farmers, the Chief of Defence Staff and the DSS have their own portraits (the first three with moods).
- **Fixed:** the President's game crashed at the end of the first year ("Something went wrong"): the district-label change made zoneLabel call itself.
- **Trade** (game/systems/trade.js), for the President:
  - The Economic Advisory Council's first sitting sets the stance: Protect, Open or Targeted. Later sittings show the figures; changing course costs approval.
  - Each year: reserves, the street dollar's premium, a food price index, factories, smuggling and exports move with the stance and with security (bandits empty the farms: protection plus empty farms is the trap). Customs duties and exports pay into the treasury.
  - Five storylines open from the figures: the dollar shortage, the smugglers' border, the money-changers, Apapa (where you can build a deep seaport for the East, a dry port in Kano, or the cargo rail line, each opening years later), and selling to the world.
- **Exports** (game/systems/trade.js), for the governor:
  - Every state has its two real export crops (Ondo: cocoa and cashew; Kano: sesame, hides and skins; and so on).
  - The State Economic Council chooses how to sell: raw through aggregators, a container depot and farm-to-port road, or a processing zone (two years to build). Later sittings add the second crop, a zone or the depot.
  - The state earns money at every year's end, more with good farms and security, less under a ban.
  - Abuja's trade stance (drawn once per game) helps or hurts: protection helps raw farmers but makes processing machines dear; open borders the reverse; border states feel it first.
  - Four storylines: the rejected containers (aflatoxin), the middlemen, the exclusive buyer, containers held at the port.
- **Tests:** tests/trade.test.mjs; tests/art-usage.test.mjs (all 35 pictures of the pack are used); tests/e2e/councils.mjs (the governor's councils at the table, the export plan, the year's earnings); the president e2e convenes the Economic Advisory Council, sets the stance and checks a year of trade.

## More decisions, and complaints you can answer (26 Oct)
From player feedback ("how can a president make just six decisions a year"; "we should be able to click on the public complaints and solve them"). Both offices.
- **Big moves** (game/systems/agenda.js):
  - 10 on Easy, 8 on Medium, 6 on Hard.
  - Earned extras: +1 for a capable Chief of Staff (competence 70+); +1 for each commissioner or minister performing at 70+ (up to 3); +1 at approval 60+.
  - Bills and executive orders no longer use big moves. The House or National Assembly takes 3 bills a year; more than 3 orders a year brings "rule by decree" (approval −1 each, a wiki line).
  - The Desk chip reads "Big moves 5/8 · bills & orders free"; tapping it shows the breakdown.
- **Complaints** (game/systems/complaints.js):
  - The street panel lists up to five complaints, each tied to a real cause: unpaid salaries, a failed or open need, an abandoned site, corruption, defecting members, a zone left out of the cabinet, a crisis storyline, a strike. For the President, also the national crisis and the worst security front.
  - Tap one to answer it:
    - visit, or answer on the radio: free, once, a little goodwill;
    - send the minister in charge: free; it works if they are good;
    - fix it: opens the real fix (treasury, projects, cabinet).
  - At the year's end an unanswered complaint costs approval and its zone's mood. Words without a fix cost more: next year the complaint says "you lied".
- **Tests:** tests/agenda.test.mjs, tests/complaints.test.mjs, tests/e2e/complaints.mjs (a governor answers a complaint in the browser). The president e2e checks complaints and big moves on screen. The e2e bot leaves complaints alone.

## Storylines that remember: no more "the queues are back" twice (25 Oct)

- **The engine** (game/systems/storylines.js): a recurring matter is a graph of beats, one a year. Every answer is one of four kinds:
  - a **programme**: money, works now;
  - a **bill**: passes or stalls next year on the House's mood; a stalled bill comes back as a fight (bargain, go public or drop it), and a second failure is thrown out;
  - an **executive order**: instant, and a court may strike it down next year (defend it, turn it into a bill, or withdraw it);
  - an **act**: anything else.
- **How the story moves:**
  - A good answer moves the story on to a new problem; a weak one escalates.
  - Three weak answers (a good one takes one back) boil it over.
  - No beat repeats, and a solved story closes.
  - Each card opens with "Last year you…".
  - Three executive orders bring "rule by decree".
- **The President's crises:**
  - Fuel (20 beats): Atlas Petroleum's terms; the price cap in court; the cartel; NUPENG parks the tankers. It hooks into the NLC and NUPENG strikes.
  - Insurgency (19): a splinter group under Ameer Bulama; the highway; the vigilantes turned warlords; the state police amendment; the bomb in Abuja.
  - Naira (14): float, defend, the printing press, the IMF (which hooks the NLC), food riots, exports.
- **The agenda, for all 10 agendas:** eight years, each with its own problem.
  - Term 1: land, people, the test, the ribbon. Term 2: upkeep, every LGA wants one, capture, will it survive you.
  - Corner-cutting comes back next year as the cheap work giving way.
  - A bill builds nothing that year, but passes into law; an order is fast, but can be struck down.
- **Security fronts:** the National Security Council letter brings the worst front's next development (the Lake Chad islands, then a new faction; Kachalla Dan Sule's forest state; "unknown gunmen"; a former militant guarding the pipes), plus the choice to send the forces to the second front instead.
- **The national cake remembers:** padding leads to the tracking report, then the anti-graft agency's letter; refusing leads to the Senate getting even, then an override threat.
- **Traditional rulers remember promises:** "Promise it for next year" comes back next year, then "has run out of patience". A ruler does not bring the same kind of matter twice running.
- **The governor's state crises are storylines too** (game/systems/statestories.js). All 14 (oil spill, illegal refineries, the bandits' tax, the school abduction, insurgents, farmers and herders, flood, sit-at-home, almajiri, the waterfront, the cult wars, erosion, lead poisoning, the land war) run for several years in one LGA.
  - Each year an open crisis brings its next development, decided by last year's answer. Examples: relief camps lead to cholera in the camps; paying a ransom makes your schools a market; naming the refineries' protectors means the protectors strike back.
  - Bills go to the House of Assembly; orders can be struck down by a State High Court.
  - A second crisis can open while one runs, and a closed one never returns.
- **Different openings in each game:** fuel, insurgency and the naira have three openings each.
  - Fuel: the queues; a tanker inferno; the rehabilitated refinery on fire.
  - Insurgency: an overrun base; two hundred schoolgirls taken; armed drones.
  - Naira: the fall through ₦2,000; oil at $40; a junk rating.
  - Every security front and every governor's state crisis has two.
  - A new game draws one at random; the openings not drawn never turn up later.
- **The agenda changes from game to game:** every year of every agenda has a second possible problem (40 for the first terms, 4 for the second), and a new game draws which one comes each year. Build, Build, Build might open with the land along the route, or with a market in the way.
- **The daily decision: 60 dilemmas** (30 new: cholera, a building collapse, a market fire, an okada ban, SUVs for commissioners, a journalist arrested, pensioners at the gate, a jailbreak and more). Days already played keep their dilemma; none comes back within sixty days.
- **The war's middle varies:**
  - Each game draws a version of the readiness question, the junta's first hostile act, the Axis build-up and the ending (surrender, Voko flees, or his officers arrest him); the UN letter follows the ending.
  - War weariness changes every year it lasts.
  - Defence Headquarters has 18 missions, up from 10.
- **The Bakunda war opens three ways:** a disputed election, a president who vanished, or a third term. The country is drawn each game.
- **Tests:** tests/storylines.test.mjs plays 400 random terms per storyline and fails on any repeated card. The president e2e checks the "Last year you…" line on screen; the playthrough e2e checks the flagship story.

## Fresh trouble every game: the war, the strikes, the wiki (25 Oct)

- **The junta's moves** (game/systems/bakunda.js, `BAKUNDA_GAMBITS`): eight scenarios that can come in any year after the coup, in any order, war or no war, until the peace is law.
  - The eight: missiles on the border; a bomb cell at home; Ostrava's mercenaries; a Nigerian tycoon funding the junta; Tessara, the junta's friend; stolen crude; a cyber attack; a murder plot against an exile in Abuja.
  - Each has two openings: caught planning, or already done.
  - Hard answers hit General Voko and his backers. Results are rolled, so a strike can find an empty site.
  - Soft answers embolden the junta: its next move comes sooner and lands harder.
  - A move takes the place of the year's lesser decision, so the year still holds two decisions and one trip.
- **Sound:**
  - Missile strikes (and Air Force missions) play `audio/sfx/missile.mp3`.
  - When war news reaches the President, the music gives way to `audio/war-theme.mp3` once.
- **Arresting the NLC's leaders is an escalation, never a win.** The outcome is rolled:
  - 55%: every union walks out in solidarity;
  - 25%: a court frees them and calls the arrests unlawful;
  - 20%: the strike breaks and goes underground into sabotage.
  - Next year the world condemns the arrests: drop the charges, or charge them with treason.
  - Nobody applauds: no "we have a deal", and no factories-reopening letter.
- **Strike twists** (labour.js, `TWISTS`, `strikeTwist`, `twistAfter`): most years a running strike takes a new turn, from a pool, never repeated.
  - ASUU (8): #EndASUUStrike blockade; CONUA breaks ranks; the industrial court; the brain drain; religious mediators; the revitalisation audit; reopening with part-time staff; school-leavers with nowhere to go.
  - NLC (5, plus the arrest aftermath): the TUC breaks ranks; the court; the market women; a share of the bill; palliatives.
- **The wiki reads like a Wikipedia biography:**
  - the ordinal and dates in the lead;
  - the governorship told by subject, with dated sentences;
  - approval taken from a named pollster;
  - a Legacy section with a ranking;
  - the infobox in Wikipedia's order, with a Personal details block.

## Easier to start, clearer to follow (from a first-time player's review) (25 Oct)
- **The basics:**
  - How to play opens five picture cards: you are in charge; how a year works; three things to watch; how you win and lose; you don't need to know politics.
  - The old text is "The full guide" behind them, with plain headings.
  - The title screen says: "No politics needed: you learn as you play."
- **Glossary** (`game/systems/glossary.js`):
  - Every abbreviation (FAAC, IGR, NLC, ASUU, INEC, EFCC, LGA, MoU and the rest) and every piece of political slang (security vote, ghost workers, japa, omo onile, the national cake, Ways and Means) is underlined where it appears.
  - A tap shows the full name and one line of meaning.
  - It is drawn with the browser's highlight feature, so the page is never rewritten; buttons are left alone.
- **The journey:**
  - A slim strip on the Desk (Elected, years 1–4, Re-election, years 5–8, Legacy) shows where you are.
  - The end of each year says it is saved and a good place to take a break.
  - The owner asked for no in-year checklist and no time estimate, so there are none.
- **Pace** (setup): Relaxed, Standard or Intense. A first game defaults to Relaxed.
  - Relaxed: fewer decisions each year, half the site crises and japa risk, and no random strikes.
  - Intense: one more decision each year and more crises.
- **Systems arrive gradually:**
  - Year 1 is the budget, the needs and the letters.
  - Tours, the Aso Rock visit, state visits and invitations abroad open in year 2.
  - ASUU can strike from year 3.
  - The adviser introduces each one the year it opens ("New this year…").
  - The test switch `early` opens everything at once for the browser tests.
- **The film** (`tools/film/explainer.html`, about 90 seconds):
  - It opens with "Have you ever wondered if you have what it takes to govern?", told through the game's own art with captions.
  - It is not part of the game or the site (the owner's decision): the source lives in tools/film/ and is recorded to MP4 in 16:9 (YouTube) and 9:16 (WhatsApp status, Reels, Shorts).

## Strikes, the roundtable, and building in Nigeria (25 Oct, latest)
- **Labour** (`game/systems/labour.js`). Union names are real; every person is fictional.
  - **The NLC:**
    - Raising VAT (President) or a market levy or Land Use Charge (governor) brings the NLC's 14-day ultimatum, as a banner on the Desk: reverse it, or meet them.
    - Ignore it past the year's end and the strike starts.
    - Each year with no talks another union joins.
      - President: NUATE grounds the airports (no trips abroad, no investor visits), then NUEE pulls the grid (revenue −15%, jobs, a manufacturers' letter), then NUPENG stops the tankers.
      - Governor: the secretariat, then NUT, then JOHESU.
    - Every year the strike runs it costs approval, revenue and stats.
  - **ASUU:**
    - May strike from year 2, likelier when education is underfunded.
    - The universities shut, youth unrest rises, and #EndASUUStrike comes in the second year.
    - University chains freeze while the strike is on.
    - Its demands are impossible: the revitalisation fund, UTAS instead of IPPIS, earned allowances.
    - The first offer is "an insult", and it signs no MoU in the first year.
  - **The roundtable** (two sessions a year): the bank and their demand side by side, the demand being everything in the bank or what is owed if that is more. The options:
    - pay everything (next year: unpaid police and soldiers, an emergency loan);
    - an MoU, 30% now (miss next year's instalment and they are back out);
    - a concession (odds depend on trust, corruption, the Labour minister's skill and time);
    - refuse;
    - force (sabotage afterwards);
    - cancel a running programme or project to pay them;
    - President only: Ways and Means (inflation and a naira crash two years later).
  - A new Labour ministry exists for both offices; without one, the Chief of Staff negotiates and the odds fall.
- **Building in Nigeria** (`chains.js`):
  - **Halfway crises differ by zone:**
    - NW: bandits kidnap foreign engineers (ransom, a rescue that can fail, or local contractors with a 2-year delay).
    - NE: insurgents (the army, or vigilantes paid from the security vote).
    - NC: herders and farmers (the army, or the palace with compensation).
    - SE: the Monday sit-at-home (no Monday work, an army escort, or a community deal).
    - SS: ex-militants (surveillance contracts or the JTF).
    - SW: omo onile and "deve" (pay, the police, or the Oba).
  - **Every ⭐ programme** also brings:
    - the cabal's "national cake" contract ask (refuse it and a media campaign follows);
    - when the legislature is not with you, a 10% "oversight" demand that stalls the work;
    - for northern farm or South-West works without the palace's blessing, blocked land.
    - A state visit to the royal fathers gives that blessing for the zone.
  - **Japa:** a contractor may take the mobilisation fee and flee to London, Toronto, Houston or Dubai (likelier with direct awards and corruption). Report them to the EFCC and Interpol, re-award, or abandon.
- Art brief: Pack 24 in docs/LOVABLE-PRESIDENCY.md.
- Tests: tests/labour.test.mjs, more in chains.test.mjs; e2e labour.mjs.

## Consequences that follow you, and visits that become work (25 Oct, latest)
- **Consequence chains** (`game/systems/chains.js`). Each chain is tied to the place where its programme, bill or order ran, in either office:
  - **A finished programme:**
    - a year later, the Commissioner or Minister writes about what changed in that place (Plateau's farm loans → a bumper tomato harvest);
    - the year after, an investor offers to build there (Lusitana of Portugal → a tomato processing plant).
    - The programme runs again only in another place that needs it.
  - **Big works at the halfway mark:** armed groups may stop the site (the Coastal Highway). Clear them out, pay them (they come back) or leave it stalled.
  - **The Ease of Doing Business order:**
    - the trade letter about new firms;
    - then the court strikes the order down and an investor threatens to leave;
    - the appeal succeeds only if corruption is under 50%.
  - **The Electoral Act / State Electoral Law:**
    - cleaner elections, with smaller swings;
    - fewer petitions;
    - no rigging options in council elections.
  - **A chain beat crowded out of a busy year** comes back the next year; it is never lost.
- **The President's councils.** The President convenes the Federal Executive Council and the National Security Council (`fedCouncils`); the Traditional Rulers Council is the governor's only.
  - The Councils tab offers an FEC retreat on delivery and an emergency Security Council session (₦20B), each once a year.
  - Older saves are treated as already convened.
- **Education:**
  - federal colleges refurbished;
  - a new federal university (programme);
  - the Federal Polytechnic (Conversion to University) bill;
  - a new state university for governors.
  - A university's chain is the first matriculation, then a research investor.
- **Bills can answer needs, like orders:** the polytechnic bill answers schools, the state police amendment security, and the Electricity Act power.
- **Visits become work:**
  - The President's state visits (a town hall, the troops, the royal fathers): the people ask for something in person, and it lands on the Desk as a need for that state.
  - Governors tour LGAs twice a year: meet the chairman or hold a town hall (it can turn rough when approval is low). The request becomes a need for that LGA.
- Tests: tests/chains.test.mjs and visits.test.mjs; e2e chains.mjs, chains-gov.mjs and tours.mjs.

## Strain: the inherited debt, interest and repayments (18 Oct, latest)
- **A new game owes the last government's debt.** It is about a year's revenue (`SYS.inheritedDebtB`; almost ₦20B for Ogun). The adviser's first line names it.
- **Year 1 choice (`oldDebtPlan`), when the first money arrives:**
  - pay as much as possible now (this year is almost empty, then smaller instalments over 4 years);
  - spread it over 4 years;
  - spread it over 8 years (lighter each year, more interest, and the successor pays the tail).
- **All debt costs 8% interest a year** (`DEBT_RATE`). Each year's repayments come off the top, before work money: the interest, the old debt's instalment and 6% of other debt. The budget's Debt line can pay more than is due.
- **Removed:** the old automatic paydown (8% of debt, plus a slice of own revenue and GDP, repaid for free each year).
- **Revenue-scaled thresholds:** debt warnings and headlines, the Fiscal Responsibility bill and the "Fiscal hawk" honour (now: debt cut to half of what you inherited) scale with revenue. Lenders lend up to 2× / 1.6× / 1.3× a year's revenue (Easy / Medium / Hard).
- **The year's money card** now lists debt repayments, any old debt paid off at once, and what is still owed.

## Where the money comes from (18 Oct, latest)
- **Year 1 opens with an empty treasury.**
  - The bank starts at ₦0. The first year's money card says the last government left contractors' bills unpaid (15% of the year's work money).
  - The adviser's first line recommends purging ghost workers. That is the biometric payroll reform; adopting it now also puts that year's saving straight into the bank.
- **The year's money card is a receipt:**
  - FAAC from Abuja;
  - taxes and fees;
  - each named story;
  - salaries, offices and debt;
  - unpaid bills (Year 1 only);
  - what is in the bank.
- **Named money stories** (`noteMoney`, kept in `stc.moneyNews`):
  - **A commissioner who delivers** (performance above 65, corruption below 50) can bring money in through their sector (`SYS.ministryWindfall`): agric exports, a health-foundation vaccination grant (fictional Meridian Health Foundation), an education partnership grant, road tolls, reopened markets, a revenue drive, or savings returned. At most two a year, scaled to revenue.
  - **A commissioner who misses every target** wastes part of their ministry's money (`SYS.ministryWaste`), on top of the existing fallout (work slows, approval −1, the adviser's fire-or-keep).
  - **Deals:** the Abuja intervention fund (₦1.5B into the bank, once; it used to raise FAAC every year by mistake), the Dutch deal and approved investors (their taxes each year) are recorded too.

## Money, the House and elections (18 Oct, later)
- **One bank (`game/systems/treasury.js`, `s.cash` in ₦B).**
  - When the year's budget is settled, the year's revenue arrives. The budget's running lines (salaries, offices, debt) come off the top; the rest goes into the bank. Unspent money stays.
  - Everything the governor buys goes through `spendB`: programmes (each year's share), projects (contractors paid at year end), bills, new ministries, restructuring, commissioner money, House deals, trips, investor incentives, flagship and event choices.
  - Each payment comes from the bank first. Only the shortfall is borrowed, up to a debt limit of about a year's revenue (1.5× Easy, 1.2× Medium, 1× Hard).
  - Past that limit the state is broke: the action is refused with the reason. A running programme pauses for the year.
  - Obligations (court awards, running costs of facilities, wages owed) are still met (`force`).
  - The status strip shows "In the bank". A card says what came in each year.
- **The House.**
  - A blocked vote now offers ways to clear it: pay the godfather what is owed (₦0.5B, corruption +3%), make peace through party elders (₦0.3B), or go over the members' heads to the voters (works at 55% approval or more).
  - The funding objection fires only when the bank can't pay and debt is near a year's revenue.
  - The budget vote shows one dot per seat.
- **Elections.**
  - **One screen a week:** your best answer to their last attack plus the two strongest moves you can afford. Their attack lands right after your move. No "days" resource and no list of things you can't do.
  - **The win rule is Section 179(2):** the most votes and 25% in two-thirds of the local governments, counted by LGA. A second election is held if the leader misses the spread.
  - **The result page:** the verdict and the button first, then "See the full count".
- **Smaller fixes.**
  - The lender is "a syndicate of three commercial banks" (no real names).
  - EFCC investigations open with the record entry that caused them.
  - The adviser's key words can be tapped for one plain line, and the line can be read aloud.
  - The profile shows the ending titles earned and locked.
- **Tests:**
  - `tests/treasury.test.mjs`;
  - `npm run e2e:projects` adds a "bank pays, nothing borrowed" journey and a "broke: refused, nothing borrowed" journey;
  - `npm run e2e` (both full playthroughs) passes.

## Projects: approval → procurement dead end (fixed, 18 Oct)
- **Cause (reproduced in the browser).**
  - Capital programmes from the Policies step still used the old pipeline (`capProj` → `confirmCapital` → `pendingProc`).
  - That pipeline's contractor screen (the old ProcurementModal) only rendered inside the old realism Projects panel, which Stage D unmounted.
  - The adviser read `pendingProc` and said "Award a contractor…" with an "Open Projects" button. The new Projects tab listed the project as an "older file" with no actions.
  - So the adviser and the Projects tab read different state, and the player reached an empty screen.
- **Fix.**
  - One pipeline: programmes now open the same propose → budget → money → contractor flow as custom projects.
  - `SYS.nextStep(project)` (in `game/systems/projects.js`) is the single source for the adviser's message, its button, the project card's action and where the button goes.
  - Each step is one of: due, with a named button ("Review road procurement"); blocked, with the reason and the real ways out; or nothing due, with when.
- **Approval is only a budget.** Approval sets the budget: no contractor, nothing spent. Money arrives only when a loan offer is accepted. Work starts only at contract award.
- **Blocked funding.** When every lender has said no, the project says Blocked and offers "Fit the scope to the budget" (`SYS.fitScope`) or "Defer indefinitely".
- **Old saves (save v4).** `migrateOldProject` converts old-style projects on load. A project stuck in procurement becomes a normal project whose next step is procurement, or finance if it had no money arranged.
- **The polished slice.**
  - The project dossier has three layers: the situation, the decision tiles, and a "Full briefing".
  - A seven-stage milestone strip comes from `SYS.milestoneOf`.
  - Stamps appear only once a decision is in the project's record: Approved, Funded, Contract signed.
  - The Special Adviser appears at the desk: portrait, one message, a primary button for the exact task, Why?, Later, mute, and a reduce-motion switch (the device setting is also respected).
  - The desk shows a "What changed" strip.
- **Tests.**
  - `npm run e2e:projects` (`tests/e2e/projects.mjs`) covers: approve; follow the adviser; the right step opens; complete it; the project and the adviser both update; reload and resume; two projects; an old stuck save; and the funding blocker.
  - Unit tests cover `nextStep`, `migrateOldProject` and `fitScope`.

## Removed: inauguration / First 100 Days and budget padding (Steve's decision)
- `public/sop-first100.js` deleted (every DAY scene, including "The oath, and then the microphone", the three speech drafts and the "Name the missing ₦40bn" line), plus its script tag.
- Budget padding step deleted: all "Padding your PA flagged" envelope cards (every sector) and their four choices, plus the Speaker's late-night constituency-project demand that lived in the same step. The budget itself (Batch F) stays; after a turn, play now goes straight to the budget.
- Readers removed or rewritten: godfather road rule, ledger padding/tribunal lines, SA signals, Wikipedia "First 100 days" section (now "Cabinet"), DAY-location citations, EFCC cause, and adviser and news wording that mentioned padding.
- Old saves: `scrubRemovedContent()` (inside `migrateSave`) moves a save sitting in the old padding phase to the budget and drops the DAY/padding ledger entries (and anything caused by them), logs, wiki events, the signature-road project and its procurement entries.

## Checks
- Codebase search ("padding", "inauguration", "oath", "First 100 Days", "₦40bn", scene titles): the only remaining hits are the scrubber's own patterns and comments, which never show to the player. Neutral "sworn in" mentions (wiki, tribunal) stay.
- Old-build save in the padding phase, with 3 DAY entries, loads on the new build cleanly on the Desk, with none of those entries left.
- Two in-game years (4 turns) each as Edo and as Lagos: 0 console errors, 0 traces of either group in screens, logs or the ledger, and turn 1 lands on the Desk.

## News anchors
- Permanent faces: Ibrahim Danjuma (navy suit, glasses) and Funmi Okeowo (burgundy suit).

## Art pack (Seat_of_Power_Art_Compressed.zip)
- All 92 images are converted to WebP in `public/art/` (4 MB in total). The anchors keep the faces Steve chose; the pack's copies are the same two people.
- Where the art now appears:
  - **Tab bar:** Desk, Map, People and Wiki use the drawn icons instead of emoji.
  - **Desk dilemmas:** every dilemma has a scene, for example a market fire with a trader, cholera with a doctor, a kidnap with a soldier at a classroom, floods, herder clashes at the emir's palace, a traditional-council bill with an emir or oba/obi depending on region, other bills with the Speaker, and the ASUU strike with a teacher.
  - **Economic shocks:** a pandemic shows a hospital ward, protests a street, a flood the flooded community, an attack the market, and an oil, naira or bank crash Abuja.
  - **Investors:** the construction site, with a Nigerian investor or a foreign engineer.
  - **Trips:** Abuja trips use the federal office; the Netherlands and other invitations use the airport.
  - **Intelligence reports:** the back room.
  - **Courts and bills:** every courtroom has the judge, and Assembly bills show the Speaker.
  - **Re-election:** the convention hall and party chairman (pleased or angry with party stability).
  - **Election day:** the polling unit.
  - **Flagship:** each programme has a scene.
- Deputies follow region: northern kaftan or hijab, isiagu in the SE/SS, a suit in the SW.
- Cabinet cards show a commissioner portrait for each minister.
- Kano (landscape) and Edo and Lagos (phone) runs: 0 console errors, no missing images.
- Not used: the governor, deputy, godfather and adviser mood variants. They show different people from the neutral portraits, so the face would change mid-game. Also not used: `opposition-candidate-alt` and `doctor-male`.
- Still open: the national coat of arms and real-organisation text in some images (see `public/art/README.md`).

## Tribunal fixes
- Each setup screen and each court stage now opens at the top. The election tribunal used to open at the scroll position of the long results page, which put it past its own content on a phone.
- The re-election tribunal stored the losing margin as a raw vote count, so it showed "796872 points" and always applied the worst odds. It now uses the percentage margin.

## Calmer Desk (proposal A + budget B1, chosen by Steve)
- **Status strip:** approval, treasury, party support and corruption, each with a coloured dot. It replaces the phone header and the big laptop header; tap it for the State sheet.
- **State sheet:** turn progress, treasury, debt and debt service, party support, GDP, corruption, the flagship's quarterly bonus, indicators, programmes in progress, and the adviser's full agenda (including "Fire adviser"). The flagship ribbon, the left-hand indicator and programme column, and the old dropdown all moved here.
- **Half-year checklist:** Budget, House vote, Policies, Review, Events, with the current step highlighted. "Ministries: to do" shows until a ministry is convened.
- **Adviser:** one line on the Desk when something is urgent, with its action button. The red Executive Command card and the adviser pop-ups are gone.
- **Budget:**
  - Stance cards for the Budget Office draft (or your current split), Balanced, Populist, Reformer and Godfather's budget. Each shows a People/Growth/Running costs bar and its number of warnings.
  - "Fine-tune the eight sectors" shows one-line − / + rows in place of the sliders.
  - "What's in the pot?" holds the IGR/FAAC, debt and Section 121 explanations.
- **Policies:** three tabs (Programmes, Bills, Executive orders), one type scale, and a single "Done: end the half-year" button. Programmes shows five at a time, flagship-serving ones first, with "Show all".
- **Tested:** a full two-term tenure each as Edo on a phone and Lagos on a laptop, with no console errors.

## Round of fixes (Steve's list)
- **Continue after the game ends:** a finished game now clears its save, and the title screen ignores any old save that holds a finished game.
- **Every art-pack image is now in use:**

  | Images | Where they appear |
  |---|---|
  | newspaper, ringing-phone, phone-message-frame | Media events, by medium: newspaper and blog stories show the paper, radio shows the ringing phone, social media shows a phone chat with the story in it |
  | special-adviser moods | The press secretary beside each media event, pleased, worried or angry depending on how the story lands |
  | news-front-page-blank | Each half-year's headline, set on the state paper's front page |
  | court-summons | National Industrial Court rulings and constitutional challenges |
  | memo-folder | Intelligence reports |
  | ballot-paper | Election results |
  | bank-transfer-slip | Naira and banking crises |
  | contract-envelope | Capital-project intake |
  | bill-document | The Bills tab |
  | wiki-share-card-blank | The end-of-tenure share card |
  | app-icon | Browser icon |
  | governor moods | The wedding host (pleased); the end screen for the isiagu governor (pleased, worried or angry) |
  | deputy moods | A south-western deputy, by loyalty (the north-central deputy now wears the suit and cap) |
  | godfather-worried | The party chairman when party stability is in the 40s |
  | doctor-male | The health flagship |
  | opposition-candidate-alt | The opposition smear |
- **Jobs and investment money:**
  - Investor taxes used to be added once and then overwritten by the next half-year's tax calculation, and investor jobs were added in the wrong unit and never read.
  - They are now kept as "jobs you brought in" and "their taxes each half-year".
  - The taxes go into IGR every half-year (60% under a tax holiday). The jobs lift approval by up to 2 points every half-year. Finished projects' jobs count too. Half of what a trip in person wins keeps paying.
  - Both show on the Economy screen ("Investment you brought in") and on the State sheet.
- **NIC appeal:** a new choice to appeal to the Court of Appeal.
  - Section 243 applies: leave is needed unless fundamental rights are at stake, and the court's decision is final.
  - Leave is refused in about 3 cases in 10, the appeal is dismissed in about 4 in 10, and it is won in about 3 in 10.
  - Win: the workers stay sacked, the unions are angry, and you pay ₦0.5B in fees.
  - Lose: you pay arrears, interest and costs.
- **Sound:**
  - Short Web Audio sounds: taps, good and bad results, the news sting, the gavel, end of half-year, and election win and loss.
  - Switch: "Sound" in the ☰ menu on phones and beside Save on laptops. It is remembered on the device.
- **Trips:**
  - Five new invitations: General Electric (Boston), the World Bank, the AfDB, the diaspora convention in Houston, and KOICA (Seoul).
  - Up to six invitations per game, from the second half-year.
  - You can go in person, or send your deputy (ceremonial, +2 party), the commissioner whose ministry fits (wins 40% of the in-person deal) or your Special Adviser (quiet follow-up).
- **Text size:** hero-sized text on laptops now stops at 64 (it used to grow past 100 for icons and titles like "VOTED OUT"), and module headings are smaller.
- **Smoothness:** overlays fade and slide in on laptops (the animation classes existed but were never defined), each Desk step slides up, and buttons and cards give a small press. Animations are off when the device asks for reduced motion.

## Firing, difficulty and the campaign screen
- **Firing was blocked by browser dialogs.**
  - Firing a commissioner, dismantling a ministry, terminating a contract, dissolving the Traditional Council, deposing a ruler and firing the adviser all asked "are you sure?" through the browser.
  - The claude.ai viewer switches those off and answers "no", so nothing happened.
  - They now use an in-game confirmation card (`SOP_confirm`), and alerts show as notices.
- **Fire adviser** is now on the adviser's card in People → Cast, as well as in the State sheet. The deputy's card explains that a deputy can only be removed by the House (Section 188).
- **Difficulty** now has a line under the picker. In the code:
  - **Easy:** approval drains 1 point per half-year; corruption and insecurity cost 30% less; opposition attacks are rare (18%); no godfather demands; only the Abuja trip; House bills only twice; bankruptcy below ₦1.5B; impeachment below 25% approval with party under 35%.
  - **Medium:** drain 2; opposition attacks 35%; bankruptcy below ₦2.2B; impeachment below 30%/40%.
  - **Hard:**
    - drain 3.2; corruption and insecurity cost 60% more; opposition attacks 55%; approval capped at 88%;
    - your campaign moves are weaker and the opponent's stronger, with bigger election-day swings;
    - the godfather and federal government can strike on their own;
    - bankruptcy below ₦3B; impeachment below 38%/48%.
- **Campaign screen (first election and re-election)**, rebuilt around a scoreboard:
  - the week strip;
  - you against the opponent with the statewide poll;
  - three zone tiles showing who leads and the last move's effect;
  - money, days, godfather debt and slogan as chips;
  - one line for the last move;
  - move cards with a one-line description and chips for cost, days, target zone, a strength meter, "Slogan +2" and "Risky".

## Setup gate and needs (Steve, 5 Oct)
- **Gate:** at the start of every half-year, the Desk shows "Set up your government" instead of the budget until both the Executive Council (ministries) and the Traditional Rulers Council are convened.
  - Each has a one-tap button. The ministries button calls the same default-cabinet code as the Ministries tab, now exposed as `SOP_REALISM.initMinistries`. The council button uses `SOP_REALISM.conveneCouncil`.
  - Each also has a link to set it up by hand.
- **Needs (`NEED_TYPES`):** real problems in a named LGA and senatorial zone, weighted towards the state's weakest indicators.
  - The eight types: collapsed road, deaths at the general hospital, schools without roofs, cholera and dry boreholes, highway kidnappings, lost harvests, no power, displaced families.
  - Two needs arrive once the government is set up, and new ones keep two or three open at a time.
- **Answering a need:** starting a matching programme or capital project marks it "Work under way" (the Policies tab tags and sorts these first with "Answers: …"). The security orders (State Army, closing the borders) count as answers until the courts strike them down, after which the need is open again.
- **Each new half-year, every active need is judged:**
  - **Finished** (the programme has run its course or the project is delivered): approval +(severity+2), the zone +5, and a Wikipedia line.
  - **Underfunded or halted:** if the sector is below its healthy budget, or the project is suspended or abandoned, the contractors go unpaid. Work stops, approval −2 and the zone −3. Two half-years like that and the site is abandoned: approval −(3×severity+1), the zone −8, and a ledger entry.
  - **Ignored past its deadline** (this half-year and the next): people die in the news, approval −(2×severity+1), the zone −6, and a ledger entry. The need returns as "Worse:" at a higher severity.
- **Zone mood** (`s.zoneMood`, capped at ±25) is added to each zone's support when the re-election campaign starts.
- **On screen:**
  - "What the state needs" cards on the Desk: tap a card for the cause, what answers it, its budget and what doing nothing will cost.
  - The adviser raises stalled work and needs at their deadline.
  - The budget warns when a split would leave active work unpaid.

## Personnel: reasons and consequences for firing
- **Adviser portraits:** each of the 16 advisers in `SA_ROSTER` now has their own portrait (`pic`). Every adviser image follows whoever holds the post: the speech bubble, the Desk line, the Cast card, the State sheet and the picker. Previously all of them showed the original female adviser.
- **Hidden traits:** every commissioner has a hidden competence and honesty, fixed by their name (`traits`). Each half-year their performance and corruption drift towards those traits, loyalty wanders, and up to two things happen across the cabinet:
  - **Contract fraud** (corruption above 55): approval −2, corruption +2%, and the adviser asks whether to fire or keep.
  - **Missed targets** (performance below 40): approval −1, and active work on a need in that ministry's sector stalls.
  - **Disloyalty** (loyalty below 35): a leaked memo, party −3.
  - **Delivered** (performance above 72): approval +1.
- **Keeping someone:** keeping a commissioner with fraud or disloyalty on record costs again every half-year ("Governor shields corrupt commissioner": approval −3, corruption +2%; or party −3).
- **Firing:** both Fire buttons (Cabinet and Ministries) go through `fireMinister`. The confirmation says why and what happens:
  - **Fraud on record:** approval +3, corruption −3%.
  - **Disloyalty on record:** party +2, but the commissioner's home zone −2.
  - **Weak record:** approval +1.
  - **Clean record:** approval −2, party −5, the home zone −3, and the ministry restarts at a lower performance.
  - **Godfather-imposed commissioners:** these keep the existing godfather retaliation.
- **The adviser** has a record too: an occasional leaked memo (approval −1) or a good call. Firing with a leak on record gives approval +1; firing a clean adviser gives approval −2 and a tell-all column.
- **New commissioners** get a half-year to settle in: a weak record does not count against them until then.
- **Records** show on the Cabinet cards, the Ministries tab and the adviser's Cast card.

## Campaigns: the opponent fights back
- **Their move lands first (`oppStrike`):** each week, straight after your move, the opponent's attack hits the polls in the zone it targets, before you answer. The four attacks in each election (credentials, rally, smear, endorsement; failure report, viral rally, corruption story, endorsement) each have their own target and strength.
- **Scaling:** ×0.7 on easy, ×1.1 on medium, ×1.5 on hard. They hit harder when you lead (+1 above 50%, +3 above 54%).
- **On screen:** a red banner ("…'s rally cost you 5 points in Central. Answer it or it sticks.") and "▼ −5 Their rally" on the zone card. "How the zones moved" lists their moves alongside yours.
- **Your answer** wins back some or all of the ground; ignoring it leaves the damage and adds more.
- **Election day:** the hidden drag on the first election shrank (medium: support −1 and opponent +1, down from −2 and +3) so the final poll is a fair guide. The fight is now in the campaign itself.
- **Test:** a first-option autopilot in Kano on medium won by 0.5%, down from a comfortable win.

## Neglect costs every half-year
- **Waiting needs:** every open, unanswered need costs approval −1 and its zone −2 each half-year ("Still waiting: …"), as well as the bigger cost at the deadline.
- **Wikipedia:** ignored needs and abandoned sites now go under Controversies.
- **Idle half-years:** a half-year with no new programme or project costs approval −3 and −2 in every zone, and adds a Controversies line ("government on autopilot"). The last half-year with new work is tracked by `lastActTurn`.

## Statecraft: the pressures of office
Eight systems, built in `game/seat-of-power.jsx`. The data sits after `OFFENCE` (`STATE_CRISES`, `PROMISE_TEXT`, `streetVoices`, `reportTitle`); the engine sits after the needs review (`stc` state, `statecraftTurn`, `successionOutcome`). It runs once a half-year when the events are built, and its decisions arrive as `sc` cards rendered by `DecisionCard`. `stc` is saved with the game.
- **Salaries and FAAC:** each half-year's allocation lands at 70–108% of budget depending on difficulty. When it is short, choose:
  - borrow the shortfall;
  - pay salaries but hold contractors, which stalls every started need;
  - owe workers 2–3 months.

  An underfunded salary line (below 12%) adds a month on its own. Arrears cost every half-year:
  - 1–2 months: approval −1.
  - 3–4 months: NLC ultimatum, approval −3, Wikipedia.
  - 5 months or more: general strike, approval −5, health and education −2%, health and education work stalls, Wikipedia.

  You can clear the arrears at any time with borrowed money.
- **Promises:** three per term, one per senatorial zone, each tied to a sector. A promise is kept when a need in that sector and zone is met, or when the sector stat rises 6 points: approval +2, zone +3, Wikipedia. Promises are judged at the re-election and at the end. Each broken one costs approval −2, zone −4 and a Controversies entry. At the re-election the opponent's "4 Years of Failure" attack hits 2 points harder per broken promise.
- **Cabinet balance:** a commissioner's home zone comes from their name (`zoneOfName`). A gap of 3 or more costs the short zone 2 points every half-year, and a Wikipedia line the first time. Fired commissioners are replaced from the least-represented zone. The Cabinet tab shows the balance and each commissioner's zone.
- **House of Assembly:** 24, 30 or 40 seats by population. Loyalty drifts with party, approval, arrears and corruption. Losing the majority brings a card: constituency projects, sharing appointments, or appealing to the people. Two-thirds against you (with approval below 60) starts the existing impeachment; surviving it wins members back.
- **State crises:** 14 templates keyed to each state's own issues (oil spills, illegal refineries, bandit "taxes", school abductions, insurgent attacks, farmer–herder violence, floods, sit-at-home, almajiri, waterfront demolitions, cult clashes, gully erosion, lead mining, land wars). After the first half-year, one arrives 70% of the time (45% on easy), none repeating. Several options are gambles.
- **The street:** a Desk panel with a trending hashtag, up to three voices (some in Pidgin) built from arrears, failed and met needs, corruption, House defections and cabinet imbalance, plus chips for salaries, the House, the cabinet and promises.
- **Succession:** in the last year, anoint your deputy, your best commissioner, your political son, or let the party decide. Each has a loyalty and an electability. At the end the successor wins or loses (approval and party), and a winner may betray you (more likely when corruption is high). EFCC exposure moves by −12 points with a loyal successor and +12 after a betrayal (+8 after an opposition win). The Wikipedia "Succeeded by" field follows.
- **Report card:** the end screen shows a title ("The Builder", "Mr Autopilot", "Promise Keeper", "The Governor Who Owed Salaries"…), needs answered and ignored, promises, salary arrears, debt, corruption and the House. The title is added to the share text.

## No overlapping scenarios, less text
- **One story per topic:** crises, needs, background events, dilemmas, bills and shocks carry topics (`CRISIS_TOPIC`, `NEED_TOPIC`, `passiveTopics`). No topic repeats within two half-years.
  - A state crisis waits if an active need, a recent background event or a passed bill already tells its story.
  - Background bandit, pipeline, flood and cult events wait the same way.
  - The cholera background event and dilemma stay away while a water or clinic need is open.
- **Removed duplicates:**
  - Dilemmas replaced by the new systems: Salary Strike, Herder–Farmer, Floods, Schoolchildren Kidnapped and Oil Spill (which could hit Kano).
  - The random NLC strike and the old −8 salary penalty; arrears now drive strikes.
  - The federal "FAAC cut" event. The FAAC card follows the oil-price swing, so it never contradicts an "oil rally" headline.
  - The national flood and terror shocks in states with their own flood or insurgency crises.
  - The almajiri, grazing and anti-cult bills once the matching crisis has happened, and the reverse.
- **House summons retired:** the politics engine's "THE HOUSE ASKS QUESTIONS" card no longer appears. The House is handled by defections and impeachment.
- **Civic review:** no longer pops up over the end-of-half-year screen. It opens from a "Full half-year review" button there.
- **Less text:** a `More` component shows the first sentence of long texts with a "More ▾" toggle. It is used on decision cards, outcome narratives and the court, shock, federal, media, investor and House-bill descriptions.
- **Cabinet zones:** the first cabinet is balanced across the three zones. When you fire someone you choose the replacement: a loyalist from your home zone (loyalty 80, may upset the balance) or someone from the short-changed zone, which restores it. `SOP_confirm` takes an optional third argument for the "no" label.

## Fewer moments, one promise list, LG politics, a living godfather, a guided start, the successor's race
- **Event cap (`capQueue`):** at most 4 decisions a half-year (3 on easy, 5 on hard, 2 in the first half-year), ranked by urgency.
  - Courts, NIC rulings, succession and the House always go through. Then FAAC, the flagship, LG and godfather stories, state crises, shocks, the godfather, dilemmas, federal events, trips, bills, investors, media, module cards and invitations.
  - Whatever doesn't fit is logged as handled by your chief of staff. A dropped state crisis or one-off story goes back into the pool.
  - Statecraft cards are queued as `sc#<key>`.
- **One promise list:** the Desk's "Your promises" shows the flagship (yearly targets met), the slogan promise (last yearly check) and this term's three zone promises, each marked Kept, Behind, Broken or Open.
- **Council elections (half-year 2):**
  - Free and fair: approval +3, and the opposition takes councils in zones that lean against you (party −2 and zone −3 each).
  - Rigged sweep: approval −3, corruption +3%, party +4, Wikipedia Controversies.
  - Caretaker committees: approval −2, party +3, Controversies.
- **LG autonomy (from half-year 3):** Abuja enforces the 2024 Supreme Court judgment.
  - Comply: FAAC −8%, approval +2, corruption −2%. Caretaker committees must give way to elections.
  - Make the chairmen remit the money: corruption +4%. Opposition-run councils go to the press, and it is logged in the ledger.
  - Go to court: a 1 in 4 chance, legal costs.
- **A living godfather (`stc.gf`):**
  - **Rise:** nominated as a federal minister when your relationship is 60 or more. Lobby, stay out, or brief against him, with a 40% chance he finds out and becomes an enemy.
  - **Fall-out:** when the relationship drops to 30 or below. Settle for ₦1B, expose his contracts (approval +3, 3 House members lost), or poach his ward leaders.
  - **Defection:** once he is an enemy. He joins the opposition with 3 members, and his demands stop. At the re-election the opposition's endorsement attack hits harder, with him on their platform.
  - **Death:** 15% a half-year from half-year 5. Inherit his network, back his son as the new godfather, or let it scatter.
- **Guided first half-year:** an adviser checklist on the Desk ticks itself off: set up the government, pass the budget, answer one need, end the half-year. It has a "Skip guide" button. In the first half-year there is no FAAC shortfall and at most 2 decisions.
- **Successor's race (`succession_race`):** after the last half-year, a three-round race against an opposition candidate.
  - The starting poll comes from the successor's electability, your approval and party, broken promises, arrears and a defected godfather.
  - Each round opens with an attack on your record. You then campaign side by side (helps only if you are popular), bankroll the campaign (debt and corruption), deliver the party machine, commission projects (helps only with finished work to show), or stay out (they will owe you less).
  - The result feeds the succession outcome: betrayal odds and EFCC exposure.

## Fixes: firing and tribunal loans
- **Firing did nothing.** In `fireMinister`, a local `const homeZone` (the sacked commissioner's zone) shadowed the governor's `homeZone`, which is used earlier in the function to choose the replacement. That threw a "before initialization" error after the first confirmation. The local is now `firedZone` (the commissioner's own zone). Tested from both the Cabinet and Ministries tabs.
- **Godfather loans for tribunals:**
  - **First-election tribunal:** the loan called `makeGfEducationMandate` and `addGfMandate`, which only exist inside the campaign screen, so clicking it threw. Both are now defined in the tribunal step. The loan shows whenever the war chest is below ₦3.5B, the cost of the top legal team (it was below ₦1.2B), up to ₦6B of debt. A second loan asks for contracts instead of another commissioner.
  - **Re-election tribunal:** the loan read `gfDebt` and `setGfDebt`, which don't exist in the game screen, so it crashed when funds fell below ₦2B. It now uses `campGfDebt`, shows below ₦3.5B, and is refused if the godfather is dead or has joined the opposition. Legal teams you can't afford are blocked with a message instead of being bought on credit.
- **Check:** ESLint `no-undef` over the game and modules finds nothing undefined apart from the globals `TS`, `ReactDOM` and `File`.

## Raising money without borrowing
A collapsible Desk panel, "💰 Raise money without borrowing" (`REVENUE_MEASURES`, `adoptRevenue`), offers nine reforms. You can adopt up to two a half-year, and each one only once. Payoffs follow a schedule (`stc.revSched`, applied in `statecraftTurn`) through three new state fields:
- `s.revIGR`: new revenue or savings each half-year.
- `s.taxEff`: a multiplier on taxes collected from the economy.
- `s.debt`: one-off repayments.

The IGR formula is now `max(1.5, computed × taxEff) + invIGR + revIGR`.

| Reform | Gain | Price |
|---|---|---|
| Autonomous digital revenue service | Taxes collected +10% a half-year for 3 half-years | IGR −0.4 now, party −2 |
| Biometric payroll audit | Saves 3–8% of the wage bill, more where corruption is high | Approval −1, corruption −2%; 30% risk of wrongful removals |
| Treasury Single Account | One-off of 10% of FAAC plus a corruption bonus against debt | Party −2, corruption −3% |
| Digital land registry and C of O drive | +1.5 a half-year within two half-years | −0.5 now; approval +1 |
| One market levy, no touts | +0.6 | Approval +2, party −3; 25% risk of a clash |
| Land Use Charge | +0.5, or +1.2 with the land registry | Approval −2 |
| Federal road refunds and fiscal-transparency grants | ₦2B against debt next half-year | Needs corruption under 45%; approval +1 |
| Cut the security vote and political aides | +0.7 | Party −4, approval +2 |
| Concession dead state assets | ₦1.2B against debt, then +0.3 | Approval −1; 30% risk of an insider deal |

The FAAC card points to the panel when reforms remain.

## Debt renegotiation and petitions against you
- **Debt** (in the Desk's "💰 Money: raise revenue, manage debt" panel): shows the debt, repayments a half-year and their share of income. Three actions, each once per term:
  - **Ask Abuja to write off 80%** (needs debt of ₦6B or more): odds of 15% + (FG relation − 50)/150 + 10% if corruption is under 40% + 15% with 3 or more revenue reforms, capped between 5% and 70%. Success: debt × 0.2, approval +3, FG relation −10 (a debt of loyalty) and a Wikipedia line. Refusal: approval −1, FG relation −5.
  - **Push repayments to the next administration:** 60% of the debt leaves the books (`stc.defDebt`). In the first term it returns at half-year 5 if you are re-elected. In the second term your successor inherits it: a Controversies entry, and the report card counts it as debt left behind.
  - **Promissory notes at a discount:** debt −12%, every started site stalls, party −2.
- **Petitions:** a win under 5% (always under 2%, 70% chance otherwise) is challenged.
  - First election: filed in half-year 1, from `setup.election.marginPct`. Re-election: filed in half-year 5, from `stc.reMargin`, stored when you take the second-term oath.
  - The Tribunal, Court of Appeal and Supreme Court are heard in successive half-years as `sc#petition` cards that always pass the event cap.
  - Risk = 12% + margin (+15% under 2%, +8% under 3.5%) + (corruption − 35%) × 0.9 + 10% above 55% corruption + 3% with godfather campaign debt.
  - Your defence: Senior Advocates (−12%, debt +₦0.8B), the facts (−5% if the margin is 3% or more), or settling the panel (−20%, corruption +8%, 30% chance it leaks).
  - Losing a lower court costs approval −3 and you appeal. Winning at the Tribunal with a 4% margin or more makes the petitioner quit half the time.
  - Losing at the Supreme Court ends the game as `gEnd: "nullified"` ("ELECTION NULLIFIED"). The petitioner is sworn in, EFCC exposure rises, and the Wikipedia article, share text and report-card title ("Removed by the Supreme Court") reflect it.

## Expansion art (33 images)
The files are in `public/art/{characters,backgrounds,objects}`, and every one is used:
- **Advisers:**
  - Terkuma: `adviser-north-male` (was a governor's portrait).
  - Fatima: `adviser-north-female`.
  - Uche: `adviser-southeast-male`.
  - Bola: `adviser-southwest-female`; Prof. Bola Adekunle is now a woman.
- **Opponents:** `oppArt()` gives a woman candidate `opposition-candidate-female` on the campaign board, in their moves, in the successor's race and in the cast (`castArt`).
- **Courts:** both tribunal screens show the courtroom, or the Supreme Court at stage 3. They show `petition-file` until a ground is pleaded, then the `senior-advocate`. Petition cards use the petition file at the Tribunal, the Senior Advocate at Appeal, and `supreme-court-abuja` with the Senior Advocate at the final stage.
- **Statecraft cards:**
  - FAAC day: `state-secretariat` with the `civil-servant`, or `salary-slip` when salaries are owed.
  - Council elections: `polling-unit` with the `electoral-commissioner`.
  - LG autonomy: `supreme-court-abuja` with the `lg-chairman`.
  - Godfather's death: `burial-ceremony` with the `godfather-son`.
- **Crises:**
  - Oil spill: `oil-creek-spill`.
  - Illegal refinery: `illegal-refinery-night`.
  - Bandit "tax": the `vigilante-guard`.
  - Insurgent attack: `idp-camp`.
  - Farmer–herder: `northern-farmland`.
  - Sit-at-home: `shuttered-market`.
  - Demolition: `waterfront-settlement`.
  - Gully erosion: `gully-erosion` with the `contractor`.
  - Lead mining: `artisanal-gold-pits`.
- **The street:** each voice has a face (`voiceArt`): `okada-rider`, `mechanic`, `civil-servant`, nurse, trader, student, elder, reporter.
- **Money panel:** the `revenue-officer` heads it. Three reforms show `pos-terminal`, `fingerprint-scanner` and `certificate-of-occupancy`, and the promissory-notes row shows `promissory-note`. The successor's race result shows the `ballot-box`.

## Politician profile (title screen)
- The original title screen is kept. A small chip at the top left ("Your politician", or "Hon. <Last>" with a portrait) opens:
  - **With no profile:** the profile form (`ProfileForm`), with portrait, first and last name, state of origin and party leaning. It is saved on the device as `sop_profile` (`loadProfile` / `saveProfile`).
  - **With a profile:** a sheet with the politician, an Edit button and the **Hall of Governors**.
- **New game** passes the profile to `SetupScreen`, which pre-fills the name and portrait, the state (if an origin is set) and the party (if the leaning is a main party). Everything can still be changed.
- **Hall of Governors:** when a game ends (`gEnd`), the career is added to the profile's `games` (last 30): name, portrait, state, party, report-card title, grade and ending.
- Accounts (cloud saves, a public Hall) need a server and are not built. The sheet says they are on the way.

## The compound (landscape hub map)
- **Desk → Compound** is the default view (`CompoundHub` in `game/seat-of-power.jsx`).
  - **The map** is Lovable's painted image, `public/art/compound/compound-full.webp` (1500×850), with every building in place. All points in the code are in its pixels. At night (while the half-year is being reviewed) it is dimmed and tinted in CSS.
  - **Buildings:** `HUB_BUILDINGS` holds each building's box. A transparent click area covers it, lights up on hover, and glows when the building needs you. Tapping opens the building at once; the motorcade was removed at the player's request.
  - **Overlays** sit at fixed map points: a protest by the State Secretariat, the press at the High Court or the Assembly, and a cheering crowd at the Party Secretariat.
  - **Phones:** a two-column list sits under the map.

## Results you can see
- **Result cards.** `SOP_outcome` in `public/seat-of-power.html` shows a dark card with an icon, a title, one line, and chips for what changed; cards queue. In `GovScreen`:
  - `decide(fn)` notes Approval, Treasury, Party, Corruption, Debt and the war chest, runs the decision, then shows the card with the real changes.
  - `announce(o, before)` does the same for async flows.
  - Wired into: statecraft cards (a card's `run()` may return its own result, as the election-petition rulings do), flagship choices, tribunal stages 1–3, judicial reviews, revenue reforms, debt relief / deferral / notes, firing, programmes, bills, executive orders, ministries, commissioner meetings, financing and project delivery.
- The floating change readout was removed at the player's request; result cards carry the changes, including security, health, education, infrastructure, agriculture and own revenue, and fall back to "effects over the coming half-years" when nothing moves at once.

## Paying for projects
- After a capital project's intake, or a new project in Map → Projects, a **Financing** sheet (`finOptions` / `pickFinance`) offers seven sources. Each shows its odds and its reasons (✗ blockers first):
  - **Treasury cash:** needs surplus; takes revenue for two half-years.
  - **Bank syndicate:** odds fall with debt service over revenue; +30% interest.
  - **State bond:** needs IGR ₦3B+, a rating and a friendly House; +15%.
  - **AfDB / World Bank:** needs the federal guarantee, low corruption and an EIA; +5%.
  - **Federal fund:** TETFund, BHCPF, Ecological Fund or REA; covers half.
  - **PPP:** no debt, approval −2.
  - **Contractor pre-financing:** always available; +35% and corruption +3%.
- A decline names its reasons and that source is closed for the project. Approval sets `project.fin.share`, which `applyProcurement` (`sop-realism.js`) uses to put the contract on debt.

## Projects you create
- **Map → Projects → New project:** choose the need it answers (or none), name, type, cost, ministry and EIA, then find the money and pick a contractor.
- A project answers its chosen need, or any open need of the same kind (`PROJ_NEED`).
- On delivery (`projDelivered`) it raises its sector (`PROJ_STAT`), scaled by size and by how much money reached the site.
- Fix: the contractor screen was called as a plain function inside the Projects panel (React hook-order crash #310); it is now a component.

## Ministries and commissioners
- **People → Cabinet → New ministry:** `MINISTRY_CATALOGUE` has 11 ministries:
  - Sports & Youth (unlocks stadiums), Commerce, Tourism, Environment, Water, Housing, Transport, Digital, Power, Humanitarian, Lands.
  - Each has a sector key and a setup cost. A hostile House may refuse the money.
- **Choosing the commissioner:** three candidates (a technocrat, a party loyalist, a former permanent secretary). Each shows their reputation for ability, integrity and loyalty: the hidden truth plus noise.
- **Meetings:** once a half-year each commissioner can be met:
  - demand results (performance up, loyalty down);
  - audit their books (catches graft and gives grounds to fire);
  - back them with ₦0.5B.
- **Sector effects:** every half-year each ministry moves its sector by its commissioner's performance, discounted by corruption.

## Wiki
- The article now includes every `wikiEvents` entry the game writes. Before, they were collected but never shown.
  - Entries are told year by year under themed headings: projects, economy, cabinet, security, and courts and elections.
  - Controversies also come from the record.
- A **Record in numbers** section covers projects, needs, debt, revenue, ministries, laws, approval and corruption.

## Programmes, bills and orders
- **Executive orders:** 12 lawful orders (`ORDERS`), once per term each. Some carry a backlash risk; some answer a need (a curfew answers security). The unconstitutional orders remain under "Beyond your powers".
- **Bills:** 7 new ones, including anti-open grazing, VAPP, procurement, FOI, child rights, contributory pension and tenancy.
- **Programmes:** 4 new ones (cash transfers, medical outreach, 5,000 teachers, youth skills). Every programme card shows its effects and jobs.
- **Effect labels:** chips use plain names (`fxChip`).

## Less reading, less scrolling
- On the Govern page:
  - "Your promises" collapses to a one-line tally;
  - the street shows one voice;
  - needs show the most urgent one with "All N ▼".
- Shorter project intake, and filler lines removed from dilemmas and judicial reviews.

## Hard-mode elections
- Before this change Hard was effectively unwinnable. A simplified simulation of the scoring (`scratchpad/elsim.mjs` in the dev session) won about 0.3% of elections even with strong play.
- New Hard settings, in both campaigns:
  - your moves lose 2 points instead of 3;
  - the opponent gains +1 a round instead of +3 (the same as Medium);
  - their strikes hit at ×1.3 instead of ×1.5;
  - negative campaigning backfires 65% of the time instead of 75%;
  - the election-day handicap is smaller.
- Hard stays clearly harder than Medium, but strong campaigns win.

## Half-year report and honours
- When a new half-year's budget opens, a result card shows how the last half-year went:
  - the headline numbers, plus any sector that moved 3% or more;
  - up to three things that happened;
  - any honour earned.
- `HONOURS` lists 12 milestones: first ribbon, master builder, the listener, clean hands, people's governor, fiscal hawk, revenue reformer, lawmaker, survivor, vindicated, second term and unifier.
- Honours are kept in `stc.honours`, written to the wiki (infobox and record), and saved with the career in the Hall of Governors.

## Road to Aso Rock (presidential run, release 1)
- `AsoRock` in `game/seat-of-power.jsx` replaces the old one-screen `PresRace`.
- **Two ways in:**
  - a governor's "Run for President" carries their record in (approval, corruption, party, honours, war chest);
  - the presidency is earned: there is no fresh start from the title screen. The title shows **Continue: Road to Aso Rock** only while a run is saved.
- **Stages:**
  1. The party primary: three moves for delegates across six zones against two named rivals, then the convention, with a second ballot if needed. If you lose, you can take a smaller party's ticket or accept the result.
  2. A running mate: balanced, loyal, or a technocrat; or the rival you promised the slot to.
  3. Six campaign weeks. Each week you make a move (rallies, zonal pledges, the debate, endorsements across the divide, polling agents, "logistics" cash), and the opponent strikes back. Some strikes can be answered.
  4. Election night under the constitutional rule: the most votes **and** 25% in 24 of the 36 states, or a runoff. A narrow loss can be petitioned.
- **Afterwards:** the result goes to the Hall of Governors (title and "President" honour) and the leaderboard.
- **Saving:** the run saves at every step (`sop_pres`), and the title screen offers to continue it.
- **Balance:** modelled with `scratchpad/pressim.mjs` in the dev session. An equal-strength party wins about 46% of runs, a weaker one about 16%, a stronger one about 77%, before record and choices.
- **Vatar edition:** the run is the one-off product `presidential_run`. Elsewhere it is free.

## Onboarding
- **Quick start** (setup step 1): fills in a recommended first campaign and jumps to the ticket. It picks a Medium state (the calmest in the region), a promise that fits the state, the party strongest there, "Building X Together" and the party's deputy. Back changes anything. Each setup step also marks its recommended pick.
- **The party ticket is charged once**, even when the player goes Back and chooses again.
- **First campaign** (no finished careers and no `sop_played`): party veterans add about 2 points on election day (not on Hard). A loss shows one tip: the weakest district and what to change.
- **The arrival:** Government House shows the governor's portrait, the new title and the votes and margin that won it.
- **End of the first half-year:** "Your first half-year" sums up what was done and sets one next goal.
- **The one thing to do next:** the hub's next building pulses, and the first-half-year guide has **Show me**, which scrolls to the task and flashes it. Both respect reduced motion.

## The Governor's mailbox and the Chief of Staff
- **Rules:** `game/systems/chief.js`, tested in `tests/chief.test.mjs`.
- **Browser test:** `tests/e2e/mail.mjs` (`npm run e2e:mail`).
- **The Chief of Staff:** picked on arrival from four fictional candidates; each is better at some kinds of letter and worse at others. They can be fired; the loyal ones cost party stability on the way out.
- **Letters:**
  - The year's matters arrive as letters after the year closes, and the tray must be clear before the next year.
  - The next budget is a letter, from Budget & Economic Planning (a new ministry in the catalogue) or, without one, from Finance with padding.
  - The goldfields beat is a letter, not a pop-up. So are stalled projects and the tourism notice.
  - The Desk tab shows the count; a note pops up when mail lands.
- **Handing a letter over:** the Chief of Staff warns first (safe, risky, needs you), and you can insist anyway.
  - The outcome depends on their competence, their fit for that kind of letter, the stakes and their experience.
  - A botched serious letter returns as fallout next year.
  - Greed can add corruption.
  - A stalled project handed over is finished at a premium, or half the money is lost.
- **Delayed effects fixed:** delayed effects (programme payoffs and fallout) were stored but never applied. They now land at the start of the year they are due.
- **New project types:** an esports arena and a tourist attraction.
  - Stadiums and esports arenas cannot start without a Sports ministry.
  - A finished tourist site earns nothing until a Tourism ministry exists. It earns once that ministry is created.

## The overhaul: home, brevity, bills, letters, front pages, anchors, three tabs
- **Home screen:** the logo, the cast, New game and Continue. A ☰ menu holds:
  - your politician;
  - this week's challenge, with a NEW dot until opened;
  - scenarios;
  - the Hall of Governors (this week and all time, by Lagos Life username);
  - how to play;
  - sound.
- **First-election petition:**
  - Every ruling pops up with the court (tribunal, appeal, Supreme Court).
  - A legal team you cannot afford says so instead of failing silently.
- **Brevity:** `tests/e2e/words.mjs` counts the words on decision screens over two years, same seed.
  - Before: 3,574 words on 49 screens (73 a screen).
  - After: about 1,850 words on about 50 screens (35 a screen, −52%). The total is −48%, because the new letters and front pages add screens.
  - Each card shows one sentence; the rest sits behind "🤵 Ask your SA".
  - Option notes give way to chips. Pop-up results keep two short sentences, or one when they show numbers, and at most four rows.
- **Bills:** a short card with 2–3 clauses.
  - Tap ⚑ to flag a clause, then Sign or Veto.
  - Sign: the pen writes the governor's name across the page.
  - Veto: a red VETO stamp lands on the page, then the House reacts with the Speaker's face.
  - Flagging the hidden clause before vetoing wins the press.
  - "Ask your SA" holds the constitution and what each choice costs.
- **The adviser in person:** urgent mail brings her on screen, full-size and posed, with a speech bubble.
- **Letters:** five lines. A seal, "Dear Governor,", one sentence from the matter itself, and "Sincerely," with the sender's face and name.
- **Front pages with your name:**
  - **Trips:** the governor in person ("Gov. X Shines in Boston"), or the envoy who went ("Commissioner Y Represents Ogun…").
  - **Visits:** Aso Rock, the Netherlands MOU, the society wedding.
  - **Bills:** a bill signed into law.
  - **Projects:** a project opening.
  - **Flagship:** the yearly target delivered or missed.
- **News anchors:** a two-line segment for:
  - re-election;
  - an investor deal;
  - surviving impeachment;
  - every ending (voted out, impeached, nullified, bankrupt, two terms complete).
- **Three tabs:**
  - **Desk:** Compound · Today · News.
  - **State:** Money · Projects · Contracts.
  - **People:** Cast · Cabinet (with the civil service) · Ministries · Council · Public (personas and stakeholders).
  - **The ☰ menu:** Wiki, Constitution, Standing, Save, Help, Text size, Sound, Fullscreen and Second Chance.
- **No real organisations:** the trip invitations no longer name real institutions or companies (Harvard, MIT, General Electric, the World Bank, the African Development Bank, KOICA, the UN, the Abu Dhabi fund). Fictional ones replace them.

## Master brief (living state) — what is built
Rules live in `game/systems/` (no screen code; `window.SOP_SYS` in the game). Unit tests: `npm test`. Browser playthroughs: `npm run build:game && npm run e2e`.

| Area | Where | Notes |
|---|---|---|
| Tagline, title group | `TitleLineup` | Figures placed by measured eye line and face size |
| Godfather loans | `systems/money.js` | Accepted offers only, keyed, ₦M integers; favours separate; save v3 cleans ghost amounts |
| Chosen adviser | `systems/advisers.js` | Four outlooks, each with a blind spot and a small yearly effect |
| Years and agenda | `systems/agenda.js` | Year 1–4, 5–8; 6 major actions a year (7 Easy, 5 Hard); once-only year end |
| Secretariat, cases, commitments | `systems/cases.js`, `SecretariatView` | Hidden truth, seeded evidence, staged decisions, acting officials |
| Deputy | `systems/deputy.js` | Four kinds, districts (real ones for Edo), party negotiation |
| Projects, contractors, loans, proposals | `systems/projects.js`, `loans.js`, `proposals.js`, `ProjectsView` | ₦M records; phasing vs shortfall; capability-based bidders; offer letters |
| Restructuring | `systems/ministries.js` | Merge, split, move an area, task force, with explicit transfers |
| Goldfields crisis | `systems/deposits.js`, `GoldView` | Year 1 discovery, Year 2 escalation, staged outcomes, successor epilogue, Year 8 verdict |
| Voice | `systems/voice.js`, `VoiceBar`, `docs/VOICE.md` | Device speech prototype on the case meeting; YarnGPT unverified, not configured |

**Balancing assumptions:**
- An agenda of 6 major actions a year.
- Unit costs in `UNIT`, which are simulation values, not tender prices.
- Sector capital room = budget share × revenue × 0.35.
- Goldfields: in 2,000 simulated games per approach, a first-term resolution happened 0 times. Excellent play resolved the crisis by Year 8 about 49% of the time, random play 0.05%, and poor play almost always left it entrenched. "One in a million" is a design target set by a seeded outside-conditions roll (`fortune`), not a measured rate.

**Known limits:**
- Older stats (`s.debt`, `s.igr`) are still decimal ₦B. They meet the new ₦M records only through `toM`/`toB`.
- A campaign loan that an old save had already folded into state debt can't be separated out.
- Only Edo has real senatorial districts; other states group their LGAs automatically.
- Projects from old saves keep the old procurement model.

## Careers: the Senator (release 1)
**Where it lives:** rules in `game/systems/senate.js`; the screen is `SenateCareer` in `game/seat-of-power.jsx`.

**Two ways in**
- **Story:** a finished governor's **Run for Senate** carries the record in. Approval becomes support at home, the score becomes standing in Abuja, and corruption and the campaign fund carry over. This replaces the old one-roll `SenateRace`.
- **Free play:** title menu → **Careers** → Senator. The player picks a background: former governor, popular activist, or the godfather's candidate.

**The term**
- **The race:** four weeks of moves in the home senatorial district.
- **The Senate President election:** the player backs a candidate. Backing the winner brings a committee chair.
- **Eight sessions** over four years. Each session has:
  - two bills (the Appropriation Bill every second session). Votes are yes, no, or **yes for a federal project in my district**, which needs standing;
  - a ministerial oversight hearing, or the **₦1B constituency fund** (deliver it, or "manage" what is left);
  - an event (defection offer, lobbyist, bandits at home, budget padding, the lecturers' strike, the godfather, ministerial screening);
  - once a year, the player's own bill.
- **Vetoes:** the President can veto a bill that passes. The player can lead an override, which needs 73 of 109.
- **Fade between sessions:** support at home −7, standing −3.
- **Recall:** a district below 20% support can recall its senator.
- **Re-election:** the party may deny the ticket to a disloyal senator, unless they defected.

**Grade:** home 35%, standing 20%, legacy (things built, federal projects won, laws passed) 25%, clean hands 20%.

**Teaching:** every bill, hearing and event has a **How it really works** note from the Constitution or the law. It shows in the result card (`learn` on `SOP_outcome`) and is kept in the **Senate notebook** (`sop_notebook`, 29 notes).

**Records:** a term is recorded in `sop_career` with `office: "senator"`. The map and badges count governorships only.

**Vatar:** the first year is free. After that comes `career_senator` (one-off, ₦1,000).

**Art:** it uses existing scenes until Lovable's Senator pack arrives (`docs/LOVABLE-NEXT.md`).

**Balance** (2,000 simulated terms per case):
- **Random play:** mostly B and C, with about 9% A.
- **The race:** thoughtful play wins 93–100% depending on the background; random play wins 40–76%.

**Test:** `tests/e2e/senate.mjs`.

## Careers: the LGA Chairman (release 1)
**Where it lives:** rules in `game/systems/lga.js`; the screen is `ChairmanCareer`. It is first on the Careers list, in ladder order.

**Start:** in the player's own home LGA (from their profile). The player picks how they got the ticket: the governor's choice, the people's favourite, or the wealthy returnee.

**Six half-years.** Each one opens with **the allocation** coming down through the state, where the governor's deduction depends on his favour and salaries come off first. The chairman then:
- accepts it;
- protests to the governor in person;
- or goes to court citing the 2024 Supreme Court ruling.

Then come problems with faces:
- a health centre with no nurse;
- a washed-out market road;
- a market fire;
- a land dispute between villages;
- birth registration;
- refuse;
- unpaid teachers.

Alternating with them: **the council chamber** (councillors' "allowances", an okada bye-law, a market levy, impeachment whispers) and **the governor's requests** (a crowd for his rally, council land for a friend, a drainage contract for his man).

**Endings**
- A governor defied too far can **dissolve the council**.
- A council ignored can **impeach** the chairman (two-thirds).
- Otherwise, **the council election**, run by the state's own electoral commission. The governor's favour decides the ticket.

**Grade:** the people 40%, problems fixed 30%, clean hands 20%, the purse 10%.

**Teaching:** 15 notes in the chairman's pages of the notebook, from the First and Fourth Schedules, Sections 7 and 162(6), the 2024 Supreme Court ruling, SIECs, caretaker committees, impeachment by councillors, levies, bye-laws, the Land Use Act and more.

**Ladder:** a re-elected chairman can **Run for Governor**, which opens a new governorship with their profile.

**Records:** saved in `sop_career` with `office: "chairman"`.

**Vatar:** the first year is free, then `career_chairman` (one-off, ₦500).

**Art:** all 15 pictures in Lovable's LGA pack plus `badge-chairman`, enforced by `tests/art-usage.test.mjs`.

**Balance** (2,000 simulated terms per background):
- **Sensible play:** wins 80–100%, mostly A and B.
- **Random play:** mostly loses. Fighting the governor every half-year gets the council dissolved.

**Test:** `tests/e2e/chairman.mjs`.

## Careers: the Ambassador (release 1)
**Where it lives:** rules in `game/systems/ambassador.js`; the screen is `AmbassadorCareer`.

**The countries are invented:** the Republic of Valdoria, the Kingdom of Ostrava, the Federation of Meridia. There are no real flags or nations.

**Start:** the player picks a posting and a background: career diplomat, political appointee, or diaspora champion. The posting opens with presenting the letter of credence.

**Six half-years.** Each one brings:
- **a cable from Abuja:** win their UN vote, sign the trade deal by Friday, deny the visa story, ask for a loan, the President's state visit, a budget cut;
- **a Nigerian in trouble:** held without charge, unpaid scholarship students, traders' goods seized, the passport queue, riots needing an evacuation, a death-row plea;
- **a host or community matter:** the host minister's visa threat, a trade fair, a diaspora town hall, the Independence Day reception, an investor, a Super Eagles match.

**Endings**
- **Recall** if Abuja loses confidence.
- **Expulsion** (persona non grata) if the host does.
- Otherwise Abuja's verdict: **posting complete**, or **promoted to Foreign Minister**.

**Grade:** Nigerians abroad 35%, Abuja 20%, the host 20%, deals 15%, clean hands 10%.

**Teaching:** 14 notes, covering:
- Section 171;
- the letter of credence;
- the two Vienna Conventions;
- passports;
- evacuations;
- NiDCOM;
- remittances;
- cables;
- non-oil exports;
- UN vote trading;
- visa reciprocity;
- death-row cases;
- why the diaspora cannot vote from abroad.

**Vatar:** the first year is free, then `career_ambassador` (one-off, ₦1,000).

**Art:** all 18 pictures in Lovable's Ambassador pack plus `badge-ambassador`, enforced by `tests/art-usage.test.mjs`.

**Balance** (2,100 simulated postings per background): careful play is usually promoted with A or B; random play lands on C or D.

**Test:** `tests/e2e/ambassador.mjs`.

## Career screens: pictures
`CareerHero` shows each painting whole at 16:9, never cropped to a strip. The person appears in a round head-and-shoulders portrait on the picture's corner rather than pasted into the scene.

## Career depth, Phase 1: "It comes back" (see docs/CAREER-DEPTH-PLAN.md)
**The engine:** `game/systems/consequence.js`, shared by all careers.
- **Seeds:** a choice plants a seed (`plant`), and 1–3 turns later the seed comes due (`dueSeeds`). `withCallbacks` puts its callback card at the front of the turn.
- **Named people:** they live in `S.npcs` with a relationship from 0 to 100 (`moveRel`, `mood`, `relWord`).
- **The Player Record** (`sop_record`, `recordCareer`): offices held, the seed tags worth carrying forward, the people met and their final relationship, and lifetime corruption. `formerEnemy` and `formerAlly` let the next office call them back.

**The Chairman, retrofitted**
- **Three named people,** with surnames only, because the portraits are men, and every name is different:
  - **The Governor:** the existing favour meter, with a pleased, worried or angry portrait.
  - **The Party Chairman:** decides the ticket. A party that loves you can override a cold governor; one that hates you can deny a warm one.
  - **A troublesome Councillor:** leads impeachment when the council is restless.
- **14 seeds and their callbacks,** marked **↩ It comes back.** They include:
  - the motor-park eviction after giving land away;
  - drains collapsing under a crony contractor;
  - the governor punishing a snubbed rally;
  - ghost ward projects;
  - the councillor's signatures;
  - state auditors after a lawsuit;
  - ghost workers from party hires;
  - the ₦2,000 certificate exposé;
  - the burnt farm after taking sides.

  Good deeds come back too: the staffed clinic holds during cholera, the graded road doubles market day, the traders' union and the teachers' union endorse you, and the reconciled villages invite you. Callbacks can move election day (`elecMod`).
- **The party's own demand:** forty party members want council jobs.
- **At the end:** the Chairman writes the record (people plus the tags worth carrying) for later offices to call back.

## The Chairman proof (after Perplexity's review)
- **One promise on swearing-in day:** the road will last, no mother dies for want of a nurse, or no new levies. It is judged at the end.
- **The in-tray.** Each half-year the matters arrive together, and you **handle two yourself**.
  - The allocation, the road, the council and the governor are delegated in plain ways (`SYS.delegated`).
  - A neglected problem comes back **worse** a half-year later (`neglect:<id>` callbacks).
  - The allocation always comes first, so money arrives before anything costs money.
- **The market road (`SYS.ROAD`):** commitment (who builds it), then a warning (a named trader's photo, an overrun, or a forgotten route), then an intervention (repair, inspect, or open on schedule).
  - The rains test it in year 2 (`roadTest`), and the result follows from the whole chain.
  - The road's state is always visible.
- **No dead ends:** if nothing on a card is affordable, "Not enough money: put it off" appears.
- **A four-part verdict** (`lgaVerdict`): Delivery, Integrity, Survival, Your promise, plus "Your term:" (your actual decisions) and "Who you leave behind" (your three people).
- **The question at the end:** "Which decision would you change?" goes to the feedback page (where = `chairman_end`).
- **One life:** a former chairman who becomes governor of the **same state** meets their past on day one (`chairmanEchoes`): the market women campaign for them, or the evicted traders don't forget; the road still stands, or is on the posters; the councillor they fought sits in the House of Assembly; their old party chairman works the party for them.

## Projects: how much and where (player feedback, October 2026)
A player asked to choose how big a road or housing project is and which local governments (or states) it goes to.
- **How much:** every project, programmes included, has a slider (from a quarter to ten times the starting size) with Small / Medium / Large presets and an exact number. A programme's name no longer carries a fixed size ("500km Road Network" becomes "Road Network"; the proposal says how big).
- **Where:** tap one or more local governments, grouped by senatorial district, with "All of <district>"; the President taps states, grouped by the six zones. The size is shared between them. Every three more places add a year. `project.lgas` keeps them all; `project.lga` is the first (older code reads it).
- **What it means:** when a project opens, approval rises in each district or zone it reached (+3 if it went to one, +2 each if spread); a big one (twice the usual size) that left a district out costs −1 there.
- **Capacity:** a ministry oversees so much a year (`SYS.capacityOf`: roads 150 km, homes 1,500, …; a good minister a quarter more, federal ministries 2.5×). Beyond that the build takes longer, or a second contractor doubles it for 12% more.
- **The ground:** riverine places (creeks, swamp) cost about 30% more and can flood the works; rocky highlands about 15% more. Elsewhere landowners can block a site until paid (`SYS.siteTrouble`, seeded). Marked 🌊 / ⛰️ on the place chips.
- Tests: tests/places.test.mjs; tests/e2e/projects.mjs.
- **Education kinds (feedback):** the university programmes opened as roads (`POLICY_TYPE` had no entry for `new_uni`, and `uni` was a primary school). Now: primary school, secondary school, school of nursing, college of education, polytechnic and university (sized in student places); for the President, the federal ones (Federal Government College, federal college of nursing, of education, federal polytechnic, federal university). A governor asking for a federal institution is told the state founds its own.
- **Install as an app (feedback):** public/manifest.webmanifest (name, icons 192/512 PNG from art/brand/app-icon.webp, standalone, dark green) and public/sw.js (network first; the last copy of the game's own html/js/css kept for offline; /api never cached). The ☰ menus show "Install the app" when the phone can: Chrome's install prompt, or on an iPhone the Share → Add to Home Screen steps. Never inside the Vatar app or another site's frame.
- **Feedback form:** a first box, "What do you like?", so praise no longer lands in "What do you not like?". Stored as `like`; shown as "Likes" on the feedback page and in the CSV.

## The Special Adviser's economic letter (every year, governor and President)
`game/systems/econbrief.js`. Each year the tray holds one letter from the Special Adviser on the economy (high priority, never crowded out). It asks one real question, chosen from the year's own figures:
- **President** (11): the trade policy (until the Economic Advisory Council has sat: "Convene it now"), the petrol subsidy, food prices (food ≥ +12%), the naira (reserves < $22bn or a wide street-rate gap), factories closing (< 48), an oil windfall, the minimum wage, short revenue (VAT), the Central Bank's rates, oil theft, a rating downgrade (debt > ₦35B).
- **Governor** (10): the export plan (until the State Economic Council has sat), low IGR, a FAAC drop, traders' levies, the minimum wage, food prices, a state bond, a manufacturer's tax holiday, pensions, the last government's contractors.
- The most pressing unasked question comes first; none is asked twice in the eight years.
- Every answer acts now (approval, the bank, debt, revenue a year, corruption, the trade figures) and most come back next year (`later`): the follow-up lands at the year's turn ("📊 The dry-season harvest is in: food prices fell.") and the next letter opens with "Last year you … ." Tests: tests/econbrief.test.mjs.

## Strikes stop the country (owner, October 2026)
`SYS.strikeImpact(stc.labour, nat)` says what a strike stops, by sector: "stop" or "slow", and who walked out.
- **NLC (governor or President):** the civil service, every building site (the construction workers) and the airports stop at once; schools (NUT) stop from stage 2, hospitals (JOHESU) from stage 3, a go-slow before; farms, markets, power (NUEE stops it at stage 2 for the President) and the universities' non-teaching staff go slow. **ASUU:** the universities stop. The police and the army cannot strike: security never stops.
- **Programmes and projects:** a programme or a new project in a sector the strike touches at all does not start ("It cannot start: the building sites are on strike"). Sites under way build nothing and are paid nothing when stopped, half when slowed (`tickProject` ctx.halt). The year's end says what the strike has stopped.
- **Travel:** while the NLC is out the airports are shut, for a governor too. Going anywhere in person (trip letters, Abuja, Kasongo, a state visit) opens the airport: the pilot says there is no ground staff, and you choose. President: the Air Force base with military crews (the strike hardens, approval −1, front page) or the road for a trip at home, or don't go. Governor: a chartered private jet (₦0.3B, approval −2, front page), the road (a one-in-four ambush), or don't go. "Don't go" returns to the letter. Investors cannot fly in.
- **The aircraft:** the flight takes `plane: "military" | "private"` (window.SOP_flightPlane for the trip). Pictures art/objects/military-jet-side.webp and private-jet-side.webp and the sound audio/sfx/military-jet.mp3 are used when they exist; until then the airliner flies.
- Tests: tests/strike-impact.test.mjs.

## The President's impeachment (Section 143)
`game/systems/impeach.js`. The President no longer falls to the governor's generic "impeach" screen; the record starts a Senate case.
- **Triggers** (checked each year, not within three years of the last case): defying the courts or the Assembly (`stc.defied`, the Bakunda override, the "keep him" court seed); grand corruption (corruption ≥ 50%) with a Senate below 35; a paralysed nation (an NLC strike at stage 2 for a year or more, or a security front at 85+); a collapse (approval < 30 and party < 40). Front page: "SENATE LAUNCHES INVESTIGATION INTO THE PRESIDENT".
- **The indictment vote:** a letter from the Senate President with three answers: sack a minister and blame it on them (20%); pay the panel ₦2B from the security vote (0%, corruption +8%, and a 50% chance a whistleblower brings an "exposed" case next year at 70%); stand your ground (50%; cleared: approval +5).
- **The tribunal** (the Senate chamber, the Attorney-General beside you; nothing new starts that year): a late-night deal (acquitted; half of customs and export money goes to the opposition for good); the Attorney-General's defence (90% / 55% / 25% by their performance, 10% without one; removed if it fails); sealing the National Assembly with the Presidential Guard (only if the army's relation is 65+: emergency rule, approval −8, then −2 a year and a 12% coup each year; otherwise the army arrests you: "REMOVED IN A COUP").
- Tests: tests/impeach.test.mjs. Art to come: docs/LOVABLE-STRIKES-IMPEACH.md.

## The President's diplomacy (sky-blue letters)
`game/systems/diplomacy.js`. A new letter kind, **Diplomacy** (sky blue #3a9ad9, a dove seal, the letterhead tinted blue, "Ministry of Foreign Affairs · Protocol Department").
- **The UN General Assembly, every year:** a different theme each year of the term (climate finance, the debt crisis, the Sahel, the pandemic accord, AI and jobs, girls' education, the blue economy, a ceasefire). Go to New York and close one of two deals, or send the Vice-President (heard, nothing signed). The old one-off UNGA world card is retired.
- **Every other year, an invitation** from a head of government to a national festival (Sweden's Midsummer, Seoul's Lantern Festival, Canada Day, Tokyo's cherry blossoms, Rio's Carnival, Diwali in New Delhi, Oktoberfest, the UAE's National Day), never the same country twice: go and close one of two deals, send the Foreign Minister (a third of the first deal), or decline.
- **Deals are real:** revenue a year, jobs, money in the bank, debt relief, loans, health, schools, infrastructure, farms, the trade figures; most land again the next year ("The Swedish-built wind and solar farms put 200 MW on the grid."). Going in person flies (and meets a strike at the airport if there is one).
- The first-year guide panel ("Your first year · Skip guide") is retired for both offices.
- Tests: tests/diplomacy.test.mjs; tests/e2e/president.mjs checks the UN letter.

## The Cabinet of friends (phases 1 and 2) · COMING SOON for players
- Locked: ☰ shows "Govern with your friends · coming soon" (a card explains it) and People → Cabinet shows a Coming soon card with no way to form one. Opening the game once with ?cabinet=preview unlocks it on that phone (localStorage sop_cab_preview), for testing. Invite links still work for anyone they were sent to.
- People → Cabinet (or ☰ → Govern with your friends): the Governor forms a government with five seats: Deputy Governor, Finance, Works, Attorney-General & Security, and Health & Education. Each seat gets its own invite link, to share on WhatsApp or copy.
- A friend opens the link on any phone (no account): the nomination letter, a name, one question from the House's screening (any answer passes, each with its own reply), the oath, then their desk. The home screen keeps a "Your cabinet desk" button on that phone.
- The Governor's phone runs the game. Each time the mail changes it shares the year's open letters, routed by seal (game/systems/cabinet.js `seatFor`; anything about schools, hospitals or farms goes to Health & Education). Statecraft letters carry their real options; other letters a stance (act now / middle way / hold firm).
- The minister advises (an option and a line). The Governor sees "💬 Chinaza · Finance advises" on the letter and the card, and the advised option is marked. Signing it counts as followed (+3 loyalty); another option counts as overruled (−6, and a toast). A letter left unanswered when the year moves on counts as absent. Handing a letter to the Chief of Staff, or handling a stance letter, records no verdict.
- The budget council: each minister asks for their lines; Finance proposes the whole split (it must add to 100). On the budget screen, Finance's budget is one of the shapes to pick, with the bids alongside; picking it counts for Finance.
- Everyone sees the same numbers (approval, bank, debt, corruption), the latest front page, the cabinet and its log. Sack a friend and the seat gets a new link; they become a former minister.
- At the end of the term, the share card ("The Ada Obi Government, 2027–2034", each minister's word, the star of the cabinet) goes to the Governor and every minister, with WhatsApp sharing.
- Server: server/cabinet.mjs, POST /api/cab/* (create, invite, join, view, publish, decide, advise, bid, usesplit, sack, reinvite, end), files in DATA_DIR/cabinets. Keys are held by each phone; only their hashes are stored. 10 new governments a day per address.
- Tests: tests/cabinet.test.mjs (rules), tests/cabinet-server.test.mjs (endpoints), tests/e2e/cabinet.mjs (two browsers on the real server).
- Phase 2, the President: the Vice-President and seven ministers (Finance, Works & Power, Defence & NSA, Attorney-General, Foreign Affairs, Labour, Petroleum). The Senate screens the nominees. Letters route by key and words: the war → Defence, the impeachment → the Attorney-General, the UN and invitations → Foreign Affairs, strikes and wages → Labour, oil, fuel and the subsidy → Petroleum, schools and hospitals → the Vice-President.
- Hard politics (a switch when forming, off by default): each year a minister may get a private offer only they see (a contractor's envelope, a baron's favour). Taken, it fills their private account and adds a point of corruption to the government, unnamed. Each year after, it may come out: "EFCC INVITES <NAME>" on the front page, −3 approval, and a card to sack them or stand by them. The rest of the cabinet never sees the account.
- Reshuffles: Move… puts a minister in an empty seat (their record goes with them). Sacked ministers keep their key as former ministers: once a year they can write an op-ed, which lands on the leader's front page (−2 approval).
- The primary: from year 6 the cabinet's primary opens. Ministers declare and vote; votes (3 each) and record rank them. The winner heads the succession letter as "the cabinet's choice". Passing them over costs every minister 5 loyalty. The anointed friend's desk offers "Run for Governor/President yourself".
- Tests: tests/e2e/cabinet-president.mjs (the President's cabinet, an offer taken, the scandal, the sacking from the scandal card, the op-ed).
- Reminders: beside each minister with letters waiting, "📬 N waiting · Remind" opens WhatsApp with the letter's title and a desk link (?desk=CODE opens that phone's seat directly). The letter's "⏳ Sent to …" strip has the same button.
- While you were away: a minister returning to the desk sees a card with the years that passed, the front page, advice taken or overruled, and the cabinet's news since the last visit.
- The succession letter looks up the cabinet's primary when it opens (tests/e2e/cabinet-succession.mjs).

## Linked governments (phase 3) · COMING SOON with the cabinet
- The President (People → Cabinet, with the preview switch) invites friends' governorships with one link (?fed=CODE&inv=KEY), up to eight states, one governor per state.
- A friend opens the link: "An invitation from the President". With a governorship in progress they tap "Link Ogun and continue"; without one, their state joins when they next take office. Their game says "Ogun joins President X's federation".
- The President's panel lists each state (standing, approval) with: Grant ₦2B, a federal road (₦3B), a federal medical centre (₦3B) or a federal university (₦4B), once a year each; paid from the federal bank (borrowed if it is empty), refunded if the server cannot be reached. Cut off removes a state.
- In the governor's game: a grant lands in the bank (+5 standing with Abuja); a project raises infrastructure, health or education by 2 points, approval by 2 and standing by 8, with a front page ("FEDERAL ROAD FOR OGUN").
- Governors ask (a grant or a project, one open request at a time); the request reaches the President as a card with "Approve (₦xB)". A refusal costs 6 standing.
- The Governors' Forum: each year the President's proposal (state police, a VAT formula, one minimum wage, grazing reserves, state power grids, paying local governments directly, state ports, a national ID). Governors back it (+5 standing) or oppose it (−5 standing, +1 approval at home). It closes when the President's year turns: passed, +3 party and +1 approval for the President; rejected, −3 and −1, on the front page.
- In the President's game the screen's word swap (governor → president) leaves the federation's panels alone ([data-nowords]); pop-ups keep their words with a word joiner (KEEP).
- Server: server/federation.mjs, POST /api/fed/* (create, invite, join, view, publish, gpublish, grant, project, ask, answer, vote, seen, remove), files in DATA_DIR/federations. Tests: tests/federation-server.test.mjs, tests/e2e/federation.mjs (two browsers: a President and Ogun).
- Pictures: stand-ins until the Lovable pack arrives (brief: docs/LOVABLE-CABINET.md, written once the feature was finished).

## Ending a war for good: Peace Plans (player feedback, October 2026)
- The President: in the Security Council, each of the two worst fronts can get "🕊️ End <the war> for good: a Peace Plan" (₦10B, this year's choice). Then one step a year as a letter from the National Security Adviser: Clear, Hold, Build, Seal (game/systems/peace.js), each with three ways: properly (no setback), cheaply (25% chance to slip back a step) or crookedly (45%, and corruption). Hold, Build and Seal wait until the front has cooled to 55, 45 and 35; until then the letter offers to keep up military pressure or wait. At most two plans at a time; a front under a plan grows half as fast.
- Each front's steps are its own: the North-East (offensive, civilian JTF, almajiri schools and deradicalisation, a joint force with Chad, Niger and Cameroon), the North-West (forest operations, state police and forest guards, ranches and regulated mining, disarmament under the emirs), the South-East (target the enforcers, dialogue with elders and the church, bridge, rail and industrial park, a political settlement), the Niger Delta (the Navy, an honest amnesty, the host-community trust fund and clean-up, community pipeline contracts).
- Done: the front closes for good (never grows, never bites, leaves the council), a front page ("THE WAR IN THE NORTH-EAST IS OVER"), and a dividend (approval, security, farms, Monday markets and taxes, oil output and the Federation Account). Two years later: keep the peace funded, or let it lapse (half the time the front comes back at 40).
- The Governor: from year 2, when the state's security is weak or a security crisis has hit, the Commissioner of Police offers a four-year plan to make the state safe (₦1B): a security outfit, community policing with the rulers, jobs for young men, peace committees with a law. Closed, the state's security crises (bandits, abductions, insurgent attacks, farmer–herder clashes, sit-at-homes, cult clashes, illegal refineries) stop for good.
- The Peacemaker badge also counts a closed front or a state made safe. Friends' cabinets: these letters go to Defence (President) or Justice & Security (Governor).
- Tests: tests/peace.test.mjs, tests/e2e/peace.mjs; the President's playthrough checks the council's offer.

## Successors and your projects (player feedback, October 2026)
- Who follows you decides what is finished (game/systems/legacy.js): your loyal heir (finishes everything, in your name), a technocrat (keeps what works, scraps poor work), a party rival (finishes what is protected, popular or nearly done) or the opposition (reviews and cancels). The kind follows from the succession: who you anointed, whether they won, whether they betrayed you.
- Every unfinished project shows "If you left office today: N% chance it gets finished", from how far it is built (75% and up almost always survives), the successor, the handover, a pledge, clean work and your approval.
- Finish within your term: the budget step warns when a project started now finishes after you leave; "Speed it up (+15%)" puts a second shift on a site under construction (it builds about half as fast again).
- The Transition Committee (year 7): a full handover dossier (+10% to every project), a briefing, or nothing (−10%, and files go missing). After you anoint a successor, you can make your support conditional on a public pledge to finish your biggest unfinished project.
- Five years later (the end screen): what became of each unfinished project (finished in your name, finished with the credit taken, cancelled, or a broken pledge) and of each Peace Plan.
- Tests: tests/legacy.test.mjs; tests/e2e/peace.mjs (the handover).

## Scenarios that deliver what they promise (owner, October 2026; redone after "they all fell flat")
Each of the ten scenarios is a fight that lasts (game/systems/scenarios.js, tests/scenarios.test.mjs, tests/e2e/scenarios.mjs).
- **Day One opens the fight; no answer ends it.** The person at the heart of the crisis walks in (in the Hostile House, once the commissioners are named). Each answer moves you towards the goal, never all the way (a unit test checks every answer).
- **The rival comes back.** At each year's end the same people make a new move (the Speaker's contract probe, the defectors, a by-election, a truce; the godfather's men at Works, the party executive, the EFCC file; the NLC's ultimatum, the pensioners, the audit's findings; a video of the pupils, a middleman, a new demand; burnt buses, the elders' summit, the banks; the harvest tax, a bandit truce, reprisals; the contractor's variation, stolen relief, resettlement; striking doctors, poisoned wells, a vaccine rumour; the market women, the overdraft, a collection deal; a recanting witness). Some answers need the rulers or Abuja.
- **While it lasts, it changes the game.**
  - Hostile House: the opposition majority votes down your bills and your budget, and every Treasury reform that needs a law (the revenue service, land registry, levy, property tax, concessions). Ways through: a year's truce bought from the Speaker, going over their heads (55% approval), a per-bill deal at a higher price, or winning the House. The Speaker poaches a member a year (never to two-thirds by himself). Provocative executive orders (revoking the predecessor's land, freezing hiring, banning street trading or okada) cost a member and the Speaker's fury; two provocations bring the motion a year closer. The generic "lost majority" card is replaced by the Speaker's moves.
  - Broke State: while two months or more are owed, the strike freezes your sites. Godfather: a contract stalls every year; revoking the predecessor's land loosens his grip but angers his men. Sit-at-home: own revenue −4% a year. Bandits: farms and approval fall every year. Abduction: approval bleeds while the pupils are held; talks bring groups home each year. Flood and cholera: health falls. Oil crash: the overdraft grows.
- **The countdown:** every year a front page counts the years left; a warning comes the year before.
- **The deadline lands full-screen** (the Speaker in the chamber for an impeachment), not as a letter. Uno cards (approval, the rulers, a strong Attorney-General, Works or Health commissioner, Abuja, clean hands, the audit, a published plan) save you, and **playing one spends it** (rulers −20, approval −6, Abuja −15…). Without one: buy the votes (55%) or face the vote (odds from approval).
- **Pace:** Intense brings the deadline a year closer, two rival moves a year, cards 5 points harder and blows 1.5× heavier; Relaxed gives a year more and easier cards.
- The Hostile House starts one member short of the two-thirds needed to impeach; a majority means more than half the House, as on the vote screen.

## Everything in sync: no contradictions (owner, October 2026)
A hunt for places where the game said one thing and did another.
- **Courts:** a case names one target, and the description, the "why this case" line and the ruling all use it (before, the description named your first programme and the ruling removed your last). Complying (at any court, or after the Supreme Court) carries the ruling out: the programme is struck down and stops, and any community need it was answering is open again (not "met"); a land or mining case cancels the investor's deal, with its jobs and yearly taxes; a forced budget declared void freezes new work for the year. A struck-down business order stops paying its savings. An injunction is "asked for" while the case runs, since the programme runs until the ruling.
- **Strikes:** one NLC strike, not two. Unpaid salaries (5+ months) start the same strike the labour engine runs (the Desk card, the roundtable, the yearly toll), instead of a separate "GENERAL STRIKE" line every year. Paying the arrears calls that strike off; a settlement at the roundtable over salaries pays them (in full, or 30% under an MoU; the MoU's last instalment clears them). "The NLC calls off its action" is only said when it does. A strike twist that does not end the strike says "The strike goes on". The random "ASUU joins national strike" line (with no strike on the Desk) is gone; ASUU strikes are real ones.
- **"Reverse it"** on an NLC ultimatum appears only for the taxes it can undo (levy, property charge, VAT), and the front page names the right one.
- **"Work stops this year"** (a strike answer, capital cuts, a void budget, the Broke State) now pauses the building sites as well as the needs.
- **Peace and scenarios:** random security attacks stop once the state's Peace Plan has made it safe for good; in the Flood and Cholera Years the random flood and outbreak lines are the scenario's own; a scenario's crisis is never told twice by the regular crisis stories. Freeing yourself of the godfather in his scenario ends his demands, his power and the debts the House held against you; if he dies, you are free.
- **The flagship** always reaches the Desk; busy years no longer crowd your own agenda out.
- **Fewer pop-ups:** a council's decision shows its result in the same session screen (one screen per sitting), not as a second pop-up over it.
- The bank-crisis shock says what really happens (payments run late; ₦2B is lost).

## Project loans in tranches, and the IMF (owner, October 2026)
game/systems/finance.js, tests/finance.test.mjs, tests/e2e/finance.mjs, tests/e2e/imf.mjs. Art brief: docs/LOVABLE-FINANCE.md.
- **No silent borrowing for projects.** A site spends only what the bank pays this year and the loan money you signed for; short of money it slows down or (waiting on tranches) idles, and says why. Before, the yearly payment borrowed the rest automatically, so a project finished without its money.
- **Tranches.** Accepting an offer draws tranche 1 only (bank 3 tranches, bond 4, development banks 4), and only drawn money is debt. Every year the lender writes (the bank's payment order, the trustee's escrow drawdown, the mission's verified progress): sign it (the money reaches the site; debt rises by exactly that) or don't (a 2% penalty on the undrawn money plus the contractor's standby bill, and nothing is built that year). The Projects screen shows the loan's line (tranches drawn, warned, suspended). The lenders' letters are never crowded off the Desk.
- **The lender watches the site.** Armed men on a site in the same place (or kidnapped engineers), a strike that shuts building sites, or a contractor who fled stop the money at once. Insecurity around it (a security crisis in the state, the Sit-at-Home or Bandit Corridor unbroken, security under 35%; for the President a front at 65+ in that zone) brings a warning, then a suspension at the next review; a closed Peace Plan, or police posted on the site for a year, reassures them. While suspended: pay the share from the bank, ask them to reconsider (a gamble), or wait. Corruption over 50% suspends the development banks.
- **Contractor pre-financing:** no debt until handover; then the bill (with its financing charge). Refusing it ends in a court order: the bill plus 5% costs are paid, approval −3, a front page.
- **The President** borrows from Treasury bills, a Eurobond, the World Bank and China Exim Bank under the same rules; a rating cut by the IMF makes Eurobonds harder.
- **The IMF (President only).** One programme instead of three one-off options (the naira storyline, the trade storyline and the debt panel all lead to it). Applying (Treasury → debt) brings the NLC out on strike at once and a letter from NANS; withdrawing ends both. At the year's end the board asks for its prior actions: accepting floats the naira (the trade engine), ends the fuel subsidy, adds VAT at 10%, sets a borrowing ceiling (the roundtable's "print it" option disappears) and pays tranche 1. Every year under it: approval −3 (−1 after two years), food prices up, protests; in year two the Senate probes it (defend it or ignore it, which costs the Senate's goodwill). Yearly reviews check printing and borrowing (debt may grow at most 10% a year): pass and the next tranche comes; fail and it is suspended and the rating is cut. Repay the Fund when the bank can cover it ("Financial sovereignty restored": conditions lifted, the NLC's IMF strike ends, approval +5), or walk away (the loan is called in, a penalty on what the bank cannot cover, the rating cut). Governors have no IMF.

### Pack 28 installed (lenders, tranches, IMF)
All 27 pictures are wired in. Each lender's letter is closed with its own seal: the bank, the bond trustee, the development banks, the contractor, China Exim and the Fund. The letters come on the lender's own letterhead and enclose the payment order, the mission report, the invoice or the letter of intent. The decision scenes are the signing, the mission's site visit, the boardroom suspension and the IMF negotiations. The results show the idle site, the court's payment order, the floating naira, the students' march, the sovereignty rally and the walkout, and the newspapers show the petrol queue, the rally and the walkout. A project's loan line shows the tranche schedule. tests/art-usage checks all 27; the finance and IMF browser tests check that they appear on screen.

### Headscratchers for the Chairman, the Senator and the Ambassador
Twenty-two slow problems, each modelled on something that really happened somewhere else in the world (`game/systems/crises.js`). None of them needs a villain: a saving, a bounty, a missing comma or an act of hospitality is enough.
- **LGA Chairman (8):** the rat bounty (Hanoi), the cheaper water (Flint), odd and even okadas (Mexico City), twenty buses too wide for the roads (France), the palace mural (Borja), forty drums of seized fuel by a school (Beirut, inherited from your predecessor), the playground pump (PlayPumps), and the vaccine scare (the Philippines).
- **Senator (8):** your Clean Heat Act (Northern Ireland's "cash for ash"), the solar jobs fund (Australia's insulation scheme), the missing comma (Maine), the debt letters (Robodebt), the software that cannot be wrong (Horizon, inherited from the last Senate), the wrong button, the burial and the vote, and your false-information law.
- **Ambassador (6):** the First Secretary's wife (Harry Dunn), your deputy and her maid (Khobragade), a shot from the embassy (London, 1984), the guest in Room 4 (Assange, inherited), cholera downstream of the peacekeepers' camp (Haiti), and 180 seats for 400 names (Kabul).

How they play:
- Each run plans three. An inherited one is on the desk from day one. Across replays, all of them come up.
- Each is two to four cards over several turns, and each choice schedules the next stage. Some stages follow straight away (the re-vote, the families cleared).
- **Hidden truths:** whether it was the vaccine, whether the software is wrong, whether the lab finds lead, whether the maid was underpaid, whether the camp caused the cholera. Only a choice that looks reveals them.
- **Clues** show on the card as you gather them.
- **Fuses:** a stage left to the chairman's staff (the in-tray) or put off for lack of money takes its "leave it" option, which usually lets the fuse burn. Unaffordable costs are waived rather than taken from an empty purse.
- **Preparation pays:** a host government that trusts you clears families; a community you looked after finds them; a senator with standing gets the re-vote.
- **Sync:**
  - Arcs replace the career content they duplicate: the okada bye-law motion and the generic evacuation case. A market fire caused by the drums replaces the agenda's own market fire.
  - Arc effects use each career's own numbers, purse, named people and election-day modifier. Solved problems count towards the Chairman's delivery, laws towards the Senator's, and Nigerians helped towards the Ambassador's.
  - Story lines feed each ending's "Your term" or "Your posting". Arcs still open at the end are listed as "Still unresolved".
- **Notebooks:** each arc that ends adds a page with the real-law lesson and where it happened.
- **One life:** endings write their tags into the player's record (the Senator and the Ambassador now record too). A later governor or president hears about them on day one, alongside the chairmanship's own echoes, up to three lines.
- **Older saves** get a plan from the next turn on.

Tests:
- `tests/crises.test.mjs` walks every option of every stage in every world (each truth, high and low standing, each flag). It checks that every option leads to a real stage and every arc can end, then plays full terms and checks tags, the agendas, the notebooks and the echoes.
- `tests/e2e/headscratchers.mjs` plays three arcs in the browser:
  - the drums burning after being left to staff;
  - the wrong button's immediate re-vote, and an option the war chest cannot pay for;
  - the evacuation, with a trusting host and a community that finds every family.
  It then checks the record, and a later governor of Ogun hearing about the fire on day one.

### Stalled projects can always be restarted
A player on X had ₦3B in the bank and could not resume a stalled project. The cause:
- **"Fix the funding" offered no fix** when a project stalled because the bank had nothing to pay that year's share. The money was still approved, so "Add ₦X" was hidden, and the card wrongly said "the approved money is spent".
- **"Cut the scope" never restarted** a stalled project.

Now every stall names its cause, and its main button is the fix (`SYS.stallCause`, `nextStep`):
- **The bank could not pay** → **Restart the work**: this year's share is paid from the bank at the year's end. If the bank is still short today, the card says so.
- **The approved money ran out** → **Add ₦X and restart**. "Cut the scope" also restarts it now: it shrinks the work to what the unspent money can finish, counting money the contractor wasted (`SYS.scopeThatFits`).
- **The contractor fled** → **Replace the contractor**. Money alone does not restart it. Older saves are read from the project's record.

The year-end report says when it was the bank that could not pay. Results lead with the outcome ("Work restarts…"), since result cards show only their first two sentences.

Tests: `tests/projects.test.mjs` covers every cause and its fix; `tests/e2e/stalled.mjs` plays all four fixes in the browser with ₦3B in the bank.

### Plain words ("don't purchase when you can buy")
I audited the player-facing text for formal words with simpler equivalents and swapped them:
- **Buttons and results:**
  - "No purchase made" → "You didn't buy anything"
  - "Submit to the House" → "Send to the House"
  - "Proceed to policies" → "On to policies"
  - "Defer indefinitely" → "Shelve it", and "Defer" → "Put it off"
  - "Start afresh" → "Start over"
  - "Initiate" → "Start"
  - "Verify the list" → "Check the list"
  - "Terminate and re-tender" → "Cancel and re-tender"
  - "Provide / Allocate the land" → "Give the land"
  - "Another attempt" → "Another go"
  - "Leverage, not policy" → "Pressure, not policy"
- **Group reactions** read "Young people angry" and "Business people pleased" instead of "youth stakeholders angry" (`SK_PLAIN`).
- **The end-of-term Wikipedia page:** "approximately" → "about", "initiated" → "started", "Upon taking office" → "On taking office", "demonstrated" → "showed", "ceased to be governor" → "stopped being governor".
- **Kept on purpose:**
  - legal quotations and court orders ("reinstate");
  - bill clauses, which are written in bill language;
  - names of laws ("Proceeds of Crime Bill", "AfCFTA (Implementation) Bill");
  - glossary expansions;
  - real terms the game teaches (procurement, tranche, mobilisation fee).

## The six pillars, split-tested (owner, November 2026)
One build. Each pillar is switched on or off at random per player (`server/experiment.mjs`, stored in `sop_exp`;
`?exp=all`, `?exp=none` or `?exp=front:1,money:0` overrides it for testing). The dashboard's "The experiment"
section compares the two groups for each pillar: left in under 5 minutes, finished a term, shared a card.
Trust a difference only once both groups have a hundred players or more. Columns: left under 5 minutes, reached an ending (any), served the full term, ended early (impeached, dissolved, removed, recalled, broke), shared a card. The front door also has "new" rows: first-time players only (`first_visit`, sent once by every new player in either group), because the cold open never plays for a returning player. The measures only count players
inside Vatar (that is where `/api/track` is sent from).

Rules live in `game/systems/pillars.js` (unit tests: `tests/pillars.test.mjs`); browser tests in `tests/e2e/pillars.mjs`.

1. **Front door** (`front`). A first-time player (no politician, no save, no career) starts on day one in office:
   the FAAC credit alert, three decisions (who to pay, Ward 7's borehole, ghost workers), each result saying what
   happens next, a ribbon to cut, then "Six months earlier…" and the campaign. Skippable; seen once (`sop_prologue`);
   funnel tracked as `ftue`. In office: a 💡 Hint button (the adviser says what to do now, and takes you there),
   the tabs say what is behind them in the first two years (Desk: letters and decisions; State: money and projects;
   People: cabinet and the public), each number on a result card is explained the first time it appears, the first
   year's result cards end with "Next: …", and the outgoing government leaves 15% of a year's FAAC in the bank.
2. **Never wait** (`wait`). Every year three quick wins (₦0.25–0.45B) that are finished before the year ends, with a
   ribbon picture; a big project opens its first section at half way (approval +1.5); things happen on site
   (youths at the gate, rain, old pots, missing cement) and go into the project's history.
3. **Money as an enemy** (`money`). From year 2, each FAAC day shows what leaked before it reached anyone (ghost
   workers, padded contracts, private accounts, cash levies: 20% of FAAC when nothing is plugged) and takes it from
   the bank. Reforms plug one leak each; without the yearly upkeep they lose a third of their strength a year.
4. **Ministries with integrity** (`integrity`). Every commissioner is a technocrat, loyalist, hustler or crusader
   (fixed per game). The DSS offers to vet them (₦0.3B); whistleblowers mostly point at hustlers. Investigate (true:
   money recovered, the commissioner resigns; false: forged papers), move them quietly, or ignore it (true: it is
   in the newspapers next year).
5. **Your own plan** (`plan`). The chairman picks one ambition for the term (judged at the end) and meets a rival
   councillor who moves every other half-year. A governor can pilot a programme in one LGA first (a quarter of a
   year's cost); next year it worked (cheaper and stronger rollout) or struggled. Eight combos: two programmes
   that work together give a bonus ("Home-grown school feeding", "Eyes and ears", …).
6. **Regional influence** (`region`). A governor races the governor of a neighbouring state (a factory, the market
   levy, a festival, a border farm); the press keeps score. A President fights a trade war with the Republic of
   Lokassa (fictional): border, ECOWAS court or talks; every path ends within three steps.

**Not split:** the six end-of-term cards (Biography, WAEC report card, front page of the Daily Ledger, cabinet,
election result, "Beat my score" with a `?ch=STATE-SEED` link that starts the same state with the same luck).
Each saves a 1080×1350 picture and opens WhatsApp; sharing is tracked as `card_share`.

**Languages:** Pidgin, Yorùbá, Hausa and Igbo (`game/systems/i18n.js`), picked on the title screen or in ☰.
The cold open, the hints, the tabs, the four numbers, common buttons and the cards' headings are translated;
everything else stays in English. Players are asked to report wrong wording through "Tell us what to improve".

## Achievement cards (Pack 30, owner, November 2026)
24 cards that pop up the moment a player earns them (`game/systems/achievements.js`; unit tests
`tests/achievements.test.mjs`, browser test `tests/e2e/achievements.mjs`). Each card shows the medal on a
turning gold sunburst, the title on a gold plaque, a big number ("6 trips abroad", "81% approval",
"Ogun 3 – 0 Oyo"), one funny line, and the player's name, office, state and year. Share on WhatsApp makes a
1080×1350 picture on the phone (shared as a file where the phone allows, otherwise saved, then WhatsApp opens
with the text and link). Each card is earned once per player (`sop_cards`), two at once come one after the
other, and every card is kept in "My cards" on the profile, where earned ones can be shared again.
Tracked: `card_earned` (which card) and `card_share` (`ach_<id>`), so the dashboard's "shared a card" counts them.
Where they are checked: the governor's and President's year (each step of the year and at the end), the
chairman's, senator's and ambassador's careers, and the Daily streak. Not built: "Earned by 4% of players"
(it needs a public count from the server; next step if wanted).

## Districts ask before they sulk (player feedback, Chinaza, November 2026)
"Instead of getting a minus from other zones, they can place demands that are reasonable and you can do, and
if you don't, then you get the minus." For every player, not part of the split (`game/systems/zoneasks.js`;
tests `tests/zoneasks.test.mjs`, `tests/e2e/zone-asks.mjs`). Three automatic minuses became requests:
- a big project that left a district out (was −1 at once);
- a lopsided cabinet (was −2 every year from the first year; now a request for a seat first, and the yearly −2 only
  after a refusal, a broken promise or two years with no answer);
- the governor and running mate from the same district (was −2 for every other district on day one).
Each request is one affordable thing in one of its own LGAs (₦0.25–0.6B for a district, six times that for a
President's zone): tar a road, boreholes in five wards, the hospital's generator, school roofs, streetlights,
your next project there, or a seat in the cabinet. Do it now (+3 for the district, +1 approval), promise it for
next year, or say no (−2). A broken promise costs −3; no answer for two years, −2. One open request per district,
at most two on the Desk a year.

## Replay variety, the living House, and life after office (player feedback, November 2026)
"It's getting repetitive when you restart... the games four years seems too short. Make it less predictable...
expand the senate and house of assembly challenges... more interactions with godfathers, rivals,
ministers/commissioners, party members and councils." Plan agreed with Gemini's and Perplexity's reviews.
For every player (not part of the split). Rules: `game/systems/replay.js`, `legislature.js`, `elder.js`, the
`oversight` arc in `crises.js`. Tests: `tests/replay.test.mjs`, `tests/e2e/living-house.mjs`.

**Replay variety**
- Card memory (`sop_seen_cards`): the governor's invitations, godfather demands, House bills, investors, federal
  events, shocks, media and dilemmas, and the chairman's problems, motions and asks prefer cards this player has
  not met in earlier runs. A preference, never a ban: consequences of your own choices are never held back.
- Personalities, rolled per run (`stc.persona`), shown by what they say and ask for, never labelled:
  - godfather: greedy (cash, contracts), power (appointments, the Speaker), vindictive (hits back 1.8× when refused),
    patron (asks half as often, forgives more);
  - Speaker: fixer (deals cost 0.8×), ambitious (1.2×), principled (1.5×); the Speaker race decides which;
  - party chairman: mercenary (contracts for financiers), reformer (open primaries), the godfather's man (his lists).
    The chairman asks every other year.
  - The deputy already had a fixed character (`deputy.js`), unchanged.
- Three starting situations on a day-one front page (not in scenarios, challenges or comebacks): a House split down
  the middle, two months of inherited salary arrears, or an oil windfall (+20% of a year's FAAC in the bank).
- The year line reads "1st Term — Year 1 of 4 (2027) · re-election possible" (and "· final term" in the second).
- Veterans (a finished governorship or presidency on record): one more decision a year, never the easy godfather,
  more surprises.
- Once a run, a surprise (18%, veterans 30%, from year 2): you fall ill abroad, a court sacks your Speaker, a
  commissioner's "go and die" video, or the late godfather's sons fight over his network.

**The living House** (governor; not in scenarios)
- Six named members (two of yours, two opposition, two swing), each with an interest: a constituency, a policy,
  a committee chair, party discipline, ambition, or money. Only one can be bought.
- Year 1 (or 2 if year 1 is full): the Speaker race, always seen. Back the winner and the Speaker owes you (+2 members); back the loser and they remember.
- From year 2, the budget battle: the opposition's leader offers votes for a published allocation formula. The year after,
  your party wants the projects for itself: keep the formula (party −6, a lasting partner) or break it
  (party +4, the opposition gone for good).
- A member's interest in year 2 and odd years; a Public Accounts hearing in even years (send the commissioner,
  the permanent secretary, or nobody; a technocrat does well, a hustler does not).
- A cabinet meeting each year from year 2: two commissioners argue over how to deliver your flagship (for health:
  nurses for the clinics we have, or a new specialist hospital); back one, the other, or a little of both.
- Impeachment counted vote by vote is not built yet (it should reuse these members).

**Godfathers** (on top of the existing rise, fall-out, defection and death)
- Breaking free is built, not bought: when you stand on three of four legs (approval 60+, 60% of the House,
  a quarter of a year's FAAC in the bank, party 60+), you can break with him in public, cut his share quietly,
  or keep him close.
- Year 7: he wants to choose your successor (deliver his candidate, name your own, or let the primary decide).

**The Senate:** a ninth headscratcher, "The investigation": take a committee chair with an ally's help (or on
your own), probe ₦60B of untraced subsidy, find your ally's family in it, and face a motion to remove you.

**Life after office:** after two full terms, "Stay in the game: your successor". Choose to advise, to ask for
your people in three ministries, or to become a party elder. The successor (grateful, independent or ambitious;
always ambitious if the godfather chose them) answers, then cancels your flagship; you say nothing, go public, or
call your loyalists in the House. Six ways to be remembered, from "the elder statesman" to "the kingmaker".

## The rebuild, step by step (owner's plan after the audit, November 2026)
Each step is a pillar of the experiment (`server/experiment.mjs`), so the dashboard compares it on and off;
step 1 is for everyone. Rules: `express.js`, `plainwords.js`, `drama.js`; tests `tests/rebuild.test.mjs`.

1. **Where players leave** (everyone). The game sends `at` with the screen a player is on once it has stayed
   for 3 seconds: the app screen, the setup step, or the governing phase, tab and Desk card. The server keeps each
   player's last screen (`S.last`), and the dashboard's "Where players leave" chart counts the players not seen
   for 30 minutes by their last screen. Anonymous counts only; counted from 5 November 2026.
2. **The short start** (`start`). After making a politician: the godfather's deal (all, half or none of his
   money), one rally (home, the opponent's heartland or the capital's market), and election night with the count
   coming in district by district. Win rates run from about 85% (all his money, the market) to about 45% (none
   of it); a loss offers "Run again". Then the oath and straight to Government House: no adviser, running-mate or
   TV-report screens (the recommended picks are made for you). Same setup record as the long path.
3. **Four meters and one card** (`screen`). The strip shows People, Party, Treasury and Godfather as words and
   colours (for example "Treasury: Tight", "Godfather: Watching"), with "▲ up" / "▼ down" instead of numbers.
   Today shows what just changed and the next decision; the needs, the street, visits and labour sit behind "More".
4. **A gentler first year** (`stagger`). The Chief of Staff forms an interim cabinet and calls the palaces
   together, without the two council sessions; the Head of Service letter waits for year 2; the year-one budget is
   three stances (Balanced, Populist, Reformer) with nothing to fine-tune; the Treasury visit is optional.
5. **Plain words** (`words`). On screen: "budget law" for Appropriation Bill, "top civil servant" for Head of
   Service, "cabinet" for Executive Council, "district" for senatorial district, "home area" for constituency,
   "contracts" for procurement. Desk cards are cut to two sentences and 25 words, result cards to 25 words.
   The glossary (for everyone) now also explains appropriation, Head of Service, Executive Council, commissioner,
   Speaker, constituency, senatorial, procurement, tribunal and impeachment, and the plain words.
6. **Headlines and calls** (`drama`). A front page after every Desk decision, the godfather on the phone once a
   year (what he says depends on how you stand with him), and "My story in five lines" first among the share cards
   (who, what you are remembered as, the proudest moment, the lowest, the verdict); the full bio is "Read the full story".

### Round two (5 November 2026)
- `screen`: the first view is the four meters and the next decision. The approval warning, the Flagship button and
  the "Big moves" line moved behind "More"; the meter change is an arrow (▲ / ▼).
- `words`: "IGR" reads as "own revenue" ("Ogun's own revenue crosses ₦13B"); the glossary keeps the term.
- `start`: the first Chief of Staff is three cards (the Fixer, the Technocrat, the Civil Service Veteran), a line
  each, about 55 words. The opening cards fill the phone: the picture takes the free height, the godfather stands
  on the veranda for his deal, and the type is larger.
- `stagger`: the adviser's welcome says an acting cabinet is in place, instead of asking you to appoint one.
- `drama`: the ending is the five-line story, about 100 words, plus "What next". The six cards, the report card,
  "After you", the post-office consequences and the bio wait behind "Read the full story".
- Dashboard: "Where players leave" is also split by half for the five rebuild pillars (on vs off), and the JSON
  has `_dropoffSplit`.

## Four player-reported bugs, checked (5 November 2026)
- **Choosing a dam picked a bridge** (also College of Education). The Kind list fed the type's short name through the
  free-text reader ("dam " is under four letters with no place yet), which asked to clarify and left the old type.
  `parseProposal` now takes `type`, and every list-picked kind uses it. Test: `tests/rebuild.test.mjs`.
- **Back left the game.** The page now keeps one history entry of its own. The phone's back closes the sheet on
  top or presses the screen's own Back; with nothing to go back to, it says the game is saved and how to leave
  (`SOP_back` in `seat-of-power.html`). Test: `tests/e2e/back.mjs` (fails on the old page).
- **Lost careers.** The 24 October autosave fix stands. The logs show Lagos Life's session check failing
  (HTTP 500/502/503) several times a day. A failure at load made the game fall back to the phone's storage, often
  blocked in the app, so the career seemed gone, and a new game could then replace it in the cloud. Now: the server
  asks again (two retries); the game retries the load (0.8 s, 2.5 s, 6 s) and, if it still fails, warns before
  New game; and the server keeps the last three careers a different game replaced or ended (`server/saves.mjs`),
  which the title offers back ("Bring back an earlier career", `/api/restore`). Test: `tests/saves-server.test.mjs`.
- **The ghost-workers button.** Fixed on 24 October; the test now requires the purge itself, not just a message.
- The ending points to the presidency: "Run for president with <name>" when the record allows, and a line saying
  how to qualify after a defeat.

## The mailbox (Pack 31, 11 November 2026; motion pilot)
The letter lists are gone. Mail lives in a green Government House letter box in the bottom-right corner of the
Desk (Compound and Today). After two looks with letters drawn sitting in the slot (they always looked stuck on:
a flat envelope never matches the painted box's light and angle), the owner chose to pilot motion instead,
until players complain:
- At rest: the flap is open when mail waits and shut when there is none. Nothing sits in the slot. Beside the
  box, "N unread" wears the seal of the most urgent letter (red, with the urgent icon, when it is urgent), and
  **Next message**.
- Next message (or a tap on the box): the box jolts, the envelope (`letter-sealed.webp`, with the letter's own
  seal laid over the painted one) rises out of the slot from behind the rim, arcs to the middle of the screen,
  grows, and the letter opens. A letter has "← Close the letter" and, when more wait, "Next letter →".
- A new letter: an envelope drops from the top of the screen into the slot, the box jolts and the count pops.
- The envelope flies at the page's own scale (phones draw the page at about 65%; it measures that and corrects).
  No motion with reduced motion on. The box steps aside under sheets and pop-ups, and during the budget and the
  House vote shows only when letters wait, smaller.
- Demo of the motion: the "Mailbox Motion Study" artifact.

## Round three: "I am the Governor" (12 November 2026)
From the research report (`reports/Seat of Power game improvements.md`) and an outside review (Grok): make the
player feel in charge. One fix for everyone, five new pillars on the experiment (now 16):
- **Back, for everyone:** the phone's back button now also closes a pop-up whose only button is "Okay",
  "Continue", "Got it" and the like (result cards, the adviser, front pages). Decisions with options are left alone.
  Test: `tests/e2e/back.mjs` (fails on the old page).
- `juice` **Power you can see:** meter changes show their size (one, two or three arrows; on number meters the number
  and arrows), a pulse ring on a big change, green or red by good or bad; coins drop out of the Treasury when money
  goes out and fly in when it comes in (`coinFly`, transform and opacity only, page-scale corrected).
- `why` **Because you…:** every scheduled effect now records the decision behind it and the year (`made`, `from`:
  programmes, wildcard and palace choices, letters left to the Chief of Staff, council elections, unpaid arrears,
  revenue reforms). When they land, one card names each ("2027 · You funded … → People up"), and the log line says
  "because you … in 2027" (`SYS.becauseCard`, `SYS.fxWords` in `drama.js`).
- `reach` **Power within reach:** away from the Desk, a Next button in the same corner opens the next letter or the
  year's next step; on Today a row of the Governor's powers (hire or fire, inspect projects, meet the people, the
  House, fly to Abuja), each opening a place that already exists.
- `capital` **Political capital:** big moves are political capital: the mandate adds two a year, keeping the
  flagship promise earns one more (on top of the cabinet, the Chief of Staff and approval); the labels and the
  "spent" message say how to earn more.
- `purse` **A fairer purse:** year one opens with a handover balance (about six weeks of salaries) and a quarter less
  inherited debt; in the campaign, a people's fund of small donations (₦0.35B, owing nobody) appears before the
  godfather's loan when money runs low.
- Tests: `tests/round3.test.mjs`, `tests/e2e/round3.mjs`. The test bot leaves the powers row alone.

## The richer look (14 November 2026)
The owner approved the new look (mock: the "UI demo" artifact) on one condition: the game plays exactly the same.
So it is paint only, behind its own pillar (`look`, the experiment now has 17). Same screens, same buttons in the
same order, same words, same rules.
- **Decision cards** (`LvDecision`): taller painted scene that fades into the paper, a gold-edged name plate, a gold
  kicker and a darker serif title; each choice is a white card with a 2px border that turns gold on touch, the
  cost in a gold pill on the right (taken from its "Costs ₦…" or debt chip, `LookOpt`), the other effects as small
  pills with a picture and an arrow (`LookChips`: 👥 approval, 📍 zone, 🏛️ party, 🕳️ corruption, 🛡️ security,
  💰 own revenue).
- **Meters** (`StatPill`): an arc gauge around each meter's icon (`LookGauge`); on phones the label sits under the
  gauge so it is not cut off. The bank keeps its number (it has no 0–100 scale).
- **Result cards** (`SOP_outcome` in `seat-of-power.html`, read through `window.SOP_LOOK`): a wax seal slams onto
  the picture (green tick, red cross, or gold with the card's own picture), rows and the "next" line in the new
  colours, a dark green button. No new words.
- **The Governor's powers** (with `reach`): picture tiles in a row instead of pills.
- **Tab bar and phone header:** a deep green gradient, a gold line on the tab bar and a raised gold active tab.
- Palette: green #0f3d24 / #12301f, gold #e9b949 / #c99a2e, cream #f6f2ea, paper #fffdf7, good #1f9d5c, bad #d4483c.
- **Held back (14 November):** the owner did not like it and asked Lovable to redesign everything
  (`docs/LOVABLE-REDESIGN.md`). `look` is now off for every player; only a test link (`?exp=look:1`) or a test
  (`SOP_TEST.look`) turns it on.
- Test: `tests/e2e/look.mjs` plays to the same decision with the look on and off and checks the choices are the
  same words in the same order, the gauges, tiles and seal appear only with the look on, and no page errors.

## Front pages: quality control (14 November 2026)
The owner: every decision went on a spinning front page with the button's words in quotes ("OGUN GOVERNOR: “PAY
WORKERS”"). Now:
- **Fewer:** the `drama` pillar's front page after a decision prints only when the choice makes a real headline,
  at most once a year, and never when the card has its own written headline or another front page ran that year.
- **Real headlines:** `SYS.headlineFor` writes a newspaper sentence in the third person ("GOV. ADEGOKE PAYS THE
  WORKERS"): one known action verb, 3–7 words, with no "you", "him", "and", colon, money, secrets or idioms. Saying
  no gets no front page. Of the game's 1,526 choice labels, about 100 make a headline; the rest print nothing.
- **Every front page is checked** (`SYS.tidyPaper`, inside `paper()`): no emoji, no "undefined", no doubled words,
  all in capitals, long ones cut at a word (never ending on "in the …"); broken text never prints.
- **The page itself:** no spin (a short slide up), no thumbs, no fake grey text lines; a masthead, a dateline
  ("Ogun · 2027"), a serif headline sized to its length, an italic deck, the photo and a black Continue button.
- Tests: `tests/rebuild.test.mjs` (headlines and the checker), `tests/e2e/rebuild.mjs` (no front page quotes a
  button; every front page is clean text).

## Project reels (14 November 2026)
The owner: when a project is finished, show a 3–4 second film of it (made with Gemini), not an empty card.
- `docs/GEMINI-REELS.md`: the shared style and one prompt for each of the 26 project types, file names and format.
- The card after the ribbon is cut plays `art/reels/<type>.mp4` once, muted, staying on its last frame
  (`SOP_outcome({ video })` in `seat-of-power.html`; `SYS.reelFor` and `SYS.REELS` in `projects.js`). A type with
  two films alternates by project. No film yet, a missing file or reduced motion: the ribbon picture shows instead.
- When films arrive: put them in `public/art/reels/`, then set their counts in `REELS`. `tests/reels.test.mjs`
  checks every listed film exists and every film on disk is listed.

## Your state on the map (14 November 2026)
The owner: players should be able to say "that's my neighbourhood, see my market" and feel in charge.
- New pillar `map` (the experiment now has 18). The State tab opens on a real map of the player's state: every local
  government in its true shape (from geoBoundaries, CC BY 4.0, credited on the map), coloured by how its people
  feel: the state's approval, the senatorial district's mood, +3 for each project opened there (up to +9), −5 for
  each problem left open there.
- Projects are pinned on the place they serve (faded while being built). Open problems pulse red, and the home local
  government has a star. A tap on a place shows its mood, its problems (a tap opens the problem on Today) and what was
  built there, with "Build something in <place>", which opens Projects.
- Data: `public/art/maps/<State>.json` (37 files, about 20 KB each), built by `node tools/build-maps.mjs adm1 adm2`
  from the geoBoundaries ADM1 and ADM2 files; spellings are matched to the game's own names (`ALIAS` in the tool).
- Tests: `tests/maps.test.mjs` (every state has a map with every local government the game names) and
  `tests/e2e/map.mjs`.
- Not yet: "Build something" does not pre-fill the place in the project form; the President has no map.
- **First film installed (14 November):** `road.mp4` (the owner's Gemini clip: 6 seconds from 0:03, played at 1.5×,
  so the okada on the new road rises into the wide view of the town). The installer takes `--from` and `--speed`.
  Cards with a film are as wide as the phone (up to 560 px) with the film at 16:9, corrected for the stage zoom.
- `water.mp4` (14 November): the owner's clip from 0:12 at 1.5× (the first ten seconds repeated the road): the tank, then
  down to the taps where a woman and girls fill buckets.
- `school.mp4` (14 November): from 0:02.3 at 1.5× (skips the black bars at the start): children run out of a new
  blue-door school, then the camera rises over the town. Secondary schools borrow it (`REEL_SHARE`).
- `hospital.mp4` (14 November): from 0:03.5 at 1.5×: the ambulance pulls up and two nurses walk into the new
  hospital. Its lettering is garbled AI text, too small to read on a phone. Schools of nursing borrow it.

## Neighbourhood jobs, and expired logins (19 November 2026)
Two weeks in, the experiment's numbers could not be read from here (the owner is asked to paste them). The owner
chose to build "more to do each year" now, close to home, as mini governors.
- New pillar `local` (19 now), shown on the map (`map` pillar): six jobs a year in any local government, each kind
  once per place per year, without using the year's big moves: patch the worst road (₦120M), sink a borehole
  (₦150M), clean up and light the market (₦80M), fix a leaking school roof (₦100M), visit and listen (free). Each
  lifts that place's own mood (kept for the term, up to +20), adds a small state effect, and a job of the right
  kind eases an open problem there (one more year before it gets worse). Rules: `game/systems/local.js`; tests:
  `tests/local.test.mjs`, `tests/e2e/map.mjs`.
- **Expired logins:** on 18 Nov the server refused 34 saves in about a minute (Lagos Life session expired; the game
  retried every 5 seconds). Now a refused save gets one fresh try at once, then waits 30 s, 2 min, 5 min, and the
  player is told once that the progress is safe on the phone and to reopen from Lagos Life. Test:
  `tests/vatar-expired.test.mjs`.
- **Code review fixes (19 November):** a problem tapped on the map now opens Today's full list (it was hidden when
  the `screen` pillar was on) or, during setup, explains itself in a card; a neighbourhood job eases a given problem
  only once (a yearly borehole could postpone a water shortage for ever); a double tap cannot pay for a job twice;
  the front-page checker no longer drops words like "annulled"; the server answers `verify_down` (503) when Lagos
  Life itself is down, so players are only told to reopen the game for a real expired login. Note for the
  dashboard: `local` only shows when `map` is on, so judge it among map players.

## The seven experience leaks, fixed (19 November 2026)
From `reports/Experience audit 19 Nov 2026.md`, for every player (not an experiment):
1. **Results that repeat the button** ("You chose…", "Done.", a short line with no picture) are a banner under the
   meters (`SOP_impact` in `seat-of-power.html`; `announce` decides) that closes by itself in four seconds; the
   other result cards now carry the decision's picture (`scImg`).
2. **The turn of the year:** after year one, "Year N's money is in" is a banner (the full card stays when almost
   nothing is left for work); a budget the House has nothing against passes in one banner ("The House passes your
   budget law"), with the full vote kept when there are concerns. The vote screens use plain words ("Budget law
   passed", "Call the vote").
3. **Letters:** a decision letter shows its choices on the letter (with the card's kicker and title), and "Hand it
   to <Chief of Staff>" stays as the last choice (`scDirect`, `pickSc`, one handler for card and letter).
4. **Yearly repeats:** their echo results ("The State Economic Council is called. It sits now.") are banners.
5. **First election:** a player's first ever election leans 5 points their way (was 2), not on hard.
6. **The map:** "See it on the map" on the ribbon card opens the map on that place; Today has a "Your state on the
   map" button with the places that need you and the neighbourhood jobs left (pillar `map`, and `local`).
7. **Year one:** the budget usually passes in one banner, and its screens no longer say "APPROPRIATION".
Measured with the same bot from year 1 to year 3: 191 → 157 taps (features off), 208 → 187 (all features on),
with the same number of real decisions.

## Our own shop (19 November 2026)
Built, switched off until its keys are set: Google sign-in and Paystack on seatofpower.online only (never inside
Lagos Life, as the Vatar agreement requires). Same products and prices as the Vatar listing; granted only after
Paystack confirms, once per payment, at the right amount. Test keys work only from `?shoptest=1`. See
`docs/SHOP.md`; tests `tests/shop.test.mjs`.

## The landing page (19 November 2026)
seatofpower.online (and www) opens `public/landing.html`: the title over the inauguration scene, Play now, the four
careers, what the game is, and Play now again. The game is at `/play` (and `/seat-of-power.html`). Lagos Life frames
the Railway address, which still opens the game directly; any framed request (Sec-Fetch-Dest: iframe, and a script on
the page) gets the game, never the landing page. Old links with a code (`/?desk=…`, `/?fed=…`) go straight to
`/play`. Paystack now returns players to `/play?paid=…`.

## A contractor who flees abroad: only Abuja can get the money back (20 November 2026)
Player feedback (Gozie): "Contractor go carry money run go Canada and no prosecution." The owner's design: a state
cannot chase money abroad; only the Federal Government can ask the other country to freeze it and send it home.
- On the japa card a governor now has **"✈️ Fly to Abuja: ask the President to get it back"** (it shows the standing
  with Abuja). Standing at least 55/100 (`SYS.JAPA_FG_MIN`): the President promises to intervene; at the next year's
  close the **exact** sum the contractor ran with is credited to the treasury, with a letter from the
  Attorney-General, a log line and a front page stating the amount. Below 55: the President declines ("the Federal
  Government has other priorities"), and the money is gone for now.
- A President (national game) asks the Attorney-General directly, as before. Test: `tests/e2e/japa.mjs`.
- **Salary arrears from the Treasury, any time (20 November):** when workers are owed, the Treasury tab shows how many
  months and the total, with "Pay one month" and "Clear all arrears" (clearing them ends an arrears strike). Before,
  they could only be paid on the allocation card. Test: `tests/e2e/arrears.mjs`.

## Fast-track to Aso Rock (20 Nov 2026)

- A player who has finished at least one game can start straight in the presidential race (Menu → Careers → President of Nigeria → Play). They enter as a made-up two-term former governor of their home state with a mixed record (approval 54%, corruption 33%, needs met 7 of 12, ₦12B state debt).
- First-time players are sent to the governorship: it is where the game is learned.
- Price: ₦2,000 (`fast_track_president`, one-off) where a shop is on: seatofpower.online and Lagos Life. Elsewhere it is free. The earned route (`presidential_run`) drops to ₦1,000. No price is above ₦2,000.
- Fast-tracked runs are marked "· fast-tracked" in the title and the career record.
- Lagos Life: add `fast_track_president` (₦2,000, one-off) to the Vatar dashboard and change `presidential_run` to ₦1,000.
- Test: tests/e2e/fasttrack.mjs.

## A quieter Desk (20 Nov 2026, owner's marks on a screenshot)

- Gone: the journey strip (Elected · Re-election · Legacy, "You are here") and the chip row (political capital, Budget, House vote, Policies, Review, Mail). The steps still arrive on their own; only the gold-rush button stays when there is one, because it is an action.
- The scenario card (for example "the second flood") is now short: title, progress and bar, then "💬 Talk it over with <adviser>". A tap opens a WhatsApp-style chat with the Special Adviser: the goal, the progress, what it is doing to you, the threat, what could help, and the choices as reply buttons (data-testid scen-chat).
- Fewer words: "Visit the President · Once a year"; "Tour a local government · 2 left this year"; strike cards read "ASUU strike · year 3 / The universities are shut." with "Roundtable · 2 left".
- tests/e2e/scenarios.mjs: the Speaker's probe letter is now opened through the mailbox (Next message, Next letter →) since the letter list is gone. ALL PASSED.
- The street (20 Nov 2026): one row on the Desk (faces, "2 people want an answer", a green count). A tap opens "<State> Street 🇳🇬" as a WhatsApp group: salaries and the House in a pinned note, each complaint a message with its own Answer button. The scenario chat and the street chat fill the phone screen.
- Full year review: the year-end button opens an in-game sheet (meters and every event of the year); the phone's Back is re-armed on the first touch so it stays in the game.
- 20 Nov 2026, owner's notes: the adviser and street chats fill the whole screen (ChatScreen). The mailbox stands at the foot of the first screen and scrolls away with the page instead of following. The adviser's step announcements (budget, House, programmes) come once a term, not every year; the year's budget letter is first in the mail instead. The Head of Service's brief comes once a year (after signing, new requests wait for next year's brief). Investors drawn by finished projects write one letter a year; firms from later projects join it.
- tests/e2e/mail.mjs: the "budget sent" check read the old ✓ Budget chip; it now reads the saved phase and the year's log. ALL PASSED.
- Japa under a President (20 Nov 2026): the option is "Have the Attorney-General ask <country> to freeze it and send it home", with "Your standing abroad: N/100" (SYS.abroadStanding: 35 + 12 per summit or state visit + half of approval above 50 − 30 × corruption). At 55 or more the country agrees and the exact amount comes home the next year, with a letter from the Attorney-General (credited to the Federation Account); below it the country declines and the money is lost. Replaces the old 40% chance of half back at once. Tests: tests/japa-abroad.test.mjs, tests/e2e/japa-president.mjs.
- Mailbox rule (owner, 20 Nov 2026): fixed, tucked in the bottom-right corner above the tabs, only on the Desk's Today page (not on the year-end summary) (budget and House vote included, smaller there) and only when there is a letter. Never on the programmes screen, the Compound, State or People; there the Desk tab's badge carries the count.
- Japa at the Aso Rock visit (20 Nov 2026): a project whose contractor fled keeps fledFirm, fledTo and fledM. Until the money is recovered or promised, the yearly Aso Rock visit lists "🧳 Get back the ₦X <firm> took to <country>" first, with "The President will help" or "Standing too low (needs 55)". It uses the year's visit; with standing 55+ the President promises and the full amount comes back next year (japa_back), else he declines and it can be asked again next year. Test: tests/e2e/japa.mjs (visits at 70 and 30).

## Your game on every device (20 Nov 2026)

- seatofpower.online only (public/sop-web.js; does nothing inside Lagos Life). Menu → "Keep your game on every device" signs in with Google (free); after that the game's records (sop_save, profile, career, records, other careers…) are saved to the account through /api/web/save, and every later save is sent 1.5 s after it happens and when the page is hidden.
- On load with a session: the account and the device are merged (newer save wins for the same career; missing keys are filled both ways). A device that changes reloads once into the account's game.
- Two different careers: the player picks "(your account)" or "(this device)"; the other is kept among the server's earlier careers and can be brought back from the title screen (SOP_restore → /api/web/restore).
- Playing without signing in is unchanged (this device only). Sign out from the same menu row.
- Test: tests/e2e/web-account.mjs (real server, test keys, three devices).

## Rankings and leagues for everyone (20 Nov 2026)

- Website players (signed in with Google) now have the Hall of Governors (today, last week, all time) and the weekly challenge, under their politician's name. Lagos Life and website players are ranked apart (sameSvc in the server): the two services never mix.
- Leagues (server/leagues.mjs), like Duolingo: Ward → Council → Assembly → Senate → Villa. Each Monday: top 30% of a league's players that week go up (at least one), bottom 20% go down in a league of 5+, and anyone above the first league who did not play drops one. Each league's head start is applied once at the start of every new governorship: Council ₦1B; Assembly ₦2B +2 approval; Senate ₦3B +3 approval +3 party; Villa ₦4B +5 approval +5 party + gold frame. Dropping loses it.
- The Hall shows the league card (ladder, rank this week, zone, days left); board rows show each player's league icon; a move up or down is told once after Monday.
- /api/hall/league (Lagos Life) and /api/web/hall/league (website). Tests: tests/leagues.test.mjs, tests/e2e/web-account.mjs.

## Tori, the state's Twitter-style feed (20 Nov 2026)

- Replaces the street's WhatsApp group. The Desk row: faces, "Tori @OgunGov", "2 people tagged you · #PayOurSalariesOgun is trending". A tap opens Tori full screen: For you, Trending, Opposition, and the governor's own @<State>Gov profile (portrait, followers, posts with replies).
- Written by the game from the state of play (game/systems/tori.js; no live AI): citizens (English and Pidgin), the reporter, the Speaker and the opposition candidate; hashtags from strikes (#ASUUStrike, #<State>StudentsAtHome), unpaid salaries (#PayOurSalaries<State>), fled contractors (#WhereIsOurMoney), finished projects (#…IsOpen), approval and corruption. Complaints are tweets tagging the governor, with ↩ Reply (the existing complaint answers).
- ✍️ posts: up to 3 a year, chosen from claims built from the record. True and popular: likes and approval +1/+2. A claim the record does not back (salaries "paid" while owed, strike talks never held, a need not in work, chasing a japa never reported): ratioed in the replies, approval −2.
- Tests: tests/tori.test.mjs, tests/e2e/complaints.mjs.
- Mail (20 Nov 2026): at most 8 letters a year (postMail). Past 8, a note (news, nothing to decide) is merged into the nearest similar note (same kind first; the merged letter keeps every line, titled "More news for you"); a letter that needs a decision makes room by merging two notes. A "create this ministry" letter leaves the mailbox as soon as that ministry exists. Test: tests/e2e/mail-cap.mjs.
- Tori: no banner after a post; the reaction is in the replies.
- Tori, round two (20 Nov 2026): "<State> News Now" posts this year's real events from the log (budget passed, programmes signed, projects started, stalled or finished, sackings, strikes, recoveries, scandals) and a citizen quote-tweets each with praise, doubt or anger depending on the event and approval. Every tweet has working ♡ like, 🔁 repost (shown on the governor's profile) and 💬 reply: reply options fit the tweet (thank a supporter, promise action, apologise, rebut the opposition); a rebuttal or denial the record does not back is called out and costs approval. 6 replies a year; ids are stable within a year (stc.tori.acts).
- Banners (20 Nov 2026): the top banner (SOP_impact) shows only when money comes in (the year's money, a result that adds to the bank, the league head start). Other short results (a commissioner replaced, the budget law passed, arrears paid out) go quietly into the year's record.

## Tori: the fourth estate (20 Nov 2026)

- Heat, with no meter on screen (owner): it is read in the feed. Stories from the record (SYS.toriStories: unpaid salaries, strikes, money gone abroad, corruption, needs left to the last year, stalled projects, broken promises, ratioed posts, low approval), each with a hashtag, who is angry, the demand and the fix. Heat carries over (fades below 40, holds from 40, snowballs from 60). Stages: grumbling 25 · trending in the state 40 · trending in Nigeria 60 · on the streets 75 · must go 90.
- Institutions post when their people are affected or the heat is high: NLC, ASUU, NUT, NMA, BudgetWatch NG, the market women, the traditional council, the Chamber of Commerce (investors), the governor's own party, a diaspora musician, State House Abuja, and the "#<State>GovMustGo" coalition.
- "Why this is trending" card at the top of For you, with Respond: fix it (takes you to the Treasury, the roundtable, Aso Rock, projects or needs), press conference (backfires with no record), apology (weaker each time), sack the weakest commissioner (party anger), paid influencers ₦0.5B (35% exposed: the copy-paste post), arrest critics (quiet now, +30 next year), say nothing.
- Each year closes with the stage's cost (approval, party, IGR as investors pull back, House members) and at "must go" a finale: resign (ending "stepped down") or fight (impeachment if the House is lost; else Abuja freezes a quarter of the state's money).
- Layout follows X as it is now: avatar and centred logo, For you | Opposition, posts with the blue badge, "@handle · time", "···" and the reply/repost/like/views/share row, the round + button, a bottom bar (Home, Explore with "Trending in …", Notifications with mentions, Profile with banner, Edit profile, Joined, Following/Followers, Posts/Replies/Likes). Logo: option 2 (bubble with a t).
- Tests: tests/tori.test.mjs (9), tests/e2e/tori-heat.mjs, tests/e2e/complaints.mjs.
- No Hint button, and no subtitles under Desk / State / People (owner, 20 Nov 2026).

## Tori for every role; replies that fit the post (20 Nov 2026)

- One shared app (ToriApp in game/seat-of-power.jsx) in the X layout, used by every role. The governor and the President open it from the Desk; the Senator (@Sen<Name>, "Challengers" tab), the LGA chairman (@<Lga>LGA) and the Ambassador (@NigeriaIn<Country>, "Critics" tab) have a Tori row on their dashboard (RoleTori; the store is g.tori, posts and replies move home / people / diaspora).
- Role feeds (SYS.toriRole) come from each record: Senate bills and votes, constituency projects, running costs, BudgetWatch, the challenger; the LGA's market road, PHC drugs, drainage, JAAC allocation, the governor, the councillor; the embassy's passports, detained students, traders' papers, the host foreign ministry, Abuja's MFA, trade deals, Diaspora Voices.
- The President: @NGRPresident, national institutions (NLC National, ASUU National, NUT, NMA, the Council of Traditional Rulers, the Nigerian Chamber of Commerce, the party's National Secretariat, the Nigeria Governors' Forum, the Senate President), "Trending in Nigeria".
- Replies (SYS.toriReplies): every post has a topic (SYS.toriTopic: salaries, strike, japa, corruption, need, praise, approval, general; role topics: absent, consular, allocation, host, governor). Options name the real months owed, union and year of strike, contractor, country and amount, project, place; Pidgin answers Pidgin; people are addressed properly ("Iya Sade"). Each is checked against the record: honest answers and dated commitments (remembered in stc.tori.promises), denials and deflections called out with the facts ("Paid? It has been 3 months. Show us the alert."), and an action reply that takes the player to the fix (Treasury, roundtable, Aso Rock, needs).
- Tests: tests/tori.test.mjs (11), tests/e2e/role-tori.mjs, tests/e2e/complaints.mjs, tests/e2e/tori-heat.mjs.

## Tori for the President: the world is watching (20 Nov 2026)
Owner: "For the President, foreign powers too. Even the wartime country leaders too."
- `SYS.toriWorld(c, H)` (game/systems/tori.js) adds foreign accounts to the President's feed only (c.nat), up to three a year, pinned with their own label ("⚔️ The Kasongo war" or "🌍 Foreign affairs").
- In the war (stc.bakunda from stage 2 until it is done): the war country's general (@GenVoko, @GenKalembe, @GenDravo, @GenTazrit, with the angry or pleased portrait) posts by the war's state: the coup, sanctions, taunts (he mocks unpaid salaries when arrears are owed), talks, a ceasefire offer, then the signing. King Aurel of Ostrava (the Axis ally), President Daraka of Tessara (the neighbour letting arms through), the ECOWAS Commission and the UN Humanitarian Office post too. After the war, the country's Transitional Council thanks Nigeria.
- In peace, from the record: Meridia puts $2B on hold when corruption is high, or its President praises the reforms; Valdoria issues a travel advisory at high heat or condemns arrests after a crackdown; the Valdoria Export Bank asks for a repayment schedule when debt is high; the UN Human Rights Office speaks on protests and arrests.
- `SYS.toriWorldTrends(c)`: #KasongoWar (or #SanctionKasongo), #Ceasefire, #BringOurSoldiersHome, #FreeNigeriansInKasongo, #KasongoPeace.
- The President's replies fit each account and are checked against the record: a threat of jets when the Senate never sanctioned war is called out; "every soldier is paid" with arrears owed is called out; denying arrests after a crackdown is called out. Enemy accounts answer back ("Let them come.").
- Tests: tests/tori.test.mjs (world accounts), tests/e2e/world-tori.mjs (the President's feed in a browser, with the test-only `window.SOP.stcTest`). The president.mjs check now looks for @NGRPresident.

## Tori: the opposition watches like a hawk (20 Nov 2026)
Owner: "the opposition isn't checking me on Tori. He should monitor everything including complaints like a hawk and be scathing, even approval dips."
- `SYS.toriOpposition(c)` now turns every weak spot into a post that tags the governor (or @NGRPresident), sharpest first, up to nine:
  - Approval: a drop since last year ("Approval down from 55% to 44% in one year… That is Ebonyi walking away from you"), below 50%, below 40%; even a rise gets a jab.
  - Complaints: a complaint answered with a lie ("told Mama Ngozi in Afikpo it was handled. It was not. #EbonyiGovLies"); one left unanswered, quoting it.
  - The record: unpaid salaries, each strike by year, the contractor who fled with the money, corruption, abandoned projects, a need left too late, broken promises, high debt, the year's worst event.
  - His own Tori moves: ratioed posts, replies called out as lies, paid influencers, arrests, apologies, a sacking, going silent while the state burns, the must-go hashtag.
  - Good news gets a jab too ("Now publish what it cost").
- The two sharpest opposition posts also appear in the main feed (and in notifications, since they tag the governor).
- The context now carries `appPrev` (approval when last year closed, stored in `stc.tori.hist`), `lies` (replies called out this year, stored on each comment as `lied`) and `tools` (this year's Respond moves).
- Replying "That is false" to a fair attack is called out (posts carry `fair`).

## Mail cap that holds; Tori rebuilt so it feels alive (20 Nov 2026)
Owner: "I still get up to 11 mails. Shouldn't it have been capped at 8?" and "I don't like Tori. Too stiff. Zero context on replies. Too repetitive. Haba!"
- Mail: strictly 8 letters a year (owner: "cap the letters per year at 8. No extra letter. If two letters are similar, broadly combine into one or carry over"). One guard on the mailbox (an effect on `mail`) covers every route letters arrive by. Each letter has a broad subject (`mailGroup`: money, security, politics, the people, the world, your agenda, the office). A new letter joins the open envelope of its subject (letters sharing `l.slot`); if none is open it takes one of the year's 8 envelopes; once 8 are used, it joins the nearest open envelope (`GROUP_NEAR`), and only when no envelope is open does it carry over to next year (`stc.mailCarry`, first in line next year). Joining first matters: a year's own cards (the neighbour race, for one) stop making sense if carried. The mailbox, its counts and the stand show envelopes ("Money: 3 matters"); an open letter shows "Money · 1 of 3", and Next walks through the envelope first. The year's count is kept in `stc.mailSlots`. tests/e2e/mail-cap.mjs checks the 8, the combining, nothing lost, and the carry-over.
- Tori's feed (`toriFeed`, game/systems/tori.js):
  - People: a cast from the state's own zone (Hausa, Kanuri, Yoruba, Igbo, South-South, Middle Belt names; a mix for the President), three regulars all term and twelve new faces each year, sixteen kinds of people.
  - Lines: many per topic, filled from the record and the state's real LGA names; a line used last year is skipped, and no line repeats within a year.
  - Life: replies under posts (people agree, argue, joke), everyday posts (power cuts, the convoy, the pothole named after the governor, floods, prices, escorts).
  - News: `toriNews` rewrites the year's log as a newsroom would (third person; the game's own notes like "Your adviser has flagged…" are dropped) with a mood: good, bad or neutral (neutral news no longer gets angry reactions).
  - Continuity: a promise made in a reply is stored with who it was made to; next year that person comes back quoting it, saying it was kept or still waiting (`c.back`).
- Replies: the reply box shows what the post is about and the fact from the record (`toriReplyContext`); each option says what it is (Honest / A promise: they will check next year / Not true: they will call it out). Everyday posts and news quote-tweets get their own replies. Reactions now come from the person you replied to, quoting your words back, then someone else piles in.

## Tori, round three: all eight fixes (21 Nov 2026)
Owner: "I still don't like Tori contents" → brainstorm → "all of them are solid fixes. Do all".
- **A. Posts written by Claude.** server/tori-ai.mjs (route POST /api/tori/feed). When Tori opens, the game sends the year's record (state, numbers, events in the third person; never the player's name) and gets back 14 posts in Nigerian Twitter voice, ~60% life and 40% about the record, with reply threads. Structured output (JSON schema), effort low, server-side refusal fallback on. Each post is checked (handle format, known portrait, no links, a blocklist of slurs and threats). One batch per career and year, kept on disk under DATA_DIR/tori-ai, and in the save (`stc.tori.ai`, this year only); at most 12 new batches an hour per address. Needs the Railway variable ANTHROPIC_API_KEY; without it (or on any failure) the game keeps its own posts. `/health` reports `toriAI`. The server now has one package (server/package.json: @anthropic-ai/sdk), installed in the Dockerfile. Model: TORI_AI_MODEL, default claude-opus-5-5.
- **B. Instant reactions.** `toriInstant`: events since you last opened Tori (`stc.tori.seen`) come back as "now" posts with a first reply. The Desk row says "N new posts about what you just did".
- **C. Six accounts you follow** (`toriFollowing`): a student (strike → class → graduation, or a visa if the strike drags on and you have not won them over), a trader (floods, prices, a rebuilt stall when you deliver), Aproko Desk (leaks from real scandals in your log), Iyaloje of Government (praise singer: exposed if you paid influencers, turns on you when salaries are owed), the journalist, Naija Meme HQ (memes with your face). Marked "Following"; replies move each one toward Fan or Critic (`stc.tori.fans`).
- **D. One big story** (`toriMainStory`): a card at the top of For you with a picture, the post count, why it is trending and three quote-posts.
- **E. Pictures** (`toriMedia`): photos by subject, a before/after for finished work, a meme card, a poll on your year (`toriPoll`, results from approval and heat), a press-conference clip after a press conference (`toriClip`).
- **F. Ordinary life** (`toriLife2`): football, a reality show, music, weddings, data, jollof, traffic, woven between the politics (about 60/40), with fictional celebrities; you can banter back (called out if salaries are owed).
- **G. Your voice and tools:** the New Media aide drafts posts in four tones (formal, Pidgin, witty, combative; `toneEffect`) and whispers before risky replies (`toriAide`); pin a post; delete one (the screenshot goes round, heat +5); block someone (they post it, heat +3); host a Space once a year (`toriSpace`: three live questions from the record).
- **H. The opposition's long game:** a named campaign hashtag (`toriCampaignTag`), a receipts thread in the run-up to an election quoting your own Tori promises and lies with the outcome (`toriReceipts`), and a reply to every post you make (`toriOppReply`).
- Tests: tests/e2e/tori-live.mjs (the big story, media, followed accounts, life, tones, pin/delete/block, Space, AI posts in the feed), tests/tori-ai.test.mjs (no key → the game's own posts).

## The Senate, enriched (21 Nov 2026)
Owner's brief: how being a senator really works (laws, budget, confirmations, committees, constituency projects, Section 68 defection), a recall under Section 69 that can succeed with a button to go home, the third-term amendment storyline with a legislative aide who runs the mail, and the best players elected Senate President as the game winds down. All people fictional; procedures real. Rules in game/systems/senate.js; screens in SenateCareer.
- **Your legislative aide** (`aideNotes`, named per career): the 📨 button lists the session's order paper, the recall's numbers, the lobby rumours about the third term, your court case, projects ready to commission, and whether you have been home.
- **Go home** (🏠 button, once a session; flight animation both ways): town hall, commission finished projects, visit the palaces (slows a petition), share "empowerment" items, and during a recall: a court injunction (freezes it a session) or paying agents to get signatures withdrawn (risky). A senator who went home loses half the usual support between sessions.
- **Recall, Section 69** (`recallStep`): below 35% at home a petition starts. Signatures grow with anger; organisers go to INEC at 58% of the register (a cushion, because some names never verify); INEC verifies at the polling units (BVAS); then the referendum, where yes must exceed half of the whole register. It succeeds when a district has really turned (about 22% support or below) and usually fails at verification above that. Each stage is a card with real numbers (the register is 400,000-700,000 per district). Recalled: the certificate goes to the Senate President, game over.
- **Confirmations** (`NOMINEES`, `screenChoice`): ministers, an ambassador, a judge, agency heads, each possibly with a flaw (contracts, a fake certificate, a loyalist, a financier, "take a bow"); confirm, grill or reject.
- **Section 68** (`defectCase`): after crossing the floor, the old party sues; claim a faction (₦300M, likely), ignore it, or go back. Losing ends the career ("Seat declared vacant").
- **The third-term amendment** (`TT_BEATS`, sessions 3-5): the Villa's list, Room 412 and the black bag, the live-TV debate, and the vote (73 of 109 needed). Exposing the bribe and speaking against it can kill it on the floor.
- **Senate President** (`spEligible`, `SP_BID_MOVES`, `spBid`): re-elected senators with a strong term (score ≥ 65, standing ≥ 55, corruption ≤ 35%) run for the chair of the new Senate: two moves (zoning, the Villa, the opposition caucus, your record, or dollars), then the vote. New ending "Senate President".
- Notebook pages: screen, defect_case, recall_steps, third_term, senate_president, home.
- Tests: tests/senate.test.mjs (recall succeeds at 15%, fails at 32%; injunction; third term killed and passed; screening; Senate President), tests/e2e/senate.mjs (aide, going home, screening, third term; the bot now avoids Tori and campaigns with rallies).

## Tori replies drafted for the post (21 Nov 2026)
Owner: "my replies are not fresh with respect to context."
- When the reply box opens, the game asks the server (POST /api/tori/replies, `makeToriReplies` in server/tori-ai.mjs) for 3-4 options written for that exact post from the year's record: honest, a specific promise, a tempting spin or denial (truth false when the record contradicts it), sometimes a light touch. Each carries the poster's own reaction and a callout. One draft per post, kept on disk; up to 60 drafts an hour per address; 12-second timeout. While it drafts: "Your aide is drafting replies to this post…". If it fails, the quick replies below are used.
- Quick replies (no AI) now answer the need, strike, contractor or project the post names rather than the first on the list, and the accounts you follow get their own: Aproko Desk (deny, probe, laugh it off), the praise singer (thanks, or disown the paid post), the meme page, the student (strike, graduation, leaving), the trader after a flood.
- `toriReplyReact` uses the drafted reaction when there is one.
- Every office (21 Nov 2026, owner: "do the same AI drafted replies for Senate Tori and all offices Tori"): the Senate, the LGA chairman and the ambassador's Tori (RoleTori) use the same drafted replies (`toriDraft`, shared with the governor and the President). Each sends its office's record (support, corruption, votes, what happened, the governor's favour, the posting, and so on) without the player's name; the player's own handle (which can carry the surname, e.g. @SenOkafor) is replaced by "@you" before anything leaves the game and put back in the options. The aide's prompt knows each office's powers. tests/e2e/role-tori.mjs stubs the server and checks the office, the redaction and the poster's reaction.

## The President's backing breaks a hostile Speaker (23 Nov 2026)
Owner: "If the president agrees to stand with me it puts me in majority back with one member over the speaker… If the president refuses then status quo continues."
- On the Aso Rock visit, "The President's backing at the party" now says what a yes would do while a hostile Speaker holds the House.
- Yes: the party whips members back, the House is yours by one (half the seats + 1), and the Speaker is no longer hostile (no yearly price, no block). The answer, the result card ("The House: Your majority, by one"), the log and the wiki say so.
- No: nothing changes; the answer adds "<Speaker> still holds the House."
- The Speaker's price letter now mentions this route.
- Test: tests/e2e/speaker-president.mjs (a yes run and a no run).

## "Open the Speaker's letter" opens it (23 Nov 2026)
Owner: "I clicked open the speakers letter and nothing happened." The button opened the mailbox without a letter, and the mailbox closes itself when no letter is chosen. `openSpeakerLetter()` now finds this year's `sc#leg_spprice_` letter (in the mailbox, inside a merged envelope, or held back for next year) and opens it. Test hook `SOP.policyTest()`; test tests/e2e/speaker-letter.mjs.

## The Speaker's building projects go through the projects screen, with his contractor (23 Nov 2026)
Owner: "it should open the project screen where I give it to a contractor… we'll use the speaker's pre-approved contractor, which increases corruption… You can refuse, but if you refuse, your bill will stay blocked."
- His asks with a building (`type` in SPEAKER_ASKS: township roads, the hospital, the university campus) now read "Build it: …" with the real contract sum. Tapping it makes the project (in an LGA of the state, sized so his firm's contract comes near his ask, budget = that contract sum) and opens procurement.
- Procurement for a Speaker's project offers only his firm, Mace & Gavel Works Ltd (projects.js id "gavel", `speakerFirm`, never in an open tender): "Award" starts the work, adds 3% corruption, and wins the House this year (his ask marked done; the last ask ends his hostility). "Refuse his contractor" removes the project, sets speakerRefused: your bills stay blocked this year. "Later" leaves it waiting on the projects screen.
- Asks with no building (autonomy, empowerment, the Assembly complex) stay one-tap "Fund it".
- Test: tests/e2e/speaker-project.mjs (award and refuse); speaker-hostile.mjs now uses the empowerment ask.

## Small works go through the contractors; more faces on the way (23 Nov 2026)
Owner: "Let projects needing contractors go through contractors. We have many click and click… Lovable will generate images for these mini projects as well as photos for commissioners, ministers and governors etc: we are reusing many."
- `SYS.WORKS` (projects.js): 14 small-works types (road patching, potholes, borehole, hand pumps, drains, school roof, market lights, streetlights, clinic renovation, erosion control, flood drainage, rebuilding a town, rebuilding a market, grazing reserve). They are readable in UNIT/TYPE_SECTOR but not listed (not offered as project kinds).
- `startWorks(w)` (jsx): the job becomes a one-year project at its price (status pending_procurement) and opens the tender with the usual bidders. Nothing is paid until it is built; the bank pays at the year's end. When it is finished, `projDelivered` applies what it promised (fx and the place's mood) times how well the contractor did it, with a "Finished: …" pop-up.
- Routed through it: the neighbourhood jobs on the map (patch a road, a borehole, the market lights, a school roof; "Visit and listen" stays one tap), the governor's quick wins (streetlights, clinic, drains, hand pumps, potholes; desks stay one tap) and the building choices in the state crisis stories (11 options tagged `works:` in statestories.js). The President's versions are unchanged.
- Pictures: public/art/works/ (stand-ins until they arrive). Faces: when public/art/people/official-m-01.webp exists, commissioners, ministers and neighbouring governors are drawn from 16 + 6 new portraits (`peopleArt`). Brief: docs/LOVABLE-WORKS-PEOPLE.md.
- Test: tests/e2e/works.mjs.

## The guide is findable (23 Nov 2026)
/wiki was already live and linked from the home page. Added /robots.txt and /sitemap.xml (home, /play and every guide page) in server/vatar-server.mjs so search engines find it.

## Lovable's small works and faces installed (23 Nov 2026)
14 pictures in public/art/works/ (resized to 1280×720) and 66 portraits in public/art/people/ (512×640, transparent), 4 MB in all instead of 21 MB. Commissioners, ministers and neighbouring governors now draw from the new faces (checked in the cabinet: eight different faces, nothing broken). Small works show their own picture on the tender, the "contract signed" screen and the "Finished" pop-up.

## Gemini films: housing estate and industrial park (23 Nov 2026)
public/art/reels/housing.mp4 and industrial.mp4 (960×540, no sound, about 1 MB each); listed in REELS. They play when a housing estate or an industrial park is finished.

## The House remembers (23 Nov 2026)
Owner: "when you're re-elected the Speaker will also be re-elected… the way you managed the House in your first term will determine the kind of Speaker they elect… the House can throne a friendly Speaker in your second or third year." Answers: a hostile Speaker blocks AND impeaches at the slightest approval dip; a Speaker is removed at most once a term; two Speakers is in.
- Rules (legislature.js): `HOUSE_NOTES`/`houseNote` (the House's record of you: promises kept or broken, the Speaker's price met or refused, his contractor, constituency projects, shared appointments, going over their heads, the Assembly paid late), `houseKind` (loyalist, dealer, reformer, avenger, godfather's man), `newHouseLoyal`, `speakerRace2`, `speakerImpeaches`, `speakerPlot` + `PLOT_WHY` + `PLOT_MOVES` + `plotOdds`, `splitRuling`. Unit tests: tests/house-memory.test.mjs.
- Second term (year 5): a new House is sworn in (your re-election margin brings your members back; a tribunal win thins them), and its Speaker race ("leg_speaker2"): the old Speaker against the House's own choice, by your first-term record. A hostile winner takes the House.
- A hostile Speaker (either term) moves to impeach at year end when approval is below last year's (and under 62%), unless his price was met that year. The impeachment screen says so.
- Years 2–3 of each term, at most once a term: a plot to remove a friendly Speaker when the members have reasons (late money, rubber-stamping while unpopular, a broken godfather, a scandal, succession, zoning, his own ambition). Seven ways to answer; if he falls, his replacement depends on your record. A failed court order can leave two Speakers: the House is frozen (no new programmes) until the court rules the next year, or you settle.
- Fixed on the way: after a trip, the quiet answering ("sop-silent") stayed on if the year ended during it, hiding every overlay that followed (the impeachment screen among them).
- Guide: "The Speaker" section and two quick answers. Browser test: tests/e2e/house-memory.mjs (race, plot, imp, split); test switch SOP_TEST.plotNow.

## Gemini film: irrigation (23 Nov 2026)
public/art/reels/irrigation.mp4 (960×540, no sound); REELS.irrigation, and REEL_BY_POLICY sends the Irrigation Network and the Dry-Season Irrigation Scheme to it instead of the dam film (no lights-on overlay for them).

## Rural Electrification plays the village film (25 Nov 2026)
Owner: the video for rural electrification was not the right one. REEL_BY_POLICY.rural_elec = "dam": the village whose street lamps come on (dam.mp4), not the town and its market (power.mp4). Power plants, solar farms and gas keep power.mp4.

## Transport: state rail is a metro, Bus Terminals, and the transport films wanted (25 Nov 2026)
Owner: "we need videos for the rail, and a new programme called Bus Terminals… for the presidency it is interstate; for a state it could be intra-state rail or metro."
- New project kinds (projects.js): `metro` (light rail / metro line, km) and `busterminal` (bus terminal; the President's is an "Interstate bus terminal"). A governor's Intra-State Rail Line now builds a metro, not a road.
- New programmes: "Modern Bus Terminals" (governor, ₦1.5B, 3 terminals, fixes traffic) and "Interstate bus terminals in every zone" (President, f_bus_terminals, also fixes traffic).
- The law: railways moved to the Concurrent List in 2023, so a governor's "railway" is now read as their own light rail or metro; only "standard gauge" is refused.
- Films: rail.mp4, metro.mp4, busterminal.mp4 and interstatebus.mp4 (REEL_BY_POLICY.f_bus_terminals) are briefed in docs/GEMINI-REELS.md.

## The President's two chambers (25 Nov 2026)
Owner: "for the presidency, the same potential crisis, except the President deals with the House and the Senate separately… they will elect a Senate President and a House of Reps Speaker."
- Rules: game/systems/nass.js (`CHAMBERS` sen/reps, `chamberLoyal`, `biasFor`, `nassBlocks`, `nassHostile`, `nassImpeaches`) and a new Section 143 trigger in impeach.js, `assembly` ("Both chambers turn on the President").
- In the presidency (jsx, `NAT` block before the living House), for each chamber, in stc.nass[ch]:
  - an election of its presiding officer at the start of each term (the second shaped by the first-term record, as for a governor);
  - a hostile presiding officer's yearly price (fund his asks, committee chairs and contracts, or refuse); while it is unmet, new programmes are blocked ("The Senate will not fund it");
  - a plot against a friendly one once a term (years 2–3), with the same moves, the party and the governors standing in for Abuja;
  - a split chamber with two presiding officers until the court rules the next year.
- Impeachment needs both chambers: both hostile with no deal last year, and approval down over the year (stc.appPrev → stc.appMark), opens the Senate investigation. One hostile chamber only passes a motion of condemnation.
- The Senate President's name and mood feed the existing Senate character (stc.pres.npcs.nass).
- Guide: one quick answer. Browser test: tests/e2e/nass-president.mjs (elections, block, impeachment); test switch SOP_TEST.assemblyDip.

## The Commander-in-Chief, the one House, and no repeated reforms (25 Nov 2026)
Owner: "the House of Assembly doesn't have two houses at the state level… I see places where the governor directs a military rescue, that is impossible… so many repetitive tasks everywhere. Treasury Single Account, e-contract etc."
- One House: no governor screen speaks of two chambers. Fixed on the way: a governor's veto can now be overridden by two-thirds of the House of Assembly (S.100(5)); before, only the President's could. The President's budget button said "Send to the House of Assembly"; it now says the National Assembly.
- Only the President commands the forces (S.218): every governor option that ordered the army, special forces or the Joint Task Force now asks the President (the flow-station and school-kidnap crises, the kidnapping dilemma, the four project-site crises in chains.js, the daily dilemma, the kidnap storyline's army operation). The President's own options are unchanged.
- Reforms done once: FAAC-day leak fixes stay for good and their running cost is taken automatically (no yearly upkeep choice, no wearing out). The same reform anywhere counts: the TSA or payroll audit as revenue reforms, Digitize Civil Service, the Digital Governance Platform and IPPIS close the matching leak, and closing a leak marks the matching revenue reform done. With nothing left to fix, FAAC day is a line in the year's news, not a card.

## Year one runs the inherited budget; japa easier; rail and metro films (25 Nov 2026)
Owner: "there shouldn't be a first budget submitted: either finish the budget your predecessor left, and next year you submit yours. You can make amendments to the budget too… not a lesson, too many technical words… the President inherits one too."
- game/systems/inherited.js: `PREDECESSORS` (an election-year budget, a big spender's, a hopeful one), `predecessorBudget(seed, nat)`, `movedOf`, `SUPP_LIMIT` = 20, `suppOk`.
- Year one (governor and President): the budget screen opens on "Your predecessor's budget is already law", in plain words (what kind of budget it is, three bars). "Keep it as it is" takes it and goes straight on, with no vote. "Change part of it" opens the usual budget with a limit of 20 of every 100 naira moved (shown as "Moved so far"), and "Send the changes to the House of Assembly / National Assembly" goes to the vote as before. Your own full budget starts in year two. The adviser's line and the Desk step say the same.
- Japa: a governor's request to the President now needs 50/100 standing with Abuja (was 55); the President's request abroad needs 51/100 (was 55).
- Films: rail.mp4 (the President's railway) and metro.mp4 (a state's light rail). Both had letterbox bars in their first seconds, so they are cropped slightly and scaled back to 960×540.
- Tests: tests/inherited.test.mjs; tests/e2e/inherited-budget.mjs. The test bot keeps the inherited budget (lib.mjs PRIO).
- Film: busterminal.mp4 (the state's Modern Bus Terminals; also the President's until interstatebus.mp4 arrives).

## The biography reads as history, not a log (25 Nov 2026)
Owner's brief: "the biography generator must stop concatenating event-log lines and start rendering events through prose, with one name per concept and a consistency check before the text is written."
- game/systems/prose.js: `byDoing(label)` ("Pay the whole fund: ₦368.3B" → "paying the whole fund (₦368.3B)"), `didOf(label)`, `toPast(headline)` ("Bandits have kidnapped" → "Bandits kidnapped"), and `proseOf(line)`, the last clean-up:
  - a choice label after a colon becomes "by doing", or a second sentence when the first part happened *to* the governor;
  - money after a colon goes in brackets;
  - no "Hon. Hon." and no "Nigeria, Nigeria";
  - "left X for later" becomes "postponed X".
- The record's producers now write prose: strikes ended ("…by paying…"), project-site crises (past tense, no choice label), the President's front-page crises ("{He} responded by…"), the coup response, recovery plans, state visits, the economy brief, and the ICPC/EFCC line ("Asked the ICPC to investigate Works Commissioner X over a payment irregularity").
- wiki.js `writeBio`:
  - Every record line goes through toPast and proseOf, with {He}/{his} filled in; old saves' lines are cleaned too.
  - One vocabulary per office (`V`): the President's page says presidential election, geopolitical zones (of six), Federal Executive Council, National Assembly, independent revenue, the federal debt, "Presidents Nigeria has had", sworn in at Eagle Square, the 17th President. It has no state slogan, and he was born in his home state, Nigeria.
  - The lead sums up; the margin and the flagship's targets are told once, in their sections. The inherited debt is told once (fiscal section).
  - A new theme, "Accountability and corruption".
  - A consistency pass: no sentence twice on the page, no "one of its one"; a debt of nothing reads "paid off" / "none"; a met target beside no finished project is explained.
- Tests: tests/bio-prose.test.mjs (the brief's own broken examples in, history out; the President's words).
- Checked with a real two-year game (the bot to year 4, then the biography read in full). Two more fixes came from it: the oath is taken in the state capital (wiki.js `STATE_CAPITALS`; the game had no capitals), and a recovery plan is "a three-step recovery plan for the Ministry of X", not its steps' labels.

## The biography tells the fight with the House and the war (25 Nov 2026)
Owner: "The biography doesn't chronicle the skirmish with the House or National Assembly. It doesn't even account for the war time actions."
- The record (scWiki) has two new sections:
  - "Legislature" (22 places): both Speaker races, the price paid, refused or dealt for, the plot and its outcome, the split and the court's ruling, the Speaker's impeachment move, surviving impeachment, a veto overridden, the President's backing, and the Speaker's contractor. The President's two chambers (election, price, plot, split, ruling) are recorded the same way.
  - "War": every war decision, each mission and whether it succeeded, the coup, the resolution and the peace.
- writeBio:
  - New sections "Relations with the House of Assembly" / "Relations with the National Assembly" and "The war with Bakunda" (or Kasongo/Angova/Saharia), each told in order and not capped at four. Missions are summed up ("ordered two military missions; one succeeded and one failed").
  - Older saves' lines are found by what they say.
  - The lead names "a running battle with the House/National Assembly" and "the war with X".
  - Lines no longer carry their own year beside the biography's date, and {him} is filled in.
- Test: tests/bio-prose.test.mjs (order, both sections, the lead).

## Plain words: no more "dearer" (25 Nov 2026)
- "Dearer" and "dear" (British for "more expensive") are gone. They now say "costs more", "costlier" or "costly".
- Project option chips now say "10% more" or "5% less" instead of "10% dearer" or "5% cheaper".
- Two governor options no longer name the army: "Police and civil defence escort", and "The police and the civil defence" for the pipeline. Only the President commands the forces.

## The election-petition letter reads as a whole letter (25 Nov 2026)
- The letter used to show only "Their claim: … Your margin: …%." and was signed by the Special Adviser.
- It now comes from the Attorney-General (Ministry of Justice). It says who went to court, against what, and what they ask; gives the claim in plain words and the margin as a sentence; says what losing means at this court; and asks how to defend the case.
- At the appeal stages it says who lost below and which court has the appeal.
- Test: tests/e2e/petition-letter.mjs.

## The agenda letter, and no repeated lines in any letter (25 Nov 2026)
- The agenda letter said "This year's share is due. This year's share of your promise is due." It now reads as one letter: the promise, this year's part (for example "500 community guards trained and equipped in Abeokuta North, Abeokuta South and nearby councils, with 19 patrol vans"), the cost, and the question.
- Every letter: the one-line preview from the mailbox is added under the body only when it says something new (fewer than half its words are already in the body). It was added whenever the exact wording differed, which repeated the same point in other words.
- This year's part never names one town twice: when a district has a single council, the second town comes from a neighbouring district.
- Test: tests/e2e/agenda-letter.mjs.

## The economic letter reads as a whole letter (25 Nov 2026)
- The letter said "Your Excellency," twice, was cut after two sentences, and never said what the plan was.
- The Special Adviser's yearly economic letter now shows in full, from the Adviser's office. The export letter says what can be sold abroad and why, and what the State Economic Council would do if called.
- No letter says "Your Excellency," twice: a greeting at the start of a text is dropped, because the letter already has one.
- Test: tests/e2e/econ-letter.mjs.

## The Economic Council's trade-policy chip says what it means (25 Nov 2026)
- The chip "Abuja's policy hurts/helps" read as if your choice hurt Abuja. It means the opposite: the President's trade policy changes what your plan earns. It now says "Abuja's trade policy: −15% earnings" (or +15%).
- The Council's question says so too: "The President's trade policy is not yours to set, but it raises or lowers what each plan earns."
- "Fishing grounds" appears only for a state that exports seafood.
- The raw-export plan no longer says "you earn from the first year" next to a chip saying "Earns from next year".
- tests/e2e/econ-letter.mjs goes on through the inherited-debt question into the Council and checks these.

## Every letter reads as a letter (25 Nov 2026)
- Owner: "This letter makes no sense. Remember what Perplexity's guide was this morning." The guide asks for whole sentences, each fact once, and no fragments glued together.
- The cause, for every letter: a matter's letter showed only the first two sentences of its card, and the stakes never reached the letter.
- Now a letter has the whole matter: the brief, then what is at stake, in whole sentences, each sentence once, up to about 85 words.
- The Speaker race letter now says what is happening (the new House elects its Speaker this week, and the Speaker decides which bills reach the floor), who is standing and what each means, what is at stake, and asks "Whom do you back?". Its results no longer assume the Speaker is a man.
- Two Head of Service letters ended without a full stop. Fixed.
- Test: tests/e2e/letters-read.mjs plays two years, reads every letter that arrives, and checks for one greeting, each sentence once and whole sentences. It also checks the Speaker letter word for word.

## Commissioners on Tori show their faces (25 Nov 2026)
- Owner: "Where are their photos?" The 66 new faces live in art/people/, but Tori (and the recovery-plan cards) looked for them in art/characters/, so commissioners and ministers showed a blank silhouette.
- Tori and the scene pictures now accept either folder.
- A commissioner with a project at under 5% posts "Work starts at X this week" instead of boasting of "0% done".
- Test: tests/e2e/tori-faces.mjs checks that every picture in the feed loads and that commissioners use their own faces.

## Every place raises its own problems (25 Nov 2026)
- Owner: "As a governor when I tour a local government it should be variations of problems unique to that particular LGA in real-life Nigeria… whether I am meeting the council chairman or the people via town hall. Same for the President."
- **game/systems/placeissues.js** with **game/systems/places/a–f.js**: all 774 local governments, each with two or three issues (1,738 in all). Each issue is "kind|title|what they say".
  - Many are named and real: Chibok's school and the kidnapped girls, Aba South's Ariaria floods and shoemakers, Apapa's port trucks, Kantin Kwari, the Tiga and Watari dams, the Falgore forest, Ogoni, Baga, Makoko, Ajaokuta, Mambilla.
  - Lesser-known councils get issues true to their area (bandits in Zamfara, gullies in Anambra, the Niger floods in Kogi). Any short line shared by more than one place is retold locally, using the council's name, the state's own crops and a problem chosen for that place. So no two councils say the same thing, and Aba never hears about fertiliser.
- **Who you meet decides what comes first**: the council chairman, a town hall, or (new) the palace. Each later visit to the same council moves on to its next issue.
- The issue becomes the Desk need, with its own title and words; the need's kind decides which programmes fix it.
- **The President**: places/states.js gives each of the 37 states its own issue for a town hall (the people), the royal fathers, and the troops and the displaced.
- Tests: tests/place-issues.test.mjs (all 774 councils covered, no repeated words, Chibok is not Aba, audiences differ, all 37 states); tests/e2e/tours.mjs checks that the chairman raises his council's own issue and that Ebonyi's town hall raises Ebonyi's.
- Note: written from what is known and reported about each place, not from fieldwork. The best-known councils have the most detail; any state can be deepened with more research.

## The budget letter reads as a whole letter (25 Nov 2026)
- It said only "Every ministry's share, for you to set and send to the House."
- It now says the budget is drafted, or that Finance drafted it alone and some bids are padded. It gives what money is expected this year (Abuja's allocation plus the state's own taxes and fees, or the Federation Account and taxes for a President), says all the ministries have sent their bids, says you decide the shares and send the bill to the House of Assembly (or the National Assembly), and that nothing new can be paid for until it passes. It asks whether you will set it yourself or leave it to the Chief of Staff.
- tests/e2e/letters-read.mjs checks it whenever it arrives.

## A court order really stops the work, in plain words (25 Nov 2026)
- Owner: "if I comply and the court strikes down the project… the project is still going on, which means this is for fancy??? Also it still reads like raw strings."
- Obeying the court (or losing the quick appeal) now stops the programme and closes every site it started (courtStop: the sites are abandoned and marked courtStopped). It used to drop only the programme, so its building work went on.
- The case now reads as a story: "A civil society group has sued to stop the Build Ultramodern Classroom Blocks, saying the law was not followed. The High Court has ordered the work to stop until the case is heard."
- The four choices are in plain words, with no "Media +5" or "judiciary trust +8":
  - Obey the court: say what stops, and how many sites.
  - Ask the Court of Appeal for a quick hearing: ₦0.5B, about 6 times in 10 the work goes on, otherwise it stops and the damage is double.
  - Appeal, and buy a year.
  - Ignore the court: the work goes on, but S.287 says court orders must be obeyed.
- The results say what happened in the same words.
- Test: tests/e2e/court-stop.mjs (a programme with two sites under way; obey; both sites close and the programme leaves the list).

## The letter asking for a top civil servant reads as a letter (25 Nov 2026)
- It said: "The commissioners' requests will go to them. Bola Adekunle has a recommendation."
- It now says the civil service has no head; what the Head of Service (shown as "top civil servant") does: staff, promotions, transfers and discipline for every commissioner, and a yearly report on every ministry; that until one is appointed those requests land on your desk and nobody checks the ministries; that the Special Adviser has a candidate, but the choice is yours. It ends with "Will you choose one now?"
- tests/e2e/letters-read.mjs checks it.

## The FAAC-day leak letter reads as a letter (25 Nov 2026)
- It said: "Padded contracts: ₦0.3B. Money parked in private bank accounts: ₦0.2B. Levies collected in cash, never banked: ₦0.2B."
- It now says how much came from Abuja this year, and how much was lost before it reached the ministries and the workers (amount and %) and to what, in one sentence. It gives last year's figure, names the biggest hole and the reform that stops it (its cost now and its running cost a year), then asks "Do we fix it?". The President's version names the Federation Account and the federal leaks.
- tests/e2e/letters-audit.mjs plays long games, as a governor and as a President, and writes every letter that arrives to a file, flagging short, list-like or cut-off letters. It is used to sweep every kind of letter.

## The petitioner answers the court on Tori (25 Nov 2026)
- Owner: "The Supreme Court dismissed his petition but I checked the opposition and I didn't see him tweet about it saying he won't give up fighting for the people and will be back."
- The petition now remembers when and where it was last decided (at, court, won, final, quit), and Tori's context carries this year's ruling (c.court).
- The petitioner posts, at the top of the Opposition tab:
  - after losing at the Supreme Court: he accepts the judgment for the sake of peace, says the fight was about the salaries, roads and schools, says he will watch every naira, and promises "in four years we will be back";
  - after losing at a lower court: "We are going to the next court";
  - after withdrawing: why, and "We will be back";
  - when the governor loses: he celebrates.
- The governor's own draft after a court win no longer says "That is what we promised Borno". It thanks the people, extends a hand to the opponent, and turns back to the work.
- Test: tests/tori-court.test.mjs.

## The Aso Rock refund shows up, and is worth having (25 Nov 2026)
- Owner: "If I go for a refund and it's granted I don't see it reflect. I should see that ₦5B has been paid into our treasury, or ₦3B."
- A granted refund is now about a fifth of a year's revenue, from ₦2B to ₦6B (it was 8%, often about ₦1B).
- The President names the sum ("₦3.4B is paid into the state's account today"). The result card is titled "₦3.4B is in the Treasury", coins fall, and a row shows the Treasury before → after. The record line names the amount too.
- Test: tests/visits.test.mjs.

## The President minds your trade plan (25 Nov 2026)
- Owner: "Build it" (a plan that cuts against Abuja's policy annoys the President; border markets that smuggle past his ban turn him against you).
- SYS.fedFriction(plan, stance, border):
  - A plan Abuja's policy hurts goes against the President: −4 standing with Abuja when you choose it, then −1 every year.
  - A plan in step with his policy: +2.
  - A targeted policy minds nothing.
- The Council shows it before you choose: the plan's note says why ("Abuja opened the borders to make trade cheap; raw exports through middlemen are the old way it wants to end."), and a chip reads "The President: annoyed (−4)" or "pleased (+2)". The result card and the record say it too.
- A border state under the President's import ban: goods are smuggled through its markets, costing −2 standing a year. The first year, a letter from the Presidency asks you to act:
  - Close the border markets to smuggled goods: ₦0.5B, approval −2, the President +4, and the yearly loss ends.
  - Look away: approval +1, and −2 a year goes on.
- Each year's notes say why Abuja is unhappy.
- Tests: tests/trade-friction.test.mjs; tests/e2e/econ-letter.mjs checks the President's chip on the Council.

## Things bought are not built (25 Nov 2026)
- Owner: "How can patrol vehicles be under construction?"
- SYS.BUY: patrol vehicles and CCTV are purchases.
  - Their stages read "On order → Delivered → On patrol" for vehicles, and "Being installed → Installed → Watching" for cameras.
  - The project card says "On order", "Waiting for a supplier", or "Delivered, not on patrol".
  - The progress tile reads "Delivered 35%", and the status line reads "40 new patrol vehicles is on order: the vehicles are being built at the factory and shipped."
  - The picture is the police, not a building site (a proper patrol-fleet picture is still wanted from Lovable).
- The Speaker's "Buy 40 new patrol vehicles" now goes to the security ministry, not Transport.
- Test: tests/projects.test.mjs.

## The letter sweep (25 Nov 2026)
- tests/e2e/letters-audit.mjs played three governor games and two President games (206 letters). Twelve kinds of letter were too short to say what was being asked, for example:
  - "Students are at home. Our hostels are locked…";
  - "An invitation to UAE. UAE sovereign wealth fund exploring…";
  - the junta letters.
- Fixes:
  - No letter is cut to its first two sentences any more: every letter's text is shown whole, each sentence once, up to about 85 words.
  - A short letter ends with its real choices in a sentence: "You can back Hon. A; back Hon. B; or stay out of it."
  - Investor letters say what they want (land, licences, the state's backing) and ask "Will you hear them?".
  - Court letters say the court wants the state's answer: fight the case (and appeal if you lose) or comply.
  - Invitations say who invites you, why, and the trade-off of going yourself or sending a delegation.
  - The Head of Service's yearly brief says what it contains (the cabinet report, failing commissioners, requests already decided, anti-graft findings) and what to do: read it, and reverse anything before you sign.

## An answered letter does not come back (25 Nov 2026)
- Owner: "This is the third time I am asking the President for the same army for the same site."
- Cause: letters held back by the yearly mail cap were put on a carry list (scCarry) that was never emptied, so every carried letter returned every year, even after you answered it.
- The carry list now empties when its letters are put back in the pile at the year's turn; a letter still unanswered is carried again, and an answered one is gone for good.
- Test: tests/e2e/letters-no-repeat.mjs plays three years and checks that no letter appears in the mailbox in more than two years. The mail and mail-cap tests still pass. A test hook, SOP.carryNow(), shows the carry list.

## Soldiers on a site count with the banks (25 Nov 2026)
- Owner: "Despite the fact that I've asked the President for the army three times, still…": the bank suspended a tranche for "insecurity around the site".
- The lender judged insecurity across the whole state (Borno always counts as insecure) and ignored the soldiers guarding the site.
- Now, when a site crisis ends with soldiers guarding it, the state remembers (stc.armyAt, by place and by programme). The banks treat that council's sites, and the programme's own projects, as safe.
- The suspension letter lists soldiers guarding the site as one way to get the money released.
- Test: tests/e2e/finance.mjs case 3a (the same insecure state with soldiers on the site brings the ordinary tranche letter, not a suspension).
- tests/e2e/finance.mjs's two picture checks (the signing scene, the boardroom scene) have failed since the mailbox redesign, which shows the letter instead of a scene. They were not caused by this change.
- The second letter sweep (two governor games, one President game, 122 letters) flagged one letter: a court letter whose case was not loaded yet. Its fallback now says what the case is and what you can do.

## No letter speaks of its own sender in the third person (25 Nov 2026)
- Owner: "How can Bola Adekunle refer to herself in the third person?" The Head of Service letter, signed by her, said "Bola Adekunle has a candidate to recommend". It now says "I have a candidate to recommend".
- The same slip, found in the sweep's letters:
  - the junta letters were signed "Gen. Voko" but reported what "General Voko" did. They are now from the Chief of Army Staff;
  - the feud letters about the deputy were signed by the deputy. They are now from the Special Adviser;
  - invitations said "The President of the Pan-African Development Fund of Pan-African Development Fund… has invited you". They now speak as the sender: "I write to invite you to Abidjan… I would be honoured to receive you yourself, though a delegation of your officials is welcome."
- tests/e2e/letters-read.mjs now flags any letter whose body names its own sender.

## The President's bus terminal film; pictures asked of Lovable (25 Nov 2026)
- interstatebus.mp4 (Gemini) is installed: the President's interstate terminals now play their own film; a state's town terminals keep busterminal.mp4. Every film asked for is now in.
- docs/LOVABLE-BUSES-BUYS.md asks Lovable for four pictures: the two bus terminal programmes (the only programmes without a picture), the patrol fleet, and cameras going up.
- The game checks for each file (SEAT.got) and uses it as soon as it is there.
- 25 Nov 2026, later: Lovable delivered all four pictures (resized to 1280×720). They are now part of the game: the two bus terminal programmes have their pictures, and patrol vehicles and cameras show the patrol fleet and the cameras going up instead of the police stand-in. tests/art-usage.test.mjs counts the new federal picture; tests/projects.test.mjs checks the purchase pictures exist.

## Sport and stadiums (25 Nov 2026)
- Owner: "No one ever has need for a stadium… the President should receive the FIFA or CAF president, rotating per game… for the governor, a request from the youth leader of the State Youth Assembly… and the commissioner, after he is appointed, says they need two mini-stadia… Tori has to be buzzing… if the stadium isn't ready: both [rush it, or CAF moves the match]… a hostile Speaker, Speaker of the Reps or Senate can scuttle a project… if you already have the commissioner, all they ask for is the mini-stadia… make sure you don't need any new icon or veto stamp."
- **A sports need** (NEED_TYPES and FED_NEEDS): a stadium now answers it (PROJ_NEED stadium → sports), so building one wins the approval of the place that asked.
- **The governor** (years 1–3, once):
  - Without a Sports & Youth commissioner: the Speaker of the State Youth Assembly asks for a voice. Yes opens the new ministry, to choose its commissioner. No costs approval and leaves a sports need on the Desk.
  - The new commissioner's first memo asks for two mini-stadia (about 5,000 seats each) in the capital's council and one in another zone. With a commissioner already in place, the Youth Assembly asks for the mini-stadia straight away.
  - Choices: build two, build one, or not this year. A yes leaves sports needs and opens the contractor screen for the first.
  - A hostile Speaker holds the purse. Asking the House is scuttled; giving his firm a contract gets the money (corruption +3); or wait.
- **The President** (year 2, once):
  - FIFA or CAF (SYS.fixtureFor rotates between a World Cup qualifier, an AFCON qualifier, the Women's AFCON, the Under-17 World Cup and CHAN) offers Nigeria a home match next year, but no stadium passes inspection.
  - Choices: renovate Abuja (one year), rebuild Lagos's derelict National Stadium (two years, so not ready in time), upgrade Uyo's with the Akwa Ibom governor (one year, South-South goodwill), or play abroad (approval −4).
  - A hostile Senate President or Speaker of the House blocks the money.
- **Match day**:
  - If the stadium is delivered, the match is hosted: approval +5 and a full-house front page.
  - If not, FIFA or CAF writes again. Rush it (half again the cost; a 35% chance a stand cracks), or let them move the match abroad (approval −6, a front page of humiliation).
  - With a hostile chamber: asking for the money fails, or you pay the leadership's price (corruption +3) and rush.
- **Tori buzzes** at each step (SYS.sportsBuzz, shown at the top of the feed as c.buzz): sports journalists, fans, the Youth Assembly, a footballer.
- No new art: existing portraits and rooms; FIFA and CAF are named, their people are not.
- Tests: tests/sports.test.mjs; tests/e2e/sports.mjs.
- Fix (same day): Tori posts queued while the year turned were overwritten when the year's record was saved, so the feed never buzzed. They now go straight into the year's record (buzzNow). tests/e2e/sports.mjs now watches for the letters during play, because its autoplay can hand them to the Chief of Staff before the end.

## The state's club in Africa; sport's pictures and film asked for (25 Nov 2026)
- Owner: "build the state football club CAF one too, and where are the Lovable images and Gemini".
- **The governor, year 3, once:** the state's own club (SYS.clubOf: the real state-owned clubs, for example Enyimba, Kano Pillars, El-Kanemi Warriors; "<State> United" where none is known) qualifies for the CAF Champions League or Confederation Cup, but CAF will not approve its ground.
  - Upgrade the stadium in the capital's council: one year, through a contractor, ready if signed now.
  - Play home matches in another state: approval −2.
  - Withdraw: approval −4, CAF fines the club, front page.
  - A hostile Speaker scuttles the money.
- **Match day the year after:** the ground is finished, so a full house (approval +3); or not, so CAF moves the match out of the state (approval −3).
- Tori buzzes at each step (SYS.clubBuzz): the sports desk and the club's supporters.
- **Art:**
  - docs/LOVABLE-SPORTS.md asks for six pictures (a derelict national stadium, a full house at night, a cracked stand, a community mini-stadium, the Youth Assembly sitting, a football official's portrait).
  - docs/GEMINI-REELS.md asks for the stadium film (stadium.mp4).
  - The game checks for each file (SEAT.got, sportArt/sportImg) and uses it as soon as it is there; the film joins SYS.REELS when it arrives.
- Sport's letters (the Youth Assembly, the commissioner's memo, FIFA/CAF, the club's CAF letter) now have high priority in the mailbox, so the yearly cap never holds them back.
- 25 Nov 2026, later: Lovable delivered all six sport pictures. They are installed (scenes at 1280×720, the portrait at 512×640) and in use: the derelict stadium on the FIFA/CAF and club letters and on a front page when a match is moved, the full house and the cracked stand on match-day front pages, the mini-stadium on the mini-stadia letters, the Youth Assembly on its letter, and the football official's face on FIFA and CAF letters. The stadium film is still awaited from Gemini.
- FIFA gets its own face: docs/LOVABLE-SPORTS.md asks Lovable for characters/fifa-official.webp (a white European official). FIFA's letters use it as soon as it arrives; CAF keeps football-official.webp. docs/GEMINI-REELS.md now also asks for ministadium.mp4, which plays for stadiums of up to 10,000 seats once it arrives; stadium.mp4 plays for the big ones.
- Gemini delivered stadium.mp4 (the floodlit national stadium) and ministadium.mp4 (the town ground, children at the fence). Both are installed and listed in SYS.REELS. A stadium of up to 10,000 seats plays the mini-stadium film (SYS.REEL_SMALL). The FIFA portrait came only as a picture in the chat, not as a file; it is still to be installed.

## The court names the project; a stopped project's loan falls due (25 Nov 2026)
- Owner: "Which road? Normally I name all my 500km road projects… if I named it Ikwo Road it should appear as such. Then make sure that if the court says the project should be stopped it's stopped, and the syndicates or banks send a letter asking for repayment; otherwise they escalate to the Federal Government and have the international community force payment, so you pay back what they have spent plus interest."
- **The court names the project:** a policy injunction now names one of your live projects by the name you gave it ("The court halts the Ikwo Road… in Ikwo"), and obeying stops that project only. A programme with no project of its own is stopped whole, as before.
- **The loan falls due** (SYS.recallTerms, RECALL_PENALTY, RESTRUCTURE_X, recallEscalation). If the stopped project was on a loan, its lender writes the next year: "The court stopped Ikwo Road: repay what was drawn", giving what was drawn and the interest. You can:
  - **repay now:** the loan closes and debt falls;
  - **restructure:** half now and half next year, 20% more in all;
  - **refuse:** approval +1 now.
- **If you refuse, it is taken anyway the next year, with a 25% penalty:**
  - a governor's lender goes to the Federal Ministry of Finance, which deducts it from the state's FAAC allocation under the loan's standing payment order (standing with Abuja −6);
  - a President's creditors win an order abroad freezing Nigerian accounts, or the World Bank and AfDB suspend every other loan until it is paid (approval −4).
  - There is a front page and an entry in the record.
- Test: tests/e2e/court-loan.mjs (a named road on a bank loan; the court halts it by name; obeying stops it and its loan falls due; the bank writes the next year asking for ₦0.6B plus interest).
- Fix (same day): the President's FIFA/CAF letter, and the bank's letter for a stopped project, were handed to the Chief of Staff in busy years (the yearly cap keeps the most important matters, and the war letters outrank the rest). Sport's invitations and a loan falling due are now in the "always yours" class with court cases (WAR). The test switch for a named road no longer needs a programme running.

## 25 Nov 2026: the loan letter arrives, and a crash fixed
- With no ministries yet, pressing "Later" on "Convene your ministries first" crashed the game ("Something went wrong"). Fixed: the cabinet check now skips when there are no ministries.
- The bank's repayment letter shows small sums in millions ("You drew ₦150M; with ₦33M of interest, ₦183M is owed now"), not "₦0 of interest". The money taken is exact to the million.
- Browser tests: court-loan.mjs and sports.mjs pass in full.

## 25 Nov 2026: refusing to repay, tested
- Bug: after you refused, the ordinary yearly repayments carried on, so by the next year the loan was paid off and nothing was forced. A loan the court stopped now leaves the yearly schedule (calledIn); the recall letter settles it. The letter now asks for the whole amount drawn plus interest (e.g. ₦600M + ₦132M).
- Bug: the lenders' yearly check saved its own copy of the loans, undoing a recall closed earlier that year. Loan updates now keep only what each step changed.
- The lender's letters (and the Youth Assembly, the commissioner's memo, FIFA/CAF and the club) now carry their own letterhead; the bank's letter was printed as "The Party Secretariat".
- New browser test: tests/e2e/court-loan-refuse.mjs, governor and President: refuse, then next year Abuja takes it from FAAC (governor) or the creditors abroad force it (President), a quarter more, on the record, the loan closed.

## 25 Nov 2026: the FIFA official
- Installed public/art/characters/fifa-official.webp as delivered. Every FIFA letter (World Cup qualifier, Under-17 World Cup) shows him; CAF letters keep the football official.

## 25 Nov 2026: a hostile press below 50%
- game/systems/press.js. Below 50% approval the press turns hostile; it reports balanced again only from 52% (the buffer stops it flipping every month).
- Front pages: good news is spun into failure by kind (a deal: "THE HAGUE DEAL: CRITICS ASK WHO REALLY BENEFITS"; money: "WHERE WILL THE MONEY GO?"; a project: "YEARS LATE AND OVER BUDGET"; a court win: "WON ON A TECHNICALITY"; sport, appointments, security, laws, and a fallback). The facts stay in the line beneath. Bad news is made worse ("ANOTHER FAILURE: …").
- The TV desk's second anchor turns sour; Tori's news and press accounts (and the sports desk's buzz) add a sneer to good news; ordinary people are unchanged. The AI-written Tori is told when the press is hostile.
- While hostile, every approval gain counts half; losses are untouched.
- Tests: tests/press.test.mjs; tests/e2e/press.mjs (the same Hague deal at 55% and 45%, a halved gain, hostile at 51% while climbing, balanced at 52%).
- The President: the same rule on The Daily Impact, the TV desk and Tori (tests/e2e/press.mjs plays it as President too).

## 25 Nov 2026: paying the Speaker on a kept letter
- Bug (owner: "I did what the Speaker asked for, still he won't let my programme pass"): a Speaker's letter kept over from last year still carried last year's date, so paying it recorded the deal for last year and the House kept blocking. Deals and refusals (the Speaker, and the President's Senate and House) now count for the year you answer in. Paying also clears an old refusal.
- tests/e2e/speaker-hostile.mjs: paying a year late wins the House back and a new programme gets its money (fails without the fix); the test also closes a sheet the bot may leave over the letter.

## 25 Nov 2026: they keep asking until you approve
- The mini-stadia: until you approve the work, a letter comes every year (SYS.miniReminder): "The youths are still asking", "The people have not forgotten", "The young people are in need", "I write to humbly remind you", in turn; the signer alternates between the Youth Assembly's Speaker and your commissioner; a new reason each year ("Since then, the only pitch in … has become a car park"); each "Not this year" costs one more approval point (2, 3, 4, up to 5). Approving (or the Speaker's firm taking a contract) ends it.
- The Youth Assembly's first ask, for a Ministry of Sports & Youth, comes back the same way while you have no such ministry.
- Tests: tests/sports.test.mjs; tests/e2e/sports-remind.mjs (refused twice: asked again in years 2 and 3, worded differently).

## 25 Nov 2026: the biography, after Perplexity's review
- Fixed in the game's own page (game/systems/wiki.js): a promise kept is no longer also listed as broken; a project given to the Speaker's contractor is told once (the later "awarded by open tender" line is dropped); the election petition is told in the election section, with its outcome (and a won appeal is now logged); local government tours are told together ("He toured three local government areas, among them Daura, Bakori and Kankara… The issues raised included Daura's farmers…"); "order: order:" and "work resumes" fixed; the farewell broadcast reads "In his farewell broadcast, he said: “…”"; executive orders are quoted ("Signed the executive order “No open grazing”"); community needs read "13 met, 4 not met (3 still open)".
- New: a finished career's page is rewritten by Claude as an encyclopedia editor would (server/tori-ai.mjs makeBioAI, POST /api/bio/write): the story first, each fact once, repeated events summarised, nothing invented. The player's name is sent as {NAME}/{SURNAME}/{FIRST} and put back in the game. One rewrite per career and page, kept on disk; the game's own page shows until it arrives or if it fails.

## 25 Nov 2026: Mr. Projects / Madam Projects
- The eight-projects badge (was "Ribbon Cutter") is "Mr. Projects", or "Madam Projects" when the player chose a woman. The title is kept with the earned card.
- Checked live on the Katsina page (name as placeholders): the rewrite runs to the end, never mentions its sources, keeps events in a possible order and lists the figures; it now keeps the game's own fictional firm names.

## 25 Nov 2026: Flood & Erosion Control
- Owner: "How does a mass estate solve flooding? We need a new programme here." New programme flood_ctrl (₦4B, 2 years), with its own version by the land (SYS.localProgramme, game/systems/stateprofile.js FLOOD):
  - Anambra (gullies and the Niger): Flood & Gully Control (embankments for the river towns / gully channels / both, spread thin);
  - the other South-East gully states: Gully Erosion Control (concrete channels and check dams / vetiver and trees / move families from the gully edges);
  - the creeks: Flood Defences for the Creeks (embankments / early warning, boats and raised shelters / dredging);
  - Lagos: Storm Drains & Canals (dredge and clear / clear buildings off the channels / new channels and ponds);
  - the Niger and Benue floodplains (Kogi, Benue, Niger, Kebbi, Jigawa, Adamawa): River Embankments & Flood Warning (embankments / NIHSA warning and shelters / resettle riverbank villages);
  - everywhere else: Town Drains & Flood Channels (line the drains / clear them monthly / stop building on waterways).
- A flood or erosion problem on your Desk (a tour's "Anambra East's floods", a gully) is now answered by flood control, not the housing estate. The flood-displaced families need offers both: stop the floods, or rehouse them.
- Pictures: existing art (decisions/flood, variants bill-erosion, bill-flood, bill-waterways).
- Tests: tests/flood-programme.test.mjs; tests/e2e/flood-programme.mjs.

## 25 Nov 2026: a federal highway film for the President
- SYS.REEL_FED: a President's finished road or bridge plays reels/fedroad.mp4 (a six-lane expressway, interchange and river bridge) once it is there; governors keep road.mp4. The game checks for the file at start. Prompt in docs/GEMINI-REELS.md.
- Delivered: reels/fedroad.mp4 installed; REELS lists it, so the check at start is gone.

## 26 Nov 2026: the House of Assembly votes, seat by seat
- Owner: "Instead of it just being passed, let each circle light up green and the people against red, so you see it in real time… It all starts grey, and they call the vote." A semicircle of the House's seats (one circle per member, its real size), all grey; the vote is called; seats light up in a random order, green for yes and red for no, over about 3.4 seconds; abstainers stay grey; a tap skips to the end; then the verdict and the count ("Rejected: 7 for, 16 against, 1 abstained"). Two-thirds votes say what is needed. No party colours.
- Plays at: bills sent to the House (passed or voted down), the flagship's bill, the budget, the Speaker's election (first House and new House), a motion to remove the Speaker (survives or falls), impeachment, and overriding your veto. Governor only for now; the President's Senate and House of Representatives next.
- Rules: game/systems/chamber.js (seatLayout, voteSplit: the count always agrees with the result the game decided; seatVotes). It plays above the result card, which waits underneath. Browser tests record the votes (window.SOP_votes) without showing the chamber unless a test asks.
- Tests: tests/chamber.test.mjs; tests/e2e/chamber.mjs (grey at start, half lit midway, red majority when against you, tap to skip, two-thirds, and the budget's vote in play over the House's 30 seats).

## 26 Nov 2026: names that belong to the place
- Owner: "Use state-specific and LGA-specific names, names original to the states: if I hear the name I know it's from that state or LGA." game/systems/names.js: 58 peoples, each with its own men's and women's given names and family names, and every state mapped to its peoples; a mixed state maps its local governments (Ogun: Egba, Ijebu, Remo, Yewa, Awori; Kogi: Igala, Ebira, Okun; Rivers: Ikwerre, Ogoni, Kalabari; Delta: Urhobo, Itsekiri, Ijaw, Anioma; Edo: Bini, Esan, Afemai; Kaduna: Zazzau and Southern Kaduna; Plateau: Berom and the Ngas/Mwaghavul/Goemai belt; Borno: Kanuri and Bura; Benue: Tiv and Idoma; Cross River: Efik, Yakurr, Ogoja; Enugu: Nsukka; Kwara: Ilorin, Igbomina, Nupe, Bariba; and others).
- The game's name maker (gN) uses it everywhere: with no local government, a mixed state draws from its peoples in proportion to the local governments they hold. The chairman you meet on a tour, and the people of the local government career, carry that local government's names.
- Research: the Berom names (Pam, Dung, Chuwang, Gyang; Kaneng, Chundung) are from Berom naming sources; the rest follow the well-known naming patterns of each group (see the file's header). Surnames of serving or famous politicians and families are banned by test.
- Tests: tests/names.test.mjs (every state covered, every mapped local government exists in the game, the local government decides the people, no politicians' surnames).
- Tori too: the people who post (castFor) carry the state's own names, a local government's when the feed knows its places; a President's feed draws from every state. The AI-written Tori is sent 14 sample names from the state (localNames) and told to use names like them.
- Bug fixed (Perplexity's "27 undefined 1994"): about half of all names got a birth month of "undefined" (a signed shift gave a negative index). Fixed in SYS.birthOf; a test checks 3,000 names.

## 26 Nov 2026: ASUU signs in the first year
- Owner: "ASUU must be able to sign in the first year regardless." SYS.mouOk is true for every union: the MoU (30% now, the rest next year) suspends an ASUU strike from its first year. A missed instalment still brings them back out.
- UTAS (owner: "Why do they always refuse UTAS?"): after the first "insult" round, ASUU accepts UTAS with a 10% raise about 35% of the time through the Chief of Staff, 40% with an average Labour commissioner, 55% with a strong one, rising each year the strike runs (it was 0–6% in year one). The cost is unchanged: lecturers leave IPPIS.

## 27 Nov 2026: the new House's Speaker race letter, rewritten
- Owner's rewrite: "Some members of the House feel you walked all over Speaker Orshi and turned them into a rubber stamp. They want that to end. Rt. Hon. Nguavese Orshi still wants another term in the chair. But the House has found a rival: Hon. Oche Edoh, who owes you nothing and will make you fight for every bill…" SYS.speakerRaceLetter writes it as one letter: the sitting Speaker at its centre; the opening follows the first term (kept faith with him; walked all over a friendly Speaker; he made you pay for every bill; went over members' heads; crossed the House); the rival named with what he will do; the godfather said once, if he is behind the rival. Buttons: "Back Orshi for another term", "Back Edoh and …" (give the House its voice / make peace with your old godfather / try to win him over / do business with him), "Stay out of the race".
- House members now get men's names (the Speaker's picture is a man and the letters say "he"); the new place names had made 40% of them women's names.

## 27 Nov 2026: the ticket in the headline
- "NEW ERA: Emmanuel/Asuquo ticket takes over Akwa Ibom": surnames, as Nigerian papers write a ticket (was the full name "Steve Sunny Emmanuel/Asuquo"). No trailing slash if there is no deputy.
- The chamber: the small "10 for, 20 against." line under the verdict is gone (the live tally above it already says it); a two-thirds vote still says how many were needed.
- No abstentions in House votes (owner, 27 Nov 2026): every member votes yes or no, so every seat lights green or red.
