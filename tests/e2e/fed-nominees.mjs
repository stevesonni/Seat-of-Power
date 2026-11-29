/* A President's minister nominees come from across Nigeria (a player, 28 Nov 2026: "So I'm the President. I need
   ministers and only northern ministers are available?"). A President from Kano (North-West) opens a new ministry:
   three nominees, three different zones, the South among them, each from a named state.
   Run: npm run build:game, then node tests/e2e/fed-nominees.mjs */
import { open } from "./lib.mjs";
import { serve } from "./serve.mjs";
const srv = await serve();
let fails = 0; const check = (ok, what) => { console.log((ok ? "PASS " : "FAIL ") + what); if (!ok) fails++; };
const profile = JSON.stringify({ first: "Musa", last: "Bello", avatar: "agbada", origin: "Kano", district: 1, leaning: "PFP" });
const won = { v: 1, seed: 99, name: "Musa Bello", avatar: "agbada", state: "Kano", zone: "NW", party: "PFP", partyNm: "People's Front Party", from: "senator", bio: null, chest: 3, cor: .3,
  opp: { name: "Ada Okafor", party: "UCP", partyNm: "Unity Congress", zone: "SE", state: "Enugu" }, rivals: [], del: {}, primaryRound: 3, ious: [], step: "sworn", zones: { NW: 66, NE: 57, NC: 55, SW: 48, SE: 40, SS: 51 },
  week: 6, log: [], pledges: ["NW"], agents: true, debated: true, lastHit: null, mate: { name: "Tunde Bakare-Ojo", zone: "SW", kind: "partyman" }, scandal: false, k: 1, over: false,
  res: { nat: 53.4, statesWon: 21, s25: 30 }, outcome: "won" };
const g = await open(srv.port, { save: { sop_profile: profile, sop_pres: JSON.stringify(won) }, seed: 5, test: { noStrikes: true } });
await g.click(/Road to Aso Rock/); await g.wait(900);
await g.click(/Take the oath of office/); await g.wait(1500);
await g.click(/^✋ Take the oath$/); await g.wait(2500);
const zonesSeen = new Set(), states = new Set();
for (let round = 0; round < 3; round++) {
  await g.page.evaluate(() => window.SOP_PERSONNEL && window.SOP_PERSONNEL.newMinistry()); await g.wait(900);
  await g.page.evaluate(() => { const b = [...document.querySelectorAll("button")].filter(x => x.offsetParent && /Petroleum|Health|Works|Education|Power|Agricultur/.test(x.textContent)); b[0] && b[0].click(); }); await g.wait(900);
  const t = (await g.txt()).replace(/\s+/g, " ");
  const lines = [...t.matchAll(/from ([A-Za-z ]+?) State, (North-West|North-East|North-Central|South-West|South-East|South-South)/g)].map(m => [m[1], m[2]]);
  console.log("  nominees: " + lines.map(x => x.join(", ")).join(" | "));
  if (round === 0) { check(lines.length === 3, "three nominees, each from a named state"); check(new Set(lines.map(x => x[1])).size === 3, "three different zones");
    check(lines.some(x => /^South/.test(x[1])), "a President from the North-West gets southern nominees too"); }
  lines.forEach(([s, z]) => { zonesSeen.add(z); states.add(s); });
  await g.page.evaluate(() => { const b = [...document.querySelectorAll("button")].find(x => /^(Cancel|Not now|Back|Close)$/.test(x.textContent.trim()) && x.offsetParent); b && b.click(); }); await g.wait(500);
}
check([...zonesSeen].filter(z => /^South/.test(z)).length >= 2 && states.size >= 6, "across three openings, the South is well offered and the states vary (" + [...zonesSeen].join(", ") + "; " + states.size + " states)");
check(!g.errors.length, "no page errors (" + g.errors.join(" | ") + ")");
await g.browser.close(); srv.close(); console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
