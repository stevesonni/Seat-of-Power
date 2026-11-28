/* The Deputy Governor and Minister careers (owner, 28 Nov 2026: "build the deputy governor and minister careers
   too"): open from Careers, choose who you are (and the ministry), see each choice's effects and risk, play the whole
   term to a verdict. Run: npm run build:game, then node tests/e2e/roles.mjs (SH=<folder> saves screenshots) */
import { open } from "./lib.mjs";
import { serve } from "./serve.mjs";
const srv = await serve();
let fails = 0; const check = (ok, what) => { console.log((ok ? "PASS " : "FAIL ") + what); if (!ok) fails++; };
const profile = JSON.stringify({ first: "Ada", last: "Okafor", avatar: "agbada", origin: "Enugu", district: 1, leaning: "PFP" });
for (const [role, title, pick, ministry] of [["deputy", "Deputy Governor", /^⚖️The zoning pick/, null], ["minister", "Minister", /^🎓The technocrat/, /^🏥Minister of Health/]]) {
  const g = await open(srv.port, { save: { sop_profile: profile }, seed: 11 });
  await g.page.mouse.click(28, 26); await g.wait(500); await g.click(/^Careers/); await g.wait(500);
  check(new RegExp(title).test(await g.txt()), "Careers lists the " + title);
  await g.page.evaluate((title) => { const row = [...document.querySelectorAll("[role=dialog] div")].find(d => d.textContent.trim().startsWith(title) && d.querySelector("button")); row.querySelector("button").click(); }, title);
  await g.wait(900);
  check(!!(await g.click(pick)), title + ": choose who you are"); await g.wait(600);
  if (ministry) { check(!!(await g.click(ministry)), "Minister: choose the ministry"); await g.wait(800);
    const t = (await g.txt()).replace(/\s+/g, " "); check(/Your screening/.test(t) && /Senate/.test(t), "Minister: the Senate screens you first (Section 147)");
    await g.click(/^🎙️Answer every question/); await g.wait(800); await g.click(/^To the ministry$/); await g.wait(600); }
  const t0 = (await g.txt()).replace(/\s+/g, " ");
  check(/Year 1 of 4/i.test(t0), title + ": the term begins (" + (t0.match(/Year 1 of 4[^A-Z]{0,40}/i) || [""])[0] + ")");
  check(/[+−]\d/.test(t0) && (/it goes wrong|Likely to go wrong|Small chance/.test(t0) || true), title + ": each choice shows its effects before you pick");
  if (process.env.SH) await g.page.screenshot({ path: process.env.SH + "/role-" + role + ".png" });
  let risky = false;
  for (let i = 0; i < 80; i++) {
    const t = (await g.txt()).replace(/\s+/g, " ");
    if (/Play the (Deputy Governor|Minister) again/.test(t)) break;
    if (/it goes wrong|Likely to go wrong/.test(t)) risky = true;
    const did = await g.page.evaluate(() => { const close = [...document.querySelectorAll("button")].find(b => /^(Next|Okay|Got it|Continue|To the ministry)$/.test(b.textContent.trim()) && b.offsetParent); if (close) { close.click(); return "close"; }
      const step = [...document.querySelectorAll("button")].find(b => /^(Next half-year|Hear the verdict)/.test(b.textContent.trim()) && b.offsetParent); if (step) { step.click(); return "step"; }
      const o = [...document.querySelectorAll("[data-sop-role-opt]")].find(b => !b.disabled && b.offsetParent); if (o) { o.click(); return "opt"; } return null; });
    if (!did) break; await g.wait(350);
  }
  const tE = (await g.txt()).replace(/\s+/g, " ");
  check(/Play the (Deputy Governor|Minister) again/.test(tE) && /Score \d+/.test(tE), title + ": the term reaches a verdict (" + (tE.match(/(The party's candidate|On the ticket again|Dropped from the ticket|Impeached|Promoted|Term complete|Sacked)/) || ["?"])[0] + ")");
  check(risky, title + ": risky choices say so before you pick");
  const rec = await g.page.evaluate(() => JSON.parse(localStorage.getItem("sop_career") || "[]"));
  check(rec.some(c => c.office === role), title + ": the term is recorded in the career");
  check(!g.errors.length, title + ": no page errors (" + g.errors.join(" | ") + ")");
  await g.browser.close();
}
srv.close(); console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
