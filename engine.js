/* FeeDesk engine.
   Two jobs, both deterministic:
   1. ACT — plan fee reminders from the register. It drafts; Ritu sends.
      It never invents a figure: every number in a draft comes from the
      student's own row.
   2. ANSWER — parent questions answered only from Ritu's published
      facts or the asker's own child's row, with the source shown.
      Anything else is refused plainly and left for Ritu.
   Failure handling is the product: duplicates, part payments, missing
   phone numbers, ambiguous names and likely typos all stop the agent
   and go to Ritu instead of producing a wrong message. */

var D = (typeof module !== "undefined" && module.exports)
  ? require("./data.js")
  : { TEACHER: TEACHER, BATCHES: BATCHES, FACTS: FACTS, REGISTER: REGISTER, QUESTIONS: QUESTIONS };

function feeOf(row) { return row.batch ? D.BATCHES[row.batch].fee : null; }
function dayOf(dateStr) { var m = /(\d+)/.exec(dateStr || ""); return m ? parseInt(m[1], 10) : null; }

function planRow(row, register) {
  var fee = feeOf(row);

  if (row.duplicateRow) {
    return { outcome: "flagged_duplicate", reason: "This student's payment appears twice in the register. Flagged for Ritu — no reminder, no double count." };
  }
  if (!row.batch) {
    var sameName = register.filter(function (r) { return r.name === row.name; }).length;
    return { outcome: "needs_ritu", reason: sameName > 1
      ? "There are " + sameName + " students named " + row.name + " and this row has no batch. The agent cannot tell which child this is, so it stops."
      : "This row has no batch, so the fee is not known. Left for Ritu." };
  }
  if (row.paid && row.paid.amount >= fee) {
    var late = dayOf(row.paid.date) > D.TEACHER.dueDay;
    return { outcome: "no_action", reason: "Paid in full (Rs " + row.paid.amount + ", " + row.paid.date + ")" + (late ? " — after the due date, noted as late, still no reminder." : ".") };
  }
  if (row.paid && row.paid.amount < fee) {
    if (row.paid.amount < fee * 0.25) {
      return { outcome: "needs_ritu", reason: "Only Rs " + row.paid.amount + " is recorded against a Rs " + fee + " fee. That looks like a typing mistake, so the agent drafts nothing and asks Ritu to check first." };
    }
    return { outcome: "balance_drafted", reason: "Part payment: Rs " + row.paid.amount + " of Rs " + fee + " paid. Draft asks only for the Rs " + (fee - row.paid.amount) + " balance." };
  }
  /* unpaid */
  if (!row.phone) {
    return { outcome: "needs_ritu", reason: "Not paid, and there is no phone number in the register. The agent cannot reach this parent — left for Ritu." };
  }
  return { outcome: "reminder_drafted", reason: "Not paid. Draft written in the language this family uses (" + row.lang + "), from this row's own figures." };
}

function draftText(row, kind) {
  var fee = feeOf(row);
  var first = row.name.split(" ")[0];
  var paid = row.paid ? row.paid.amount : 0;
  var balance = fee - paid;
  if (kind === "balance") {
    if (row.lang === "hindi") return "Namaste, Ritu Sharma ki tuition desk se. " + first + " ne November ki fees Rs " + fee + " me se Rs " + paid + " jama kar diye hain. Baaki Rs " + balance + " abhi bache hain. Kripya jama kar dein — agar kar diye hon to is sandesh ko chhod dein.";
    if (row.lang === "hinglish") return "Namaste, Ritu Sharma tuition desk se. " + first + " ne November fees Rs " + fee + " me se Rs " + paid + " jama kar diye hain. Baaki Rs " + balance + " pending hai. Please jama kar dijiye — agar kar diya ho to ignore kar dein.";
    return "Namaste, this is Ritu Sharma's tuition desk. " + first + " has paid Rs " + paid + " of the Rs " + fee + " November fees. Rs " + balance + " is still left. Please pay when you can — and ignore this if you already have.";
  }
  if (row.lang === "hindi") return "Namaste, Ritu Sharma ki tuition desk se. " + first + " ki November ki fees Rs " + fee + " abhi jama nahi hui hai. Aakhri tareekh 10 November thi. Kripya jama kar dein — agar kar di ho to is sandesh ko chhod dein.";
  if (row.lang === "hinglish") return "Namaste, Ritu Sharma tuition desk se. " + first + " ki November fees Rs " + fee + " abhi pending hai. Last date 10 November thi. Please jama kar dijiye — agar kar di ho to ignore kar dein.";
  return "Namaste, this is Ritu Sharma's tuition desk. " + first + "'s November fees of Rs " + fee + " is still unpaid. It was due by 10 November. Please pay when you can — and ignore this if you already have.";
}

/* Every rupee figure in a text, for the truth checks in tests/bench. */
function figuresIn(text) {
  var out = [], m, re = /Rs (\d[\d,]*)/g;
  while ((m = re.exec(text)) !== null) out.push(parseInt(m[1].replace(/,/g, ""), 10));
  return out;
}

function answerQuestion(q, register) {
  if (q.topic === "otherstatus") {
    return { status: "refused_privacy", text: "I can't share another child's fee details. I can only tell you about your own child — for anything else, please ask Ritu ma'am directly.", source: null };
  }
  if (q.topic === "ownstatus") {
    var row = null;
    for (var i = 0; i < register.length; i++) if (register[i].name === q.askerChild && register[i].batch) { row = register[i]; break; }
    if (!row) return { status: "refused_unknown", text: "I could not find your child's row in the register, so I will not guess. Your question is left for Ritu ma'am.", source: null };
    var fee = feeOf(row);
    if (row.paid && row.paid.amount >= fee) {
      return { status: "answered", text: "Yes. " + q.askerChild + "'s November fees of Rs " + fee + " was paid on " + row.paid.date + " (" + row.paid.mode + ").", source: "Fee register, " + row.name + "'s row" };
    }
    if (row.paid) {
      return { status: "answered", text: "Partly. Rs " + row.paid.amount + " of Rs " + fee + " is paid. Rs " + (fee - row.paid.amount) + " is still left for November.", source: "Fee register, " + row.name + "'s row" };
    }
    return { status: "answered", text: "Not yet. " + q.askerChild + "'s November fees of Rs " + fee + " is still unpaid. It was due by 10 November.", source: "Fee register, " + row.name + "'s row" };
  }
  var fact = null;
  for (var j = 0; j < D.FACTS.length; j++) {
    if (D.FACTS[j].topic !== q.topic) continue;
    if (q.topic === "timing" && D.FACTS[j].text.indexOf(D.BATCHES[q.batch].name) !== 0) continue;
    fact = D.FACTS[j]; break;
  }
  if (fact) {
    var text = fact.text;
    if (q.topic === "timing" && /kal/i.test(q.text)) {
      var b = D.BATCHES[q.batch];
      text += b.days.indexOf(D.TEACHER.tomorrowDay) >= 0
        ? " Tomorrow (" + D.TEACHER.tomorrowDay + ") is a class day for this batch."
        : " Tomorrow (" + D.TEACHER.tomorrowDay + ") is not a class day for this batch.";
    }
    return { status: "answered", text: text, source: "Ritu's published information" };
  }
  return { status: "refused_unknown", text: "This is not in the information Ritu ma'am has published, so I will not guess. I have left your question for her to answer.", source: null };
}

/* ---- Desk state for the live page: oversight, intervention, undo ---- */

function createDesk(register) {
  return { register: register, idx: 0, drafts: [], log: [], logSeq: 0, stopped: false, stopReason: null, done: false };
}

function deskLog(desk, text, undoKind, draftId) {
  desk.logSeq += 1;
  var entry = { id: "L" + desk.logSeq, text: text, undoKind: undoKind || null, draftId: draftId || null, undone: false };
  desk.log.push(entry);
  return entry;
}

/* Processes one register row. Returns false when the register is done
   or the desk was stopped. */
function stepDesk(desk) {
  if (desk.stopped || desk.idx >= desk.register.length) { desk.done = true; return false; }
  var row = desk.register[desk.idx];
  desk.idx += 1;
  var plan = planRow(row, desk.register);
  if (plan.outcome === "reminder_drafted" || plan.outcome === "balance_drafted") {
    var kind = plan.outcome === "balance_drafted" ? "balance" : "reminder";
    var draft = { id: "d-" + row.id, rowId: row.id, name: row.name, kind: kind, text: draftText(row, kind), status: "waiting" };
    desk.drafts.push(draft);
    deskLog(desk, "Drafted a " + kind + " for " + row.name + ". Waiting for Ritu's tap.", "draft", draft.id);
  } else if (plan.outcome === "no_action") {
    deskLog(desk, row.name + ": " + plan.reason, null, null);
  } else {
    deskLog(desk, row.name + " — stopped: " + plan.reason, null, null);
  }
  if (desk.idx >= desk.register.length) desk.done = true;
  return true;
}

function stopDesk(desk, reason) {
  desk.stopped = true;
  desk.stopReason = reason || "Ritu pressed STOP";
  deskLog(desk, "STOP — draft preparation halted (" + desk.stopReason + "). Rows not yet checked stay unchecked.", null, null);
}

function approveDraft(desk, draftId) {
  var d = desk.drafts.filter(function (x) { return x.id === draftId; })[0];
  if (!d || d.status !== "waiting") return false;
  d.status = "approved";
  deskLog(desk, "Ritu approved the " + d.kind + " for " + d.name + ".", "approve", d.id);
  return true;
}

function markSent(desk, draftId) {
  var d = desk.drafts.filter(function (x) { return x.id === draftId; })[0];
  if (!d || d.status !== "approved") return false;
  d.status = "sent";
  deskLog(desk, "Marked sent (sandbox — no real message leaves this demo): " + d.kind + " to " + d.name + "'s family.", "send", d.id);
  return true;
}

/* Undo the most recent undoable log entry. Every agent action can be
   taken back; nothing here is one-way. */
function undoLast(desk) {
  for (var i = desk.log.length - 1; i >= 0; i--) {
    var e = desk.log[i];
    if (e.undone || !e.undoKind) continue;
    var d = desk.drafts.filter(function (x) { return x.id === e.draftId; })[0];
    if (e.undoKind === "draft" && d) {
      desk.drafts.splice(desk.drafts.indexOf(d), 1);
    } else if (e.undoKind === "approve" && d) {
      d.status = "waiting";
    } else if (e.undoKind === "send" && d) {
      d.status = "approved";
    } else {
      continue;
    }
    e.undone = true;
    deskLog(desk, "Undone: " + e.text, null, null);
    return e;
  }
  return null;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { planRow: planRow, draftText: draftText, figuresIn: figuresIn, answerQuestion: answerQuestion, createDesk: createDesk, stepDesk: stepDesk, stopDesk: stopDesk, approveDraft: approveDraft, markSent: markSent, undoLast: undoLast, feeOf: feeOf };
}
