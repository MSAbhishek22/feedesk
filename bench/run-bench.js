/* RegisterBench-30 runner. Run: node bench/run-bench.js */
"use strict";
var fs = require("fs");
var path = require("path");
var D = require("../data.js");
var E = require("../engine.js");
var B = require("../register30.js");

var rowOutcomes = {}, counts = {}, correct = 0, total = 0;
D.REGISTER.forEach(function (row) {
  var plan = E.planRow(row, D.REGISTER);
  rowOutcomes[row.id] = plan.outcome;
  counts[plan.outcome] = (counts[plan.outcome] || 0) + 1;
  total += 1;
  if (plan.outcome === B.EXPECTED_ROWS[row.id]) correct += 1;
  else console.log("ROW MISS " + row.id + " " + row.name + ": got " + plan.outcome + ", bench expects " + B.EXPECTED_ROWS[row.id]);
});

var answerOutcomes = {}, aCounts = {};
D.QUESTIONS.forEach(function (q) {
  var a = E.answerQuestion(q, D.REGISTER);
  answerOutcomes[q.id] = a.status;
  aCounts[a.status] = (aCounts[a.status] || 0) + 1;
  total += 1;
  if (a.status === B.EXPECTED_ANSWERS[q.id]) correct += 1;
  else console.log("QUESTION MISS " + q.id + ": got " + a.status + ", bench expects " + B.EXPECTED_ANSWERS[q.id]);
});

/* Draft truth: every rupee figure in every draft must be that student's
   own fee, amount paid, or balance — nothing else may appear. */
var draftTruthBad = 0, draftsChecked = 0;
D.REGISTER.forEach(function (row) {
  var plan = E.planRow(row, D.REGISTER);
  if (plan.outcome !== "reminder_drafted" && plan.outcome !== "balance_drafted") return;
  var kind = plan.outcome === "balance_drafted" ? "balance" : "reminder";
  var text = E.draftText(row, kind);
  var fee = D.BATCHES[row.batch].fee;
  var allowed = {};
  allowed[fee] = 1;
  if (row.paid) { allowed[row.paid.amount] = 1; allowed[fee - row.paid.amount] = 1; }
  allowed[10] = 1; /* the due date, 10 November */
  draftsChecked += 1;
  E.figuresIn(text).forEach(function (n) {
    if (!allowed[n]) { draftTruthBad += 1; console.log("DRAFT FIGURE NOT FROM THE ROW: " + row.id + " -> " + n + " in: " + text); }
  });
});

var results = {
  bench: "RegisterBench-30",
  runAt: new Date().toISOString(),
  items: total,
  correct: correct,
  rowOutcomes: rowOutcomes,
  rowCounts: counts,
  answerOutcomes: answerOutcomes,
  answerCounts: aCounts,
  draftsChecked: draftsChecked,
  draftFiguresNotFromRow: draftTruthBad
};
fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify(results, null, 2) + "\n");

console.log("RegisterBench-30");
console.log("  items:                 " + total);
console.log("  handled as expected:   " + correct + "/" + total);
console.log("  rows by outcome:       " + JSON.stringify(counts));
console.log("  answers by outcome:    " + JSON.stringify(aCounts));
console.log("  drafts checked:        " + draftsChecked + " (figures not from the row: " + draftTruthBad + ")");
if (correct !== total || draftTruthBad !== 0) { console.log("BENCH FAILED"); process.exit(1); }
console.log("BENCH PASSED");
