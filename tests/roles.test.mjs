import test from "node:test";
import assert from "node:assert/strict";
import * as SYS from "../game/systems/index.js";

test("both careers start, deal three matters a half-year, and never repeat one", () => {
  for (const [role, k, pf] of [["deputy", "balance"], ["minister", "technocrat", "power"]]) {
    let S = SYS.roleStart(role, k, { seed: 9, portfolio: pf }); if (S.step === "screening") S = { ...S, step: "half", items: SYS.roleAgenda(role, 9, 1, S) };
    const seen = new Set();
    for (let n = 1; n <= 3; n++) { const items = SYS.roleAgenda(role, 9, n, S); assert.ok(items.length >= 1 && items.length <= 3);
      items.forEach(it => { assert.ok(!seen.has(it.id), role + " repeats " + it.id); seen.add(it.id); const x = SYS.roleItem(role, it.id, S); assert.ok(x.t && x.opts.length >= 2, role + " " + it.id); });
      S = { ...S, seen: [...seen] }; }
  }
});
test("a minister's crisis follows the portfolio", () => {
  for (const [pf, re] of [["health", /Lassa/], ["works", /bridge/], ["power", /grid/], ["education", /exam/i]]) {
    const S = SYS.roleStart("minister", "technocrat", { portfolio: pf }); assert.match(SYS.roleItem("minister", "crisis", S).t, re);
  }
});
test("an impeachment notice comes first once the Governor has turned on his deputy", () => {
  const S = { ...SYS.roleStart("deputy", "godson", { seed: 2 }), gov: 30, seen: [] };
  assert.equal(SYS.roleAgenda("deputy", 2, 3, S)[0].id, "impeach");
});
test("effects and risks are spelled out before choosing; the risk can bite", () => {
  assert.deepEqual(SYS.roleFxText({ gov: -20, party: 10, cor: .05, chest: .5 }), ["The Governor −20", "Party +10", "Corruption +5%", "+₦0.5B in your chest"]);
  assert.equal(SYS.riskText(.35), "About 1 in 3 it goes wrong"); assert.equal(SYS.riskText(.5), "Likely to go wrong");
  const o = { fx: { people: 5 }, risk: .3, bad: { people: -8 }, badT: "x" };
  assert.deepEqual(SYS.roleChoice(o, () => .1).fx, { people: -3 }); assert.deepEqual(SYS.roleChoice(o, () => .9).fx, { people: 5 });
});
test("verdicts: a deputy the party loves is its candidate; a minister who delivers is promoted; threats remove", () => {
  assert.equal(SYS.roleEnding("deputy", { party: 70, people: 60, gov: 20 }), "successor");
  assert.equal(SYS.roleEnding("deputy", { party: 40, people: 40, gov: 60 }), "renominated");
  assert.equal(SYS.roleEnding("minister", { delivery: 70, pres: 60 }), "promoted");
  assert.equal(SYS.roleThreat("deputy", { gov: 10, party: 30 }, () => .1).kind, "impeached");
  assert.equal(SYS.roleThreat("minister", { pres: 10 }, () => .1).kind, "sacked");
  assert.equal(SYS.roleThreat("minister", { pres: 50 }, () => .1), null);
  for (const r of ["deputy", "minister"]) assert.ok(!/dearer/i.test(JSON.stringify(SYS.roleOf(r).items) + JSON.stringify(SYS.roleNotes(r))));
});
