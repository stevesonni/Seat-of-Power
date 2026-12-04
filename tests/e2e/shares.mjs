/* Sharing, counted honestly (owner, 4 Dec 2026: "are people sharing their cards outside the game?"). On the real
   server: a card's link opens the landing page and the game then reports the arrival; a share the phone confirms
   counts as sent, a closed one as cancelled; a web player's events reach the server.
   Run: npm run build:game, then node tests/e2e/shares.mjs */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { open } from "./lib.mjs";
let fails = 0; const check = (ok, what) => { console.log((ok ? "PASS " : "FAIL ") + what); if (!ok) fails++; };
const port = 19800 + Math.floor(Math.random() * 90), data = fs.mkdtempSync(path.join(os.tmpdir(), "share-e2e-"));
const srv = spawn(process.execPath, ["server/vatar-server.mjs"], { env: { ...process.env, PORT: String(port), DATA_DIR: data, VATAR_SECRET: "", LANDING_ALL: "1" }, stdio: "ignore" });
for (let i = 0; i < 50; i++) { try { await fetch("http://127.0.0.1:" + port + "/health"); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }
const sent = []; const watch = (g) => g.page.on("request", r => { if (/\/api\/(open\/)?track$/.test(r.url())) try { (JSON.parse(r.postData() || "{}").items || []).forEach(x => sent.push(x.event + ":" + x.value)); } catch (e) {} });

// 1. The link a card carries: the landing page, then the game reports where they came from.
{ const g = await open(port, { seed: 3 }); watch(g);
  await g.page.goto("http://localhost:" + port + "/?c=ach_builder"); await g.wait(1500);
  check(!/\/play/.test(g.page.url()) && /Play free|Play now/i.test(await g.txt()), "a card's link opens the landing page (" + g.page.url() + ")");
  check(await g.page.evaluate(() => /ach_builder/.test(localStorage.getItem("sop_from_card") || "")), "the landing page keeps the card's tag");
  await g.page.goto("http://localhost:" + port + "/play"); await g.wait(4500);
  check(sent.includes("arrived_card:ach_builder"), "the game reports the arrival from that card (" + sent.filter(x => /arrived/.test(x)).join(", ") + ")");
  await g.page.reload(); await g.wait(3500);
  check(sent.filter(x => /^arrived_card/.test(x)).length === 1, "only once per device");
  await g.browser.close(); }

// 2. A share the phone confirms, and one that is closed.
for (const [mode, ev] of [["ok", "card_share_sent"], ["abort", "card_share_cancel"]]) {
  sent.length = 0; const g = await open(port, { seed: 3, test: {} }); watch(g);
  await g.page.addInitScript((mode) => { navigator.canShare = () => true; navigator.share = () => mode === "ok" ? Promise.resolve() : Promise.reject(Object.assign(new Error("x"), { name: "AbortError" })); window.__shared = []; const S0 = navigator.share; navigator.share = (o) => { window.__shared.push(o.text); return S0(o); }; }, mode);
  await g.page.goto("http://localhost:" + port + "/play"); await g.wait(2500);
  await g.page.evaluate(() => window.SOP_sendCardTest({ tag: "ach_test", png: () => new Promise(r => { const c = document.createElement("canvas"); c.width = c.height = 4; c.toBlob(r); }), text: "I did it! Play: https://seatofpower.online" })); await g.wait(2500);
  const txt = await g.page.evaluate(() => window.__shared[0] || "");
  check(sent.includes("card_share:ach_test") && sent.includes(ev + ":ach_test"), mode === "ok" ? "a confirmed share counts as sent" : "a closed share sheet counts as cancelled, not sent");
  if (mode === "ok") check(/seatofpower\.online\/\?c=ach_test/.test(txt), "the shared text carries the tagged link (" + txt + ")");
  await g.browser.close(); }

// 3. The server kept them, under anonymous web ids (it saves its counts every few seconds).
for (let i = 0; i < 40 && !fs.existsSync(path.join(data, "stats.json")); i++) await new Promise(r => setTimeout(r, 500));
await new Promise(r => setTimeout(r, 12000)); // one save cycle after the last event
const stats = JSON.parse(fs.readFileSync(path.join(data, "stats.json"), "utf8"));
check(!!(stats.ev && stats.ev.arrived_card && stats.ev.card_share_sent && stats.ev.card_share_cancel), "the server counted the web player's arrival, send and cancel");
console.log("  stats events: " + Object.keys(stats.ev || {}).join(", ")); srv.kill(); console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
