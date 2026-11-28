/* Two careers in one engine (a player, 28 Nov 2026: "i want more positions"; owner: "build the deputy governor and
   minister careers too"). Pure rules, no React. Each career is a term of half-years; each half-year brings three
   matters to the desk; every choice shows its effects and risks before it is made; the term ends in a verdict.
   The institutions and the Constitution are real; every person is fictional. Every roll is seeded. */
import { seeded } from "./rng.js";

const cl = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const cl1 = (v) => Math.max(0, Math.min(1, v));

/* ── The Deputy Governor ── The Governor's running mate (Section 187). The office has no budget of its own and no
   powers the Governor does not hand over, yet the Deputy can be impeached like the Governor (Section 188) and
   takes over if the Governor dies or is removed (Section 191). */
const DEPUTY = {
  id: "deputy", nm: "Deputy Governor", halves: 8, trial: 2, key: "sop_deputy",
  meters: [{ k: "gov", ic: "🤝", l: "The Governor", low: 30 }, { k: "party", ic: "🎗️", l: "Party", low: 35 }, { k: "people", ic: "🏠", l: "People", pct: true, low: 40 }, { k: "chest", ic: "💰", l: "Chest", money: true }],
  starts: {
    loyalist: { nm: "The Governor's loyalist", d: "He picked you because you will never compete with him. The party thinks you are his shadow.", gov: 70, party: 45, people: 45, cor: .15, chest: .4 },
    balance: { nm: "The zoning pick", d: "You balance the ticket: another senatorial zone, another faith or another tongue. Your zone expects you to deliver.", gov: 55, party: 55, people: 55, cor: .1, chest: .3 },
    godson: { nm: "The godfather's man", d: "The godfather forced you on the ticket. The Governor smiles at you in public and watches you in private.", gov: 40, party: 65, people: 45, cor: .25, chest: 1.2, godfather: true },
  },
  items: [
    { id: "burial", t: "The Governor cannot make a big burial", bg: "burial-ceremony", d: "A respected chief is being buried in the next LGA. The Governor sends you with his condolences, and a cheque the family thinks is small.", learn: "role",
      opts: [{ id: "go", l: "Go yourself and add from your own pocket", fx: { people: 6, chest: -.1, gov: 2 } }, { id: "cheque", l: "Hand over the cheque and leave early", fx: { people: -2 } }, { id: "aide", l: "Send an aide", fx: { people: -5, gov: -3 } }] },
    { id: "flood", t: "You chair the flood relief committee", bg: "flooded-community", d: "₦2 billion in relief money, forty contractors at your door, and twelve thousand people in camps.", learn: "committee",
      opts: [{ id: "open", l: "Publish every payment online", fx: { people: 8, party: -4 } }, { id: "party", l: "Share the supply contracts among party men", fx: { party: 8, people: -4, cor: .05, chest: .3 }, risk: .3, bad: { people: -8, gov: -6 }, badT: "A journalist traces the rice to a party chairman's warehouse." }, { id: "gov", l: "Hand the money back to the Governor's office to run", fx: { gov: 5, people: -3 } }] },
    { id: "abroad", t: "The Governor has flown abroad for treatment", bg: "governor-office", d: "Three weeks, no word, and no letter to the House making you Acting Governor (Section 190). Files are piling up; salaries are due.", learn: "acting",
      opts: [{ id: "quiet", l: "Wait quietly for him to return", fx: { gov: 6, people: -4 } }, { id: "sign", l: "Sign the salary files yourself", fx: { people: 7, gov: -8 }, risk: .25, bad: { gov: -10, party: -4 }, badT: "His aides call it a coup. The letters to the House begin." }, { id: "house", l: "Ask the House to make you Acting Governor", fx: { people: 3, party: -6, gov: -18 }, risk: .5, bad: { gov: -10, party: -8 }, badT: "He hears of it in his hospital bed. He will never trust you again." }] },
    { id: "plot", t: "The godfather wants you to run against the Governor", bg: "veranda-night", who: "godfather", d: "“He has forgotten who made him. Next time, it is your turn, if you are with us now.”", learn: "running",
      opts: [{ id: "yes", l: "Join the godfather's camp", fx: { party: 10, gov: -20, chest: .5 }, risk: .35, bad: { gov: -10 }, badT: "The Governor's men find out within a week." }, { id: "no", l: "Tell him you stand with the Governor", fx: { gov: 10, party: -6 } }, { id: "both", l: "Smile at both camps", fx: { party: 3, gov: 2 }, risk: .4, bad: { party: -8, gov: -8 }, badT: "Both camps compare notes. Now neither trusts you." }] },
    { id: "budget", t: "Your office's budget is cut to almost nothing", bg: "government-house", who: "governor-angry", d: "The Governor's Chief of Staff has cut the Deputy's office to ₦50 million for the year. Your staff have not been paid.", learn: "budget",
      opts: [{ id: "accept", l: "Accept it and fund the office yourself", fx: { gov: 4, chest: -.3 } }, { id: "radio", l: "Complain on the radio", fx: { people: 5, gov: -12 } }, { id: "party", l: "Take it to the party elders", fx: { party: 4, gov: -5 } }] },
    { id: "impeach", t: "Members are whispering about impeaching you", bg: "assembly-chamber", who: "speaker-of-the-house", d: "Eight members have signed a notice of 'gross misconduct'. It needs two-thirds of the House to remove you (Section 188).", learn: "impeach", lateOnly: false, when: (S) => S.gov < 45,
      opts: [{ id: "lobby", l: "Lobby the members one by one", fx: { chest: -.5, cor: .04, party: 3 } }, { id: "peace", l: "Go to the Governor and make peace", fx: { gov: 12, people: -2 } }, { id: "court", l: "Go to court to stop the process", fx: { people: 4, gov: -4 }, risk: .5, bad: { gov: -6 }, badT: "The court says it cannot stop the House." }] },
    { id: "clash", t: "Farmers and herders clash in your home LGA", bg: "northern-farmland", d: "Four dead and two villages burnt. The Governor is in Abuja. Your people are waiting to see if you come.", learn: "security",
      opts: [{ id: "visit", l: "Go at once and sit with both sides", fx: { people: 9, gov: 2 }, risk: .15, bad: { people: -4 }, badT: "Youths stone your convoy on the way out." }, { id: "police", l: "Call the Commissioner of Police and stay away", fx: { people: -2 } }, { id: "blame", l: "Blame the Governor's security policy", fx: { people: 4, gov: -10 } }] },
    { id: "envelope", t: "A contractor has an envelope for you", bg: "back-room", who: "contractor", d: "“A small thank-you, Your Excellency, for helping my road contract go through.”", learn: "efcc",
      opts: [{ id: "take", l: "Take it", fx: { chest: .6, cor: .08 }, risk: .2, bad: { people: -10, gov: -6 }, badT: "The envelope is on a video by morning." }, { id: "refuse", l: "Refuse, politely", fx: { people: 1 } }, { id: "report", l: "Hand it to the EFCC", fx: { people: 6, party: -5, gov: -2 } }] },
    { id: "townhall", t: "Stand in for the Governor at a town hall", bg: "village-square", d: "Market women, okada riders and teachers, all angry about the new levies. You speak for a government that did not ask your opinion.", learn: "role",
      opts: [{ id: "defend", l: "Defend the levies", fx: { gov: 6, people: -5 } }, { id: "promise", l: "Promise to take their complaints back", fx: { people: 5 } }, { id: "break", l: "Say you were against the levies", fx: { people: 9, gov: -12 } }] },
    { id: "forum", t: "The Deputy Governors' Forum meets in Abuja", bg: "council-table-federal", d: "Thirty-six deputies, one complaint: they have no powers. A constitutional amendment for the office is on the table.", learn: "forum",
      opts: [{ id: "lead", l: "Lead the push for the amendment", fx: { party: 3, gov: -4, people: 2 } }, { id: "quiet", l: "Sign, but keep your head down", fx: {} }, { id: "network", l: "Use the trip to meet the party's national leaders", fx: { party: 6, chest: -.1 } }] },
  ],
  drift: { gov: -3, party: -2, people: -3 },
  threats: (S, r) => (S.gov < 18 && S.party < 45 && r() < .55 ? { kind: "impeached" } : null),
  score: (S) => Math.round(S.people * .3 + S.gov * .25 + S.party * .25 + (1 - S.cor) * 100 * .2),
  ending: (S) => (S.party >= 62 && S.people >= 55 ? "successor" : S.gov >= 55 ? "renominated" : "dropped"),
  endT: { successor: ["The party's candidate", "The party picks you to run for Governor. The man in between steps forward."], renominated: ["On the ticket again", "The Governor keeps you as his running mate for a second term."], dropped: ["Dropped from the ticket", "The Governor picks a new running mate. You go home."], impeached: ["Impeached", "Two-thirds of the House voted you out of office."] },
  learnNotes: {
    role: "Section 187: a Governor's candidate must name a Deputy Governor as running mate. The Deputy has no powers of their own beyond what the Governor assigns.",
    acting: "Section 190: when the Governor goes on vacation or is unable to work, he transmits a letter to the Speaker, and the Deputy acts as Governor until he writes again. Without the letter, the Deputy cannot act.",
    impeach: "Section 188: the Deputy Governor can be impeached like the Governor: a notice signed by a third of the House, an investigation panel, then two-thirds of all members to remove.",
    running: "Section 191: if the Governor dies, resigns or is removed, the Deputy becomes Governor for the rest of the term.",
    budget: "The Deputy Governor's office is funded from the Governor's office budget, so a Governor can starve a Deputy he has fallen out with.",
    committee: "Governors often give their Deputies a portfolio, such as relief, agriculture or local government affairs, and can take it away as easily.",
    security: "The Governor is the 'Chief Security Officer' of the state, but the police answer to the Inspector-General in Abuja. A Deputy has even less say.",
    efcc: "The EFCC investigates financial crimes; Governors and Deputies are immune from prosecution while in office (Section 308), but not from investigation.",
    forum: "The Nigeria Governors' Forum brings Governors together; Deputies have their own forum, with far less weight.",
  },
};

/* ── The Minister ── Nominated by the President, screened and confirmed by the Senate (Section 147), at least one
   from every state. A Minister serves at the President's pleasure, defends a budget before the National Assembly,
   and works through a Permanent Secretary who runs the civil service side of the ministry. */
export const PORTFOLIOS = {
  works: { nm: "Works", d: "Federal roads and bridges: the biggest budget, the biggest contractors, the biggest potholes.", crisis: { t: "A federal bridge has collapsed", bg: "gully-erosion", d: "A bridge on a federal highway gave way overnight. Two trucks fell in; the road is cut.", opts: [{ id: "site", l: "Go to the site at dawn and order an emergency repair", fx: { people: 8, delivery: 4, cash: 0 } }, { id: "audit", l: "Order an audit of every federal bridge", fx: { delivery: 6, pres: 2 } }, { id: "blame", l: "Blame the last government's contractor", fx: { people: -3, pres: 2 } }] } },
  health: { nm: "Health", d: "Hospitals, vaccines and outbreaks. Doctors are leaving for abroad faster than you can train them.", crisis: { t: "A Lassa fever outbreak", bg: "hospital-ward", d: "Cases in five states and three doctors infected. The NCDC wants money for isolation centres today.", opts: [{ id: "fund", l: "Release emergency money to the NCDC now", fx: { people: 8, delivery: 5, nass: -2 } }, { id: "brief", l: "Hold a daily press briefing", fx: { people: 5 } }, { id: "wait", l: "Wait for the next budget", fx: { people: -10, delivery: -5 } }] } },
  power: { nm: "Power", d: "The grid, the distribution companies and the tariff. Every blackout has your name on it.", crisis: { t: "The national grid has collapsed", bg: "situation-room", d: "The grid tripped at dawn. Most of the country is dark and the distribution companies blame the transmission company.", opts: [{ id: "tcn", l: "Sit in the control room until it is restored", fx: { people: 6, delivery: 4 } }, { id: "probe", l: "Order a probe of the collapse", fx: { delivery: 3, pres: 2 } }, { id: "discos", l: "Blame the distribution companies", fx: { people: 2, delivery: -3 } }] } },
  education: { nm: "Education", d: "Federal universities, unity colleges and ASUU. Twenty million children out of school.", crisis: { t: "An exam paper has leaked", bg: "classroom", d: "The national exam's maths paper is on social media the night before. Two million candidates sit it tomorrow.", opts: [{ id: "cancel", l: "Cancel the paper and reschedule", fx: { people: 4, delivery: 3 } }, { id: "go", l: "Let it go ahead and investigate later", fx: { people: -6 } }, { id: "arrest", l: "Have the leakers arrested on live TV", fx: { people: 6, pres: 2 }, risk: .3, bad: { people: -6 }, badT: "They arrest the wrong people. The real leakers laugh online." }] } },
};
const MINISTER = {
  id: "minister", nm: "Minister", halves: 8, trial: 2, key: "sop_minister",
  meters: [{ k: "pres", ic: "🇳🇬", l: "The President", low: 30 }, { k: "nass", ic: "🏛️", l: "Senate", low: 30 }, { k: "delivery", ic: "🏗️", l: "Delivery", pct: true }, { k: "people", ic: "🏠", l: "People", pct: true, low: 40 }],
  starts: {
    technocrat: { nm: "The technocrat", d: "A professor and former World Bank expert. You know the sector; the politicians do not know you.", pres: 55, nass: 40, delivery: 40, people: 50, cor: .05, chest: .2 },
    politician: { nm: "The party's man", d: "A former governor's campaign chief. The party put you here; it expects contracts and jobs.", pres: 60, nass: 60, delivery: 25, people: 45, cor: .25, chest: .8 },
    loyalist: { nm: "The President's friend", d: "You went to school with the President. He trusts you completely; the Senate suspects you of everything.", pres: 75, nass: 35, delivery: 30, people: 45, cor: .15, chest: .5 },
  },
  items: [
    { id: "fec", t: "A ₦40 billion contract comes to the Federal Executive Council", bg: "federal-executive-council", d: "Your ministry's memo is on Wednesday's agenda. The Bureau of Public Procurement wants open bidding; the President wants it fast.", learn: "fec",
      opts: [{ id: "open", l: "Open bidding: slower, cleaner", fx: { delivery: 3, pres: -3, people: 2 } }, { id: "single", l: "Single-source it to a big firm: fast", fx: { delivery: 6, pres: 4, cor: .06 }, risk: .25, bad: { people: -8, nass: -6 }, badT: "The Senate's committee asks why the firm is owned by a minister's in-law." }, { id: "split", l: "Split it into small lots for many firms", fx: { nass: 5, delivery: -2, cor: .03 } }] },
    { id: "defence", t: "Budget defence before the Senate committee", bg: "senate-hearing-room", d: "Senators want to know why last year's money for your ministry was only 40% spent. Some also want 'constituency projects' inserted.", learn: "defence",
      opts: [{ id: "honest", l: "Bring the real figures and take the blows", fx: { nass: -3, people: 3, delivery: 2 } }, { id: "insert", l: "Accept their 'insertions'", fx: { nass: 10, delivery: -4, cor: .04 } }, { id: "walk", l: "Walk out when they shout", fx: { nass: -12, pres: -3, people: 2 } }] },
    { id: "permsec", t: "Your Permanent Secretary is blocking you", bg: "abuja-federal-office", who: "permanent-secretary", d: "Every file you sign waits weeks on her desk. She says she is following the rules; your aides say she answers to the Head of Service.", learn: "permsec",
      opts: [{ id: "work", l: "Work with her: weekly meetings, shared targets", fx: { delivery: 5 } }, { id: "move", l: "Ask the Head of Service to move her", fx: { delivery: 2, pres: -2 } }, { id: "around", l: "Go around her through your special advisers", fx: { delivery: 3, cor: .03 }, risk: .3, bad: { delivery: -5 }, badT: "The civil servants stop cooperating altogether." }] },
    { id: "strike", t: "A strike hits your sector", bg: "street-protest", who: "nlc-president-angry", d: "The workers in your sector have downed tools over unpaid allowances. The newspapers want to know what the Minister is doing.", learn: "strike",
      opts: [{ id: "talk", l: "Meet them tonight and offer a timetable", fx: { people: 5, delivery: 2 } }, { id: "finance", l: "Beg the Finance Minister to release the money", fx: { pres: -2, people: 6, delivery: 3 } }, { id: "threaten", l: "Threaten 'no work, no pay'", fx: { pres: 3, people: -7 } }] },
    { id: "envelope", t: "A contractor has an envelope for you", bg: "back-room", who: "contractor", d: "“Ten percent, Honourable Minister. It is how things are done.”", learn: "efcc",
      opts: [{ id: "take", l: "Take it", fx: { chest: 1, cor: .1 }, risk: .25, bad: { people: -10, pres: -10 }, badT: "The EFCC has the bank records. The President's spokesman says he is 'disappointed'." }, { id: "refuse", l: "Refuse it", fx: { people: 1 } }, { id: "report", l: "Report it to the ICPC", fx: { people: 6, nass: -3 } }] },
    { id: "ribbon", t: "A project is finished", bg: "project-ribbon-cutting", d: "One of your ministry's projects is done, a year late. The President wants to cut the ribbon himself.", learn: "fec",
      opts: [{ id: "pres", l: "Let the President cut the ribbon", fx: { pres: 8, delivery: 3 } }, { id: "self", l: "Cut it yourself, on live TV", fx: { people: 6, pres: -6, delivery: 3 } }, { id: "both", l: "Invite the state's Governor too", fx: { pres: 3, people: 3, delivery: 3, nass: 2 } }] },
    { id: "reshuffle", t: "Reshuffle rumours", bg: "villa-office", who: "presidential-chief-of-staff", d: "The newspapers say three ministers will be dropped. Your name is on two of the lists.", learn: "pleasure",
      opts: [{ id: "deliver", l: "Ignore it and publish your scorecard", fx: { people: 4, pres: 2 } }, { id: "cos", l: "Lobby the President's Chief of Staff", fx: { pres: 6, cor: .02, chest: -.2 } }, { id: "leak", l: "Leak stories against a rival minister", fx: { pres: 2 }, risk: .4, bad: { pres: -10 }, badT: "The President knows exactly who leaked it." }] },
    { id: "tv", t: "A hard interview on national TV", bg: "tv-studio", who: "journalist-guest", d: "The anchor has a list of your ministry's unfinished projects and twenty minutes of airtime.", learn: "pleasure",
      opts: [{ id: "own", l: "Own the failures and give dates", fx: { people: 7, pres: -2 } }, { id: "blame", l: "Blame the last government", fx: { people: -3, pres: 2 } }, { id: "decline", l: "Decline the interview", fx: { people: -4 } }] },
    { id: "crisis", t: "", bg: "situation-room", d: "", learn: "crisis", portfolio: true, opts: [] },
    { id: "oversight", t: "The House summons you over a missing ₦3 billion", bg: "senate-hearing-room", d: "The Public Accounts Committee says ₦3 billion for your ministry cannot be traced. They want you, in person, on Thursday.", learn: "oversight",
      opts: [{ id: "appear", l: "Appear and bring the auditors", fx: { nass: 6, people: 4, delivery: 1 } }, { id: "permsec", l: "Send the Permanent Secretary", fx: { nass: -8 } }, { id: "deal", l: "Settle it quietly with the committee chairman", fx: { nass: 6, cor: .05 }, risk: .3, bad: { people: -8 }, badT: "A member who was left out leaks the deal." }] },
  ],
  drift: { pres: -3, nass: -2, people: -3 },
  threats: (S, r) => (S.pres < 18 && r() < .55 ? { kind: "sacked" } : null),
  score: (S) => Math.round(S.delivery * .35 + S.pres * .2 + S.people * .2 + S.nass * .1 + (1 - S.cor) * 100 * .15),
  ending: (S) => (S.delivery >= 65 && S.pres >= 55 ? "promoted" : "completed"),
  endT: { promoted: ["Promoted", "The President gives you a bigger ministry and a seat at his right hand."], completed: ["Term complete", "You hand over to your successor and leave the Federal Secretariat."], sacked: ["Sacked", "A one-line statement from the Villa: the President has 'accepted your resignation'."] },
  learnNotes: {
    screening: "Section 147: the President nominates ministers, at least one from every state, and the Senate screens and confirms them. Former lawmakers are often asked only to 'take a bow and go'.",
    fec: "The Federal Executive Council, chaired by the President, approves contracts above set limits. Ministers bring 'memos' for approval.",
    defence: "Every year ministers defend their budgets before National Assembly committees, which can cut lines or add 'constituency projects' of their own.",
    permsec: "The Permanent Secretary is the ministry's top civil servant and its accounting officer. Ministers come and go; Permanent Secretaries stay.",
    strike: "Unions in the public sector negotiate with the ministry that employs them, but the money usually has to come from the Ministry of Finance.",
    efcc: "The EFCC and the ICPC investigate corruption. Unlike Governors, ministers have no immunity from prosecution.",
    pleasure: "Ministers serve at the President's pleasure: he can drop any of them at any time, without giving a reason.",
    crisis: "When something goes wrong in a sector, the public looks to the Minister first, whoever caused it.",
    oversight: "Sections 88 and 89 let the National Assembly investigate any ministry and summon any official, including Ministers.",
  },
};

export const CAREER_ROLES = { deputy: DEPUTY, minister: MINISTER };
export const roleOf = (id) => CAREER_ROLES[id] || null;

// A minister's portfolio crisis stands in for the generic "crisis" item.
const itemFor = (R, id, S) => { const x = R.items.find(i => i.id === id); if (!x || !x.portfolio) return x; const P = PORTFOLIOS[S.portfolio] || PORTFOLIOS.works; return { ...x, t: P.crisis.t, bg: P.crisis.bg, d: P.crisis.d, opts: P.crisis.opts }; };
export const roleItem = (role, id, S) => itemFor(CAREER_ROLES[role], id, S || {});

/* A new term: who you are (and, for a Minister, the portfolio). */
export const roleStart = (role, startId, { seed = 1, name = "", avatar = "", portfolio = null } = {}) => {
  const R = CAREER_ROLES[role], B = R.starts[startId]; if (!B) return null;
  const S = { v: 1, role, seed, name, avatar, from: startId, n: 1, step: role === "minister" ? "screening" : "half", items: [], seen: [], story: [], cor: B.cor, chest: B.chest };
  R.meters.forEach(m => { if (m.k !== "chest") S[m.k] = B[m.k] ?? 50; });
  if (role === "minister") S.portfolio = portfolio && PORTFOLIOS[portfolio] ? portfolio : "works";
  if (B.godfather) S.godfather = true;
  if (S.step === "half") S.items = roleAgenda(role, seed, 1, S);
  return S;
};

/* This half-year: three matters not seen before (one that fits the moment first, such as an impeachment notice when
   the Governor has turned on you). */
export const roleAgenda = (role, seed, n, S) => {
  const R = CAREER_ROLES[role], r = seeded(seed, role, n), seen = S.seen || [];
  const fits = R.items.filter(x => !seen.includes(x.id) && (!x.when || x.when(S)));
  const urgent = fits.filter(x => x.when), rest = fits.filter(x => !x.when);
  const out = [...urgent.slice(0, 1)];
  while (out.length < 3 && rest.length) out.push(rest.splice(Math.floor(r() * rest.length), 1)[0]);
  return out.map(x => ({ id: x.id }));
};

export const roleApply = (role, S, fx = {}) => { const R = CAREER_ROLES[role], o = { ...S };
  R.meters.forEach(m => { if (m.k === "chest") return; if (fx[m.k]) o[m.k] = Math.round(cl((o[m.k] || 0) + fx[m.k])); });
  if (fx.cor) o.cor = Math.round(cl1((o.cor || 0) + fx.cor) * 100) / 100;
  if (fx.chest) o.chest = Math.round(Math.max(0, (o.chest || 0) + fx.chest) * 10) / 10;
  return o; };

// A choice: its effects, plus the bad turn if the risk comes up.
export const roleChoice = (o, r) => { const bad = o.risk ? r() < o.risk : false; const fx = { ...(o.fx || {}) }; if (bad) Object.entries(o.bad || {}).forEach(([k, v]) => { fx[k] = (fx[k] || 0) + v; }); return { fx, bad, badT: bad ? o.badT : null }; };

// What a choice does, in words, before you pick it.
const NAMES = { gov: "The Governor", party: "Party", people: "People", pres: "The President", nass: "Senate", delivery: "Delivery" };
export const roleFxText = (fx = {}) => Object.entries(fx).filter(([, v]) => v).map(([k, v]) => k === "cor" ? "Corruption " + (v > 0 ? "+" : "−") + Math.round(Math.abs(v) * 100) + "%" : k === "chest" ? (v > 0 ? "+₦" : "−₦") + Math.abs(v) + "B in your chest" : k === "cash" ? null : (NAMES[k] || k) + " " + (v > 0 ? "+" : "−") + Math.abs(v)).filter(Boolean);
export const riskText = (p) => !p ? null : p >= .5 ? "Likely to go wrong" : p >= .25 ? "About 1 in " + Math.round(1 / p) + " it goes wrong" : "Small chance it goes wrong";

/* The Senate screening of a new Minister: one question, answered your way. */
export const SCREEN_ASK = [
  { id: "bow", l: "Ask the Senate to let you 'take a bow and go'", fx: { nass: 4, people: -3 }, ok: (S) => S.from === "politician", why: "Only for former lawmakers and party heavyweights." },
  { id: "answer", l: "Answer every question on your plan for the ministry", fx: { nass: 2, people: 4, delivery: 3 } },
  { id: "lobby", l: "Visit the senators' homes the night before", fx: { nass: 8, cor: .03, chest: -.2 } },
];

export const roleDrift = (role, S) => roleApply(role, S, CAREER_ROLES[role].drift);
export const roleThreat = (role, S, r) => CAREER_ROLES[role].threats(S, r);
export const roleScore = (role, S) => CAREER_ROLES[role].score(S);
export const roleGrade = (score) => score >= 76 ? "A" : score >= 64 ? "B" : score >= 52 ? "C" : score >= 40 ? "D" : "F";
export const roleEnding = (role, S) => CAREER_ROLES[role].ending(S);
export const roleNotes = (role) => CAREER_ROLES[role].learnNotes;
