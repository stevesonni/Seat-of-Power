import test from "node:test";
import assert from "node:assert/strict";
import * as SYS from "../game/systems/index.js";
import { experimentSummary, shareSummary } from "../server/experiment.mjs";

test("a shared link carries the card's tag; deeper links are left alone", () => {
  assert.equal(SYS.shareLink("ach_builder"), "https://seatofpower.online/?c=ach_builder");
  assert.equal(SYS.shareLink("bad tag!<x>"), "https://seatofpower.online/?c=badtagx");
  assert.equal(SYS.tagShareText("Play: https://seatofpower.online", "result"), "Play: https://seatofpower.online/?c=result");
  assert.equal(SYS.tagShareText("See https://seatofpower.online/wiki", "daily"), "See https://seatofpower.online/wiki https://seatofpower.online/?c=daily");
});
test("the dashboard counts presses, confirmed sends, cancels, WhatsApp and arrivals, by player", () => {
  const P = (...ids) => Object.fromEntries(ids.map(i => [i, 1]));
  const S = { ev: {
    card_share: { players: P("a", "b", "c", "d"), values: { ach_builder: { n: 3, p: P("a", "b") }, result: { n: 2, p: P("c", "d") } } },
    card_share_sent: { players: P("a"), values: {} }, card_share_cancel: { players: P("b"), values: {} }, card_share_wa: { players: P("c"), values: {} },
    arrived_card: { players: P("x", "y"), values: { ach_builder: { n: 2, p: P("x", "y") } } },
    ending: { players: P("x"), values: { "Served two terms": { n: 1, p: P("x") } } },
    exp_front: { values: { on: { p: P("a", "c") }, off: { p: P("b", "d") } } } },
    play: { x: { s: 900 }, y: { s: 60 } } };
  const H = shareSummary(S);
  assert.deepEqual([H.pressed, H.sent, H.cancelled, H.wa, H.arrived, H.stayed, H.ended], [4, 1, 1, 1, 2, 1, 1]);
  assert.equal(H.cards[0][0], "ach_builder"); assert.equal(H.from[0][0], "ach_builder");
  const F = experimentSummary(S).find(x => x.id === "front");
  assert.equal(F.on.sharedPct, 100, "a (sent) and c (WhatsApp) both count as shared"); assert.equal(F.off.sharedPct, 0, "b cancelled, d only pressed");
  assert.equal(F.off.pressedPct, 100);
});
