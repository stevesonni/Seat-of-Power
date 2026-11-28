/* Once-a-year chances in one tray, on both Today layouts (a player, 28 Nov 2026: "I see the visit the President as a
   governor and then it's gone"). Run: npm run build:game, then node tests/e2e/opportunities.mjs */
import fs from "node:fs";
import { open } from "./lib.mjs";
import { serve } from "./serve.mjs";
const srv = await serve();
let fails = 0; const check = (ok, what) => { console.log((ok ? "PASS " : "FAIL ") + what); if (!ok) fails++; };
const Y1 = JSON.parse(fs.readFileSync(new URL("./fixtures/year1-save.json", import.meta.url)));
for (const lite of [false, true]) {
  const g = await open(srv.port, { save: Y1, seed: 3, test: { setupDone: true, early: true, noStrikes: true }, exp: lite ? { screen: true } : "none" });
  await g.click(/^Continue/); await g.wait(1800);
  await g.page.evaluate(() => { const b = [...document.querySelectorAll("button")].find(x => /Tunde Okafor-Ilesanmi/.test(x.textContent)); b && b.click(); }); await g.wait(800);
  await g.page.evaluate(() => window.SOP.navTest("gov")); await g.wait(800);
  for (let i = 0; i < 4; i++) { if (!(await g.click(/^(Got it|Okay|Continue)$/))) break; await g.wait(400); }
  const L = lite ? "simple Today" : "full Today";
  const ids = await g.page.evaluate(() => [...document.querySelectorAll("[data-sop-opp]")].map(e => e.getAttribute("data-sop-opp")));
  const t = (await g.page.evaluate(() => (document.querySelector("[data-sop-opps]") || {}).innerText || "")).replace(/\s+/g, " ");
  check(ids.includes("visit") && /they close when you end the year/.test(t), L + ": the tray lists Visit the President, and says when it closes (" + ids.join(", ") + ")");
  await g.page.evaluate(() => document.querySelector('[data-sop-opp="visit"] button').click()); await g.wait(900);
  check(/Abuja|Aso Rock|President/.test(await g.txt()) && !(await g.page.$('[data-sop-opp="visit"] button')) || /Plan|Ask/.test(await g.txt()), L + ": Plan it opens the visit");
  // The godfather visit (a player, 28 Nov 2026: "a more expanded godfather role"): costs shown, a blessing is political capital.
  if (!lite) { await g.page.evaluate(() => window.SOP.navTest("gov")); await g.wait(600); for (let i = 0; i < 3; i++) { if (!(await g.click(/^(Got it|Okay|Not this year|Close)$/))) break; await g.wait(300); }
    const hasGf = await g.page.$('[data-sop-opp="gf"] button');
    check(!!hasGf, "the tray offers a visit to the godfather");
    if (hasGf) { await g.page.evaluate(() => document.querySelector('[data-sop-opp="gf"] button').click()); await g.wait(1200);
      const tg = (await g.txt()).replace(/\s+/g, " ");
      check(/What do you bring him\?/.test(tg) && /Ask for his blessing/.test(tg) && /\+1 political capital/.test(tg) && /About 1 in 3: he turns against you/.test(tg), "the visit shows four choices with their costs and risks");
      await g.page.evaluate(() => { const b = [...document.querySelectorAll("button")].find(x => /Bring an envelope/.test(x.textContent)); b && b.click(); }); await g.wait(1200);
      check(/He smiles|Relationship/.test(await g.txt()), "a choice gives its result"); } }
  if (process.env.SH && !lite) { await g.page.evaluate(() => document.querySelector("[data-sop-opps]").scrollIntoView({ block: "center" })); await g.page.screenshot({ path: process.env.SH + "/opps.png" }); }
  check(!g.errors.length, L + ": no page errors (" + g.errors.join(" | ") + ")");
  await g.browser.close();
}
srv.close(); console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
