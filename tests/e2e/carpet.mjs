/* Below 30% party support, every member of the House on your side crosses the carpet (owner, 2 Dec 2026: "if your
   party support goes below 30% you lose every single member of the House. They cross carpet. All of them").
   Run: npm run build:game, then node tests/e2e/carpet.mjs */
import fs from "node:fs";
import { open, playUntil } from "./lib.mjs";
import { serve } from "./serve.mjs";
const srv = await serve();
let fails = 0; const check = (ok, what) => { console.log((ok ? "PASS " : "FAIL ") + what); if (!ok) fails++; };
const Y1 = JSON.parse(fs.readFileSync(new URL("./fixtures/year1-save.json", import.meta.url)));
for (const [p, expectAll] of [[25, true], [33, false]]) {
  const sv = JSON.parse(Y1.sop_save); sv.s = { ...sv.s, pStab: p, app: 50 }; sv.turn = 2;
  sv.stc = { ...(sv.stc || {}), lastTurn: 1, house: { seats: 24, loyal: 15 } };
  const g = await open(srv.port, { save: { ...Y1, sop_save: JSON.stringify(sv) }, seed: 7, test: { noStrikes: true, setupDone: true } });
  await g.click(/^Continue/); await g.wait(2500);
  await g.page.evaluate(() => { const b = [...document.querySelectorAll("button")].find(x => /Tunde Okafor-Ilesanmi/.test(x.textContent)); b && b.click(); }); await g.wait(1200);
  let H = null; await playUntil(g, () => !!H, { max: 120, onStep: async () => { try { H = await g.page.evaluate(() => { const S = window.SOP.stc || {}; return (S.lastTurn || 0) >= 2 ? S.house : null; }); } catch (e) {} } });
  if (expectAll) {
    check(H && H.loyal === 0, "party support 25%: every one of the 15 members crossed the carpet (" + JSON.stringify(H) + ")");
  } else {
    check(H && H.loyal > 0, "party support 33%: some drift, but not a mass defection (" + JSON.stringify(H) + ")");
  }
  check(!g.errors.length, "no page errors (" + g.errors.join(" | ") + ")");
  await g.browser.close();
}
srv.close(); console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
