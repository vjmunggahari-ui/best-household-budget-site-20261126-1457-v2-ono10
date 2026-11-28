# The Alder Household — Family Budget

[![Bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/vjmunggahari-ui/best-household-budget-site-20261126-1457-v2-ono10/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/vjmunggahari-ui/best-household-budget-site-20261126-1457-v2-ono10/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A working household budget site for the Alder family, November 2026 — a genuine
redesign built to answer one question at first glance: **is the household OK this month?**

## What it does

- **Overview** — live totals strip (money in, spent, set aside, left to spend), a
  spending-by-category donut, a needs-attention list where every problem carries its
  fix beside it, budget-vs-actual bars, and the next bills due.
- **Transactions** — the full November ledger (30 entries). Add, edit, or delete a
  row and every total on every page updates at once; export CSV or JSON; reset to
  the original ledger. Edits are kept in the browser.
- **Budgets** — all 8 categories against the budget set at the start of the month,
  with over-budget flagged (Utilities ran $15 over) and the real percentage shown.
- **Bills** — all 8 November bills with due dates and paid/due-today states; mark one
  paid and the list updates. Bills are the scheduled side of ledger payments, so
  each is counted once.
- **Goals** — three savings goals with progress bars; add money to a goal and watch
  the bar move.
- **Debts** — credit card and student loan with payoff time computed from balance,
  APR, and monthly payment (12 and 28 months).
- **Reports** — six months of income vs spending as a bar chart, a month-to-month
  table, and November in numbers (daily average, biggest category, biggest payment).

Every figure is computed in the page from the ledger in `app/data.js` — no number
is typed in twice, so no two screens can disagree.

## Run it

Serve `app/` with any static server and open `index.html`, or:

```sh
python3 -m http.server --directory app 8123
```

Then open <http://127.0.0.1:8123/index.html>. No network requests, no tracking,
works on desktop and on a phone.

## Hand-in

`main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory
(`MAKEFUN_OUTPUT_DIR`, or `/output` on the grader) and writes `dossier.json`
with the kit's vendored `vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run it twice: the output is byte-identical.
