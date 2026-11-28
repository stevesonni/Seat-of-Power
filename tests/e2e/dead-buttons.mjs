/* Every button on the main screens does something (a player, 28 Nov 2026: "some of the buttons don't work"). On each
   page, press each visible button once, from a fresh load, and check that something changed: the page, an overlay,
   the address, or the save. A button that changes nothing is reported. Run: npm run build:game, then
   node tests/e2e/dead-buttons.mjs   (PAGES=gov,econ to limit) */
import fs from "node:fs";
import { open } from "./lib.mjs";
import { serve } from "./serve.mjs";
const srv = await serve();
const Y1 = JSON.parse(fs.readFileSync(new URL("./fixtures/year1-save.json", import.meta.url)));
const PAGES = (process.env.PAGES || "gov,hub,econ,tre,prj,con,cab,min,coun,ppl,bio").split(",");
const SKIP = /^(✕|×|Close|Back|Not now|Later|Cancel|No|Skip|Got it|Okay|Continue|🔊|🔈|✨|Why\?)$/; // closers and sound toggles change little by design
const g = await open(srv.port, { save: Y1, seed: 3, test: { setupDone: true, early: true, noStrikes: true } });
await g.click(/^Continue/); await g.wait(1800);
await g.page.evaluate(() => { const b = [...document.querySelectorAll("button")].find(x => /Tunde Okafor-Ilesanmi/.test(x.textContent)); b && b.click(); }); await g.wait(800);
const fresh = async (k) => { await g.page.reload(); await g.wait(1600); await g.click(/^Continue/); await g.wait(1200); await g.page.evaluate((k) => window.SOP.navTest(k), k); await g.wait(700);
  for (let i = 0; i < 4; i++) { if (!(await g.click(/^(Got it|Okay)$/))) break; await g.wait(300); } };
const snap = () => g.page.evaluate(() => document.body.innerText.length + "|" + document.body.innerText.slice(0, 4000) + "|" + document.querySelectorAll("[role=dialog],[aria-modal]").length + "|" + location.href + "|" + (localStorage.getItem("sop_save") || "").length);
// The tab for the page you are on does nothing when pressed again, by design.
const HERE = { gov: "Today", hub: "Compound", econ: "Economy", tre: "💰 Treasury", prj: "Projects", con: "Constitution", cab: "Cabinet", min: "Ministries", coun: "Councils", ppl: "Public", bio: "Your biography" };
const dead = [];
for (const k of PAGES) {
  await fresh(k);
  const labels = await g.page.evaluate(() => [...new Set([...document.querySelectorAll("button")].filter(b => b.offsetParent && !b.disabled && b.getAttribute("aria-selected") !== "true" && b.getAttribute("aria-pressed") !== "true" && !b.getAttribute("aria-current") && !/\b(on|active|sel|selected)\b/.test(b.className || "") && getComputedStyle(b).backgroundColor !== "rgb(31, 74, 44)").map(b => (b.textContent || b.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim()).filter(Boolean))]);
  let n = 0;
  for (const L of labels.filter(l => !SKIP.test(l) && l !== HERE[k]).slice(0, 30)) {
    await fresh(k); const a = await snap();
    const hit = await g.page.evaluate((L) => { const b = [...document.querySelectorAll("button")].find(x => x.offsetParent && !x.disabled && (x.textContent || x.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim() === L); if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true; }, L);
    if (!hit) continue; n++; await g.wait(900);
    const b = await snap(); if (a === b) dead.push(k + ": " + L.slice(0, 60));
  }
  console.log("page " + k + ": " + n + " buttons pressed");
}
console.log(dead.length ? "Buttons that changed nothing:\n  " + dead.join("\n  ") : "Every button did something.");
const errs = [...new Set(g.errors)].filter(e => !/Clipboard/.test(e)); // the test browser may not write to the clipboard (Share)
console.log(errs.length ? "Page errors: " + errs.join(" | ") : "No page errors.");
await g.browser.close(); srv.close(); process.exit(dead.length || errs.length ? 1 : 0);
