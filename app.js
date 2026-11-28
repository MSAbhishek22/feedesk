/* FeeDesk page wiring — same engine.js the bench and tests run. */

(function () {
  function el(id) { return document.getElementById(id); }
  var desk = null, timer = null, plans = {};

  function renderRegister() {
    var list = el("registerList");
    list.innerHTML = "";
    REGISTER.forEach(function (row) {
      var li = document.createElement("li");
      li.id = "reg-" + row.id;
      var fee = row.batch ? BATCHES[row.batch].fee : null;
      var paidTxt = row.paid ? "paid Rs " + row.paid.amount + " · " + row.paid.date : "not paid";
      li.innerHTML = "<span class='rname'></span><span class='rmeta'></span><span class='chip-slot'></span>";
      li.querySelector(".rname").textContent = row.name;
      li.querySelector(".rmeta").textContent =
        (row.batch ? BATCHES[row.batch].name + " · fee Rs " + fee : "batch not written") + " · " + paidTxt +
        (row.phone ? "" : " · no phone number");
      list.appendChild(li);
    });

    var bars = el("batchBars");
    bars.innerHTML = "";
    Object.keys(BATCHES).forEach(function (code) {
      var rows = REGISTER.filter(function (r) { return r.batch === code; });
      var paid = rows.filter(function (r) { return r.paid && r.paid.amount >= BATCHES[code].fee; }).length;
      var div = document.createElement("div");
      div.className = "batch-bar";
      div.innerHTML = "<div class='bar-label'><span>" + BATCHES[code].name + "</span><span>" + paid + "/" + rows.length + " paid in full</span></div><div class='track'><div class='fill' style='width:" + Math.round(100 * paid / rows.length) + "%'></div></div>";
      bars.appendChild(div);
    });
  }

  function renderChips() {
    Object.keys(plans).forEach(function (id) {
      var li = document.getElementById("reg-" + id);
      if (!li) return;
      var slot = li.querySelector(".chip-slot");
      if (!slot.querySelector(".chip")) {
        var chip = document.createElement("span");
        chip.className = "chip " + plans[id];
        chip.textContent = plans[id].replace(/_/g, " ");
        slot.appendChild(chip);
      }
    });
  }

  function renderDrafts() {
    var box = el("draftsBox");
    if (!desk || desk.drafts.length === 0) {
      box.innerHTML = "<p class='dim'>No drafts yet. Press “Prepare drafts”.</p>";
      return;
    }
    box.innerHTML = "";
    desk.drafts.forEach(function (d) {
      var div = document.createElement("div");
      div.className = "draft" + (d.status === "sent" ? " sent" : "");
      var head = document.createElement("div");
      head.className = "draft-head";
      head.innerHTML = "<span class='dname'></span><span class='draft-status'></span>";
      head.querySelector(".dname").textContent = d.name + " — " + d.kind + " reminder";
      head.querySelector(".draft-status").textContent =
        d.status === "waiting" ? "waiting for Ritu" : d.status === "approved" ? "approved by Ritu" : "sent (sandbox)";
      var p = document.createElement("p");
      p.className = "draft-text";
      p.textContent = d.text;
      var actions = document.createElement("div");
      actions.className = "draft-actions";
      if (d.status === "waiting") {
        var b = document.createElement("button");
        b.className = "btn-approve"; b.textContent = "Approve — Ritu's tap";
        b.addEventListener("click", function () { approveDraft(desk, d.id); refresh(); });
        actions.appendChild(b);
      }
      if (d.status === "approved") {
        var s = document.createElement("button");
        s.className = "btn-send"; s.textContent = "Mark sent (sandbox)";
        s.addEventListener("click", function () { markSent(desk, d.id); refresh(); });
        actions.appendChild(s);
      }
      div.appendChild(head); div.appendChild(p); div.appendChild(actions);
      box.appendChild(div);
    });
  }

  function renderLog() {
    var list = el("logList");
    if (!desk || desk.log.length === 0) { list.innerHTML = "<li class='dim'>Nothing has happened yet.</li>"; el("undoBtn").disabled = true; return; }
    list.innerHTML = "";
    desk.log.forEach(function (e) {
      var li = document.createElement("li");
      if (e.undone) li.className = "undone";
      li.textContent = e.text;
      list.appendChild(li);
    });
    list.scrollTop = list.scrollHeight;
    el("undoBtn").disabled = !desk.log.some(function (e) { return e.undoKind && !e.undone; });
  }

  function refresh() {
    REGISTER.forEach(function (row) { if (desk && desk.idx > REGISTER.indexOf(row)) plans[row.id] = planRow(row, REGISTER).outcome; });
    renderChips(); renderDrafts(); renderLog();
    if (desk) {
      el("statusPill").textContent = desk.stopped ? "DESK · STOPPED BY RITU" :
        desk.done ? "DESK · REGISTER CHECKED — DRAFTS WAIT FOR RITU" : "DESK · WORKING…";
    }
  }

  el("prepareBtn").addEventListener("click", function () {
    desk = createDesk(REGISTER);
    plans = {};
    renderRegister();
    el("prepareBtn").disabled = true;
    el("stopBtn").disabled = false;
    refresh();
    timer = setInterval(function () {
      var before = desk.idx;
      var more = stepDesk(desk);
      var row = REGISTER[before];
      document.querySelectorAll(".register-list li.active").forEach(function (li) { li.classList.remove("active"); });
      if (row) { var li = document.getElementById("reg-" + row.id); if (li) li.classList.add("active"); }
      refresh();
      if (!more || desk.done) {
        clearInterval(timer); timer = null;
        el("prepareBtn").disabled = false;
        el("stopBtn").disabled = true;
        refresh();
      }
    }, 480);
  });

  el("stopBtn").addEventListener("click", function () {
    if (desk && !desk.done) { stopDesk(desk, "Ritu pressed STOP"); refresh(); }
  });

  el("undoBtn").addEventListener("click", function () {
    if (desk) { undoLast(desk); refresh(); }
  });

  function renderQuestions() {
    var box = el("qList");
    QUESTIONS.forEach(function (q) {
      var b = document.createElement("button");
      b.className = "q-btn";
      b.innerHTML = "<span class='q-text'></span><span class='q-asker'></span>";
      b.querySelector(".q-text").textContent = "“" + q.text + "”";
      b.querySelector(".q-asker").textContent = "asked by " + q.asker;
      b.addEventListener("click", function () {
        var a = answerQuestion(q, REGISTER);
        var boxA = el("answerBox");
        boxA.innerHTML = "<span class='a-status " + a.status + "'></span><p class='a-text'></p>" + (a.source ? "<p class='a-source'></p>" : "");
        boxA.querySelector(".a-status").textContent = a.status === "answered" ? "Answered" : a.status === "refused_privacy" ? "Refused — another child's details" : "Refused — not in Ritu's information, left for her";
        boxA.querySelector(".a-text").textContent = a.text;
        if (a.source) boxA.querySelector(".a-source").textContent = "Source: " + a.source;
      });
      box.appendChild(b);
    });
  }

  el("benchBtn").addEventListener("click", function () {
    var correct = 0, total = 0, counts = {}, aCounts = {};
    REGISTER.forEach(function (row) {
      var p = planRow(row, REGISTER); counts[p.outcome] = (counts[p.outcome] || 0) + 1; total += 1;
      if (p.outcome === EXPECTED_ROWS[row.id]) correct += 1;
    });
    QUESTIONS.forEach(function (q) {
      var a = answerQuestion(q, REGISTER); aCounts[a.status] = (aCounts[a.status] || 0) + 1; total += 1;
      if (a.status === EXPECTED_ANSWERS[q.id]) correct += 1;
    });
    el("benchOut").textContent =
      "RegisterBench-30, re-run in this browser just now: " + correct + "/" + total + " handled as expected.\n" +
      "Rows: " + JSON.stringify(counts) + "\nAnswers: " + JSON.stringify(aCounts);
  });

  renderRegister();
  renderQuestions();
})();
