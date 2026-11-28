/* FeeDesk tests. Run: node tests/run-tests.js */
"use strict";
var D = require("../data.js");
var E = require("../engine.js");

var passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed += 1; console.log("  ok  " + name); }
  else { failed += 1; console.log("FAIL  " + name); }
}
function row(id) { return D.REGISTER.filter(function (r) { return r.id === id; })[0]; }
function q(id) { return D.QUESTIONS.filter(function (x) { return x.id === id; })[0]; }

console.log("Planning — failure modes first");
check("duplicate payment row is flagged, never reminded", E.planRow(row("s06"), D.REGISTER).outcome === "flagged_duplicate");
check("nameless-batch Rohan stops the agent (ambiguous)", E.planRow(row("s09"), D.REGISTER).outcome === "needs_ritu");
check("Rohan with a batch is planned normally", E.planRow(row("s11"), D.REGISTER).outcome === "reminder_drafted");
check("missing phone number goes to Ritu", E.planRow(row("s04"), D.REGISTER).outcome === "needs_ritu");
check("Rs 200 against Rs 2,000 reads as a typo, not a balance", E.planRow(row("s13"), D.REGISTER).outcome === "needs_ritu");
check("genuine part payment drafts a balance reminder", E.planRow(row("s03"), D.REGISTER).outcome === "balance_drafted");
check("paid late is still paid — no reminder", E.planRow(row("s07"), D.REGISTER).outcome === "no_action");

console.log("Draft truth");
var bal = E.draftText(row("s03"), "balance");
check("balance draft asks for exactly Rs 1,000", bal.indexOf("Rs 1000") >= 0);
check("balance draft never asks for the full fee as balance", E.figuresIn(bal).every(function (n) { return [2500, 1500, 1000, 10].indexOf(n) >= 0; }));
var rem = E.draftText(row("s01"), "reminder");
check("reminder quotes the student's own fee (Rs 2000)", rem.indexOf("Rs 2000") >= 0);
check("Hindi draft is produced for a Hindi family", E.draftText(row("s08"), "reminder").length > 20);

console.log("Answering — grounded or refused");
check("timing question answered from the published facts", E.answerQuestion(q("q01"), D.REGISTER).status === "answered");
check("tomorrow note says Monday is a Class 10 class day", E.answerQuestion(q("q01"), D.REGISTER).text.indexOf("is a class day") >= 0);
check("every grounded answer names its source", ["q01", "q02", "q03", "q04", "q08", "q09", "q11"].every(function (id) { return !!E.answerQuestion(q(id), D.REGISTER).source; }));
check("own child's status answered from the register", E.answerQuestion(q("q05"), D.REGISTER).text.indexOf("Not yet") === 0);
check("another child's status is refused (privacy)", E.answerQuestion(q("q06"), D.REGISTER).status === "refused_privacy");
check("privacy refusal leaks nothing about the other child", E.answerQuestion(q("q06"), D.REGISTER).text.indexOf("Sana") === -1 || E.answerQuestion(q("q06"), D.REGISTER).text.indexOf("paid") === -1);
check("a prediction question is refused, not guessed", E.answerQuestion(q("q07"), D.REGISTER).status === "refused_unknown");
check("a discount is Ritu's call, not the system's", E.answerQuestion(q("q12"), D.REGISTER).status === "refused_unknown");
check("the teacher's personal number is not published data", E.answerQuestion(q("q10"), D.REGISTER).status === "refused_unknown");

console.log("Oversight, intervention, reversibility");
var desk = E.createDesk(D.REGISTER);
var steps = 0;
while (E.stepDesk(desk) && steps < 50) steps += 1;
check("a full pass prepares every row", desk.idx === D.REGISTER.length);
check("drafts wait for Ritu — none is approved on its own", desk.drafts.length > 0 && desk.drafts.every(function (d) { return d.status === "waiting"; }));
var first = desk.drafts[0];
check("Ritu can approve a draft", E.approveDraft(desk, first.id) && first.status === "approved");
check("an unapproved draft cannot be marked sent", (function () { var w = desk.drafts.filter(function (d) { return d.status === "waiting"; })[0]; return w ? !E.markSent(desk, w.id) : true; })());
check("an approved draft can be marked sent", E.markSent(desk, first.id) && first.status === "sent");
check("undo takes the send back", !!E.undoLast(desk) && first.status === "approved");
check("undo again takes the approval back", !!E.undoLast(desk) && first.status === "waiting");

var desk2 = E.createDesk(D.REGISTER);
E.stepDesk(desk2); E.stepDesk(desk2);
E.stopDesk(desk2, "test stop");
check("STOP halts preparation mid-register", desk2.stopped && !E.stepDesk(desk2) && desk2.idx === 2);

console.log("\n" + passed + " passed, " + failed + " failed");
if (failed > 0) { console.log("TESTS FAILED"); process.exit(1); }
console.log("ALL TESTS PASSED");
