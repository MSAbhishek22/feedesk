# REFERENCES.md — design references opened before building FeeDesk's UI

Opened 28 Nov 2026, before any UI code was written. Patterns and approach only — no code, template or asset from any reference is in this project. FeeDesk shares the reference pool visited for this build weekend with NightClerk (the Agentware build), but the picks and adaptations below are FeeDesk's own — deliberately a warm paper product next to NightClerk's dark console.

1. **land-book.com** (gallery) — https://land-book.com/
   Inspected: landing listings with warm editorial fields (cream and off-white product pages among the current features).
   Pattern used: a light, warm page can still read as serious software when the type and rules are disciplined.
   Adapted: FeeDesk's cream register-paper field and serif display headings. Not copied: any listed site's layout or assets.

2. **onepagelove.com** (gallery) — https://onepagelove.com/
   Inspected: one-page anatomy across the latest listings.
   Pattern used: a single page read top to bottom, like a document.
   Adapted: the desk reads like a register page — story, the four lenses, then the working desk. Not copied: any template.

3. **godly.website** (gallery) — https://godly.website/
   Inspected: the curated recent-work gallery.
   Pattern used: first-screen discipline — the person's problem stated in one breath.
   Adapted: Ritu's two evening jobs are the first thing on the page. Not copied: any featured design.

4. **21st.dev** (component library) — https://21st.dev/
   Inspected: table, badge and button component conventions.
   Pattern used: small status chips on register rows; clear primary/secondary button hierarchy for approve vs. mark-sent.
   Adapted: rebuilt in plain CSS. Not copied: no React/Tailwind source.

5. **tremorlabs/tremor** (GitHub repo) — https://github.com/tremorlabs/tremor
   Inspected: progress bars and tracker patterns.
   Pattern used: per-batch "paid in full" progress bars above the register.
   Adapted: hand-written CSS bars fed by the register data. Not copied: the repo is React; pattern reference only (also noted: quiet ~13 months).

6. **ghosh/uiGradients** (GitHub repo) — https://github.com/ghosh/uiGradients
   Inspected: `gradients.json` stop construction.
   **Background study:** warm fields stay calm when the stops are placed close and the texture does the work. FeeDesk's background is rebuilt from its own scene — a paper register: cream stops `#faf5ea → #f6ecd4 (55%) → #efdfba` with faint ruled ledger lines every 28px drawn as CSS. No named gradient shipped, no image used.

7. **dark.design** (gallery) — https://www.dark.design/
   Inspected: contrast discipline in dark product UIs.
   Pattern used: the contrast lesson, inverted — body text stays near-black green on cream; no washed-out greys for anything a judge must read.
   Adapted: text colours only. The palette itself is the opposite of this reference, on purpose.

**Differentiation (Blueprint H.5):** palette (cream paper, teacher's green ink, maroon accent — the only light product in this weekend's builds) · type (Georgia serif display over a ledger) · layout (register-first three-column desk) · motion (almost none — a register does not dance; progress fills only, reduced-motion respected) · background (ruled paper from the product's own scene).
