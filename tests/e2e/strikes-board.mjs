/* Two strikes at once: each union has its own roundtable, on both Today layouts (a player, 28 Nov 2026: "If there is
   more than one strike, and I open one to deal with it, I will never be able to get to the other till like 18
   months"). Run: npm run build:game, then node tests/e2e/strikes-board.mjs */
import fs from "node:fs";
import { open } from "./lib.mjs";
import { serve } from "./serve.mjs";
const srv = await serve();
let fails = 0; const check = (ok, what) => { console.log((ok ? "PASS " : "FAIL ") + what); if (!ok) fails++; };
const Y1 = JSON.parse(fs.readFileSync(new URL("./fixtures/year1-save.json", import.meta.url)));
const sv = JSON.parse(Y1.sop_save), T = sv.turn || 1;
const S = (id) => ({ id, cause: "pay", on: true, start: T, stage: 1, trust: 30, sessions: 0, rounds: { t: T, n: 0 }, lastSession: -9, mou: null, history: [] });
sv.stc = { ...(sv.stc || {}), labour: { strikes: { nlc: S("nlc"), asuu: S("asuu") } } };
for (const lite of [false, true]) {
  const g = await open(srv.port, { save: { ...Y1, sop_save: JSON.stringify(sv) }, seed: 3, test: { setupDone: true }, exp: lite ? { screen: true } : "none" });
  await g.click(/^Continue/); await g.wait(1800);
  await g.page.evaluate(() => { const b = [...document.querySelectorAll("button")].find(x => /Tunde Okafor-Ilesanmi/.test(x.textContent)); b && b.click(); }); await g.wait(800);
  await g.page.evaluate(() => window.SOP.navTest("gov")); await g.wait(800);
  for (let i = 0; i < 4; i++) { if (!(await g.click(/^(Got it|Okay|Continue)$/))) break; await g.wait(400); }
  const L = lite ? "simple Today" : "full Today";
  const btns = await g.page.evaluate(() => [...document.querySelectorAll("[data-sop-strikes] button")].filter(b => /Roundtable/.test(b.textContent)).length);
  check(btns === 2, L + ": both strikes are on the Desk, each with its own roundtable (" + btns + ")");
  // Talk to the first; the second is still open.
  await g.page.evaluate(() => [...document.querySelectorAll("[data-sop-strikes] button")].find(b => /Roundtable/.test(b.textContent)).click()); await g.wait(800);
  const opt = await g.page.evaluate(() => { const o = [...document.querySelectorAll(".ds-option")].find(b => !b.disabled); if (o) { o.click(); return o.textContent.slice(0, 40); } return null; }); await g.wait(1200);
  for (let i = 0; i < 6; i++) { if (!(await g.click(/^(Got it|Okay|Continue)$/))) break; await g.wait(400); }
  await g.page.evaluate(() => window.SOP.navTest("gov")); await g.wait(800);
  const after = await g.page.evaluate(() => [...document.querySelectorAll("[data-sop-strikes] button")].filter(b => /Roundtable/.test(b.textContent)).map(b => b.textContent.trim()));
  check(opt && after.length >= 1, L + ": after talking to one union (" + opt + "), the other's roundtable is still open (" + after.join(" | ") + ")");
  check(!g.errors.length, L + ": no page errors (" + g.errors.join(" | ") + ")");
  await g.browser.close();
}
srv.close(); console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
