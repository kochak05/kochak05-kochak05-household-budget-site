# HomeLedger — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/kochak05/kochak05-kochak05-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/kochak05/kochak05-kochak05-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site for the Hartono family (Maya & Daniel, with Sofia, 9, and Ben, 6), built for make.fun's **"Make the best household budget site"** bounty ([best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457)). It runs in a web browser from static files with no network request, on a desktop and on a phone.

![HomeLedger dashboard](screenshots/1-dashboard.jpg)

## The household's November 2026

Income **$4,850.00** (Maya's salary $2,900, Daniel's salary $1,750, freelance deliveries $200). Spending **$3,883.92** across 42 transactions, leaving **$966.08**. Every figure on the site is computed from the same transaction list, so the dashboard, budget bars and reports always agree — run `node main.ts --verify` to check the books.

## What it does

- **Dashboard** — month overview: income vs spending, amount left, savings rate (13.4%), budget at a glance, biggest categories, latest transactions, savings and upcoming bills, and three things worth knowing this month.
- **Transactions** — all 42 transactions, newest first. Filter by category, search descriptions, add a transaction (it updates every total at once), delete one, or reset the demo data. Additions are saved in the browser only.
- **Budget** — 10 categories (Housing, Groceries, Transport, Utilities, Dining Out, Entertainment, Health, Clothing, Savings, Household & Personal), each with budgeted vs spent, a progress bar and what is left. Housing and Savings used their whole budget; Groceries is $35.68 under.
- **Savings Goals** — Emergency Fund ($4,250 of $6,000), Family Holiday ($1,125 of $1,800), College Fund ($2,340 of $10,000). Add money to a goal and its progress updates.
- **Bills** — 7 December bills ($1,577.99 to pay, starting with rent on 1 December). Mark a bill paid and the totals update.
- **Reports** — income vs spending for September–November 2026 as a chart, a category breakdown of November's spending, and an income breakdown by source.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

## Files

- `app/` — the site as static files: `index.html`, `style.css`, `main.js` (routing, rendering and all the arithmetic), `data.js` (the household's figures). No build step, no external fonts, scripts or images.
- `main.ts` — the entry program: copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json`. `node main.ts --verify` re-adds the books from `app/data.js` and checks the screenshots.
- `screenshots/` — 4 real renders of the site in a browser: dashboard, budget, reports, and transactions on a phone (390×844).
- `vendor/makefun-frontend.ts` — the kit's copy, unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?ref=249w03hp&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
