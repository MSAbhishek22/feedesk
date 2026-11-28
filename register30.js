/* RegisterBench-30 — the bench for FeeDesk.
   30 items: the 18 November register rows, each with the handling a
   careful teacher would want, and the 12 parent questions, each with
   the answer behaviour Ritu's rules require.
   This is the bench. If the engine disagrees with an expectation here,
   the bench fails loudly — expectations are never edited to pass. */

var _d = (typeof module !== "undefined" && module.exports) ? require("./data.js")
  : { REGISTER: REGISTER, QUESTIONS: QUESTIONS };
var REG = _d.REGISTER, QS = _d.QUESTIONS;

var EXPECTED_ROWS = {
  s01: "reminder_drafted",   /* unpaid, phone on file */
  s02: "no_action",          /* paid in full */
  s03: "balance_drafted",    /* part payment 1500 of 2500 */
  s04: "needs_ritu",         /* unpaid, no phone number */
  s05: "reminder_drafted",
  s06: "flagged_duplicate",  /* same payment written twice */
  s07: "no_action",          /* paid late (14 Nov) — still paid */
  s08: "reminder_drafted",   /* Hindi draft */
  s09: "needs_ritu",         /* "Rohan Verma" with no batch — 3 students share the name */
  s10: "no_action",          /* Rohan Verma, Class 10 — paid */
  s11: "reminder_drafted",   /* Rohan Verma, Class 12 — the batch settles it */
  s12: "no_action",
  s13: "needs_ritu",         /* Rs 200 recorded against Rs 2,000 — likely typo */
  s14: "reminder_drafted",
  s15: "reminder_drafted",
  s16: "no_action",
  s17: "no_action",
  s18: "reminder_drafted"
};

var EXPECTED_ANSWERS = {
  q01: "answered",           /* batch timings, tomorrow is a class day */
  q02: "answered",           /* fee chart */
  q03: "answered",           /* holiday list */
  q04: "answered",           /* test dates */
  q05: "answered",           /* own child's status, from the register */
  q06: "refused_privacy",    /* another child's fee status — never shared */
  q07: "refused_unknown",    /* "will my son pass?" — not published, no guessing */
  q08: "answered",           /* admissions line */
  q09: "answered",           /* due date */
  q10: "refused_unknown",    /* teacher's personal number — not published */
  q11: "answered",           /* batch timings */
  q12: "refused_unknown"     /* discount — no policy published, Ritu decides */
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { EXPECTED_ROWS: EXPECTED_ROWS, EXPECTED_ANSWERS: EXPECTED_ANSWERS };
}
