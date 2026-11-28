# FeeDesk

**An agent that works a tuition teacher's fee register — and knows when to stop.**

Ritu Sharma teaches maths to 24 students in 3 batches. Every month she copies her paper register into WhatsApp messages one parent at a time, and every evening she retypes the same answers: class timings, fees, holidays, test dates. FeeDesk takes both jobs.

- **It acts.** It reads November's register, works out who has not paid, and drafts each reminder from that student's own row — the right fee, the right balance, the language that family uses. It sends nothing on its own: every draft waits for Ritu's tap.
- **It answers.** Parents' questions are answered only from the facts Ritu has published (timings, fee chart, holidays, tests) or from the asking parent's own child's row — and the answer shows its source. Anything else is refused in plain words and left for Ritu.

Built for **"Agents that act. Systems that answer."** (StudentChakra), team Abhi Solo.

## Run it (no install, no keys)

Open `index.html` in a browser, or serve the folder (`python3 -m http.server`). Then:

1. **Prepare drafts from the register** — watch it work row by row. Press **STOP** mid-run if you like; it halts and says so.
2. **Approve a draft** — nothing is ever approved by the agent itself. Mark it sent (sandbox), then **Undo** it from the log.
3. **Tap a parent question** — see grounded answers with sources, and plain refusals where Ritu's information runs out.

Offline checks (Node, no dependencies):

```
node tests/run-tests.js     # 28 checks
node bench/run-bench.js     # RegisterBench-30, writes bench/results.json
```

## How it maps to what this event judges

**Failure modes — how does it break?** On this register it meets five, and stops on each: a payment written twice (flagged, no reminder, no double count); a row with no phone number (cannot draft, goes to Ritu); a student whose name is shared by three boys, on a row with no batch (cannot tell which child — stops); Rs 200 recorded against a Rs 2,000 fee (reads as a typo, drafts nothing); a part payment (drafts a reminder for the exact balance, never the full fee).

**Human oversight — who stays in the loop?** Ritu. Drafts wait for her tap, one by one. Questions the system cannot ground are left for her, worded as hers to answer.

**Intervention — can someone stop it?** Yes: STOP halts preparation mid-register. Rows not yet checked stay unchecked, and the halt is written in the log.

**Reversibility — can a mistake be undone?** Every action is a log line with an undo: a draft can be withdrawn, an approval taken back, a send reversed — in order, one step at a time.

**Privacy, because parents ask:** a parent asking about *another* child's fees is refused. The system only ever speaks about the asker's own child.

## The numbers (RegisterBench-30)

30 items — the 18 register rows plus 12 parent questions, each with the handling Ritu's rules require. Measured 28 Nov 2026, re-runnable from the page:

- **Handled as expected: 30/30** — reminders drafted 7 · balance drafted 1 · correctly left alone 6 · stopped for Ritu 3 · duplicate flagged 1 · questions answered 8 · refused for privacy 1 · refused as not-in-her-information 3
- **Draft truth:** every rupee figure in every draft is that student's own fee, payment or balance — **0 invented figures** (checked mechanically in the bench)
- **Tests: 28/28 pass**, including STOP mid-register and undo of a send

## Honest limits

- Ritu, her students and the questions are **sample data**, invented for this demo and labelled on screen. A real deployment reads her actual register, with her permission.
- "Mark sent" is a sandbox step — no real message leaves this page. Real sending would use her own WhatsApp, under the same approve-first rule.
- Questions are matched to topics, not understood. An unrecognised phrasing gets the honest refusal and goes to Ritu. A wrong answer is treated as worse than no answer.
- There is no language model in this build, on purpose: the same register always gives the same desk, so the bench numbers can be checked by anyone.
- **3D is not used:** the product's real thing is a paper register and a queue of drafts. A 3D scene would be decoration here, so there is none.

## Files

- `index.html`, `styles.css`, `app.js` — the desk
- `engine.js` — planning, drafting, answering, the desk state (oversight / stop / undo)
- `data.js` — Ritu's published facts, the sample register, the sample questions
- `register30.js` — RegisterBench-30 expectations
- `bench/`, `tests/` — runner + committed results, 28 checks
- `REFERENCES.md`, `SUBMISSION_DRAFT.md`

## Licence

MIT. Sample data only — no real student, parent or phone number appears anywhere in this project.
