# SUBMISSION DRAFT — "Agents that act. Systems that answer." (StudentChakra)

Status: build complete and verified locally on 28 Nov 2026. **Not filed.** The parent files this on the StudentChakra platform (studentchakra.com/hackathons/2, team "Abhi Solo", submissions open; the platform states submit before **1 Dec 2026, 15:30 IST**).

⚠️ **Field names below are drafted from the event brief and the Unstop listing.** The StudentChakra submission form itself could not be read from this build environment (the platform page does not render to a text fetch, and sign-in is the parent's step). **Treat every field label as "to confirm at filing"** and map the answers onto the real form.

## Fields

- **Project name:** FeeDesk
- **Team:** Abhi Solo (M S Abhishek, solo)
- **One line:** A fee-register agent for a tuition teacher: it drafts the reminders, answers the parents, and stops — out loud — at everything it is unsure of.
- **Live demo URL:** PENDING — repo creation + GitHub Pages enablement is a parent browser step. Local repo ready at `~/workspace/hackathons/studentchakra/feedesk/` (first commit inside the 28–30 Nov window).
- **Repo URL:** PENDING — same parent step. Licence MIT.
- **Demo video:** PENDING — parent records from the live UI (prepare → STOP mid-run → approve → undo → a privacy refusal).

## Who is it for, and what do they hate doing?

Ritu Sharma teaches maths to 24 students in three batches. She hates two jobs: turning her paper fee register into one WhatsApp reminder at a time, every month; and retyping the same answers — timings, fees, holidays, tests — every evening.

## What does the agent do?

It reads the register and drafts each reminder from that student's own row: the right fee, the exact balance on a part payment, the language that family uses (English, Hindi or Hinglish). Parents' questions are answered only from Ritu's published facts or the asker's own child's row, with the source shown.

## Where does it break? (the event's core question)

It is built to break safely, and the demo register makes it do so five times: a payment written twice is flagged, not reminded; a row with no phone number goes back to Ritu; a fee row for "Rohan Verma" with no batch — three boys share that name — stops the agent cold; Rs 200 recorded against a Rs 2,000 fee reads as a typo, so nothing is drafted; a parent asking about another child's fees is refused. In each case the agent writes down what it saw and why it stopped.

- **Human oversight:** every draft waits for Ritu's tap; ungrounded questions are left for her.
- **Intervention:** a STOP button halts preparation mid-register.
- **Reversibility:** every action is a log line with an undo.

## Numbers

RegisterBench-30 (18 register rows + 12 parent questions, committed in the repo, re-runnable from the demo page): **30/30 handled as expected**; every rupee figure in every draft verified to come from that student's own row (**0 invented figures**); tests **28/28**.

## Honest limits (also on screen in the demo)

Sample data, labelled. Sending is sandboxed — no real message leaves the demo; real sending would use Ritu's own WhatsApp under the same approve-first rule. Questions are topic-matched, not understood; an unrecognised phrasing is refused and left for Ritu rather than guessed at. No language model is used, on purpose, so the bench can be re-run by anyone and gives the same numbers.

## AI-use disclosure

Built with AI assistance (Claude) inside the event window (first commit 28 Nov 2026). All code is new for this event; the fleet's static-site pattern (plain JS + bench + tests) is a working style, not reused project code.
