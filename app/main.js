// HomeLedger — the Hartono household budget, November 2026.
// A single-page app with hash routes (#/, #/transactions, #/budget,
// #/goals, #/bills, #/reports). Every figure is computed from app/data.js
// plus the household's own additions saved in localStorage, so the
// dashboard, budget bars, reports and transaction list can never disagree.

import { HOUSEHOLD, INCOME, CATEGORIES, TRANSACTIONS, GOALS, BILLS, MONTHLY_HISTORY, TIPS } from "./data.js";

const STORE_KEY = "homeledger-v1";

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { added: [], deleted: [], goalAdded: {}, paidBills: [] };
    const s = JSON.parse(raw);
    return {
      added: Array.isArray(s.added) ? s.added : [],
      deleted: Array.isArray(s.deleted) ? s.deleted : [],
      goalAdded: s.goalAdded && typeof s.goalAdded === "object" ? s.goalAdded : {},
      paidBills: Array.isArray(s.paidBills) ? s.paidBills : [],
    };
  } catch {
    return { added: [], deleted: [], goalAdded: {}, paidBills: [] };
  }
}

let store = loadStore();
function saveStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* private mode: the page still works for this visit */ }
}

let notice = "";
let txFilter = { category: "all", search: "" };

// ---------- money and dates ----------

const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money0 = (n) => "$" + Math.round(n).toLocaleString("en-US");
const pct = (n) => (n * 100).toFixed(1) + "%";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function fmtDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function fmtDue(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// ---------- the numbers, always computed from the same list ----------

function allTransactions() {
  const deleted = new Set(store.deleted);
  const list = TRANSACTIONS.filter((t) => !deleted.has(t.id)).concat(store.added);
  return list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
}
function totals() {
  const txs = allTransactions();
  const income = INCOME.reduce((s, i) => s + i.amount, 0);
  const spent = txs.reduce((s, t) => s + t.amount, 0);
  const byCat = {};
  for (const c of CATEGORIES) byCat[c.id] = 0;
  for (const t of txs) if (byCat[t.category] !== undefined) byCat[t.category] += t.amount;
  const budgetTotal = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const saved = byCat.savings || 0;
  return { txs, income, spent, byCat, budgetTotal, left: income - spent, savingsRate: saved / income, unallocated: income - budgetTotal };
}
function catLabel(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.label : id;
}
function goalSaved(g) {
  return g.saved + (store.goalAdded[g.id] || 0);
}

// ---------- router ----------

const view = document.getElementById("view");
const ROUTES = {
  "": renderDashboard,
  transactions: renderTransactions,
  budget: renderBudget,
  goals: renderGoals,
  bills: renderBills,
  reports: renderReports,
};

function route() {
  const hash = location.hash.replace(/^#\/?/, "").split("?")[0];
  const fn = ROUTES[hash] || renderDashboard;
  document.querySelectorAll(".main-nav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === (ROUTES[hash] ? hash : ""));
  });
  fn();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

function head(title, lede) {
  return `<div class="page-head"><h1>${title}</h1><p class="lede">${lede}</p></div>` +
    (notice ? `<p class="notice" role="status">${esc(notice)}</p>` : "");
}
function clearNotice() { notice = ""; }

// ---------- shared pieces ----------

function statCard(label, value, sub, cls) {
  return `<div class="card stat${cls ? " " + cls : ""}"><div class="label">${label}</div><div class="value">${value}</div><p class="sub">${sub}</p></div>`;
}
function barRow(label, spent, budget, color) {
  const ratio = budget > 0 ? spent / budget : 0;
  const w = Math.min(100, ratio * 100);
  const cls = ratio > 1 ? "over" : ratio === 1 ? "full" : "";
  const state = ratio > 1
    ? `<span class="over-text">${money(spent - budget)} over budget</span>`
    : ratio === 1
      ? `<span class="left-text">Budget fully used</span>`
      : `<span class="left-text">${money(budget - spent)} left</span>`;
  return `<div style="margin-bottom:16px">
    <div class="bar-row"><span><b>${label}</b></span><span>${money(spent)} of ${money(budget)}</span></div>
    <div class="bar ${cls}" role="img" aria-label="${label}: ${money(spent)} spent of ${money(budget)} budgeted"><span style="width:${w.toFixed(1)}%;${color ? "background:" + color : ""}"></span></div>
    <div class="bar-row"><span class="muted small">${pct(ratio)} of budget</span><span>${state}</span></div>
  </div>`;
}
function txTable(txs) {
  if (!txs.length) return `<p>No transactions match. Try clearing the search or choosing a different category.</p>`;
  const rows = txs.map((t) => `<tr>
    <td>${fmtDate(t.date)}</td>
    <td>${esc(t.description)}</td>
    <td><span class="pill">${esc(catLabel(t.category))}</span></td>
    <td class="num">${money(t.amount)}</td>
    <td><button class="danger" data-delete="${esc(t.id)}" type="button">Delete</button></td>
  </tr>`).join("");
  return `<div class="table-wrap"><table>
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th><span class="small">Action</span></th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>`;
}

// ---------- Dashboard ----------

function renderDashboard() {
  const t = totals();
  const recent = t.txs.slice(0, 5);
  const upcoming = BILLS.filter((b) => !store.paidBills.includes(b.id))
    .sort((a, b) => (a.due < b.due ? -1 : 1)).slice(0, 3);
  const over = CATEGORIES.filter((c) => t.byCat[c.id] >= c.budget);
  const goalsTotal = GOALS.reduce((s, g) => s + goalSaved(g), 0);
  const goalsTarget = GOALS.reduce((s, g) => s + g.target, 0);
  view.innerHTML = head(
    `${HOUSEHOLD.name} — ${HOUSEHOLD.month}`,
    `${HOUSEHOLD.members}. Income this month ${money(t.income)}; ${t.txs.length} transactions recorded through 27 November. Every figure below is added up from the same transaction list you can check on the Transactions page.`,
  ) + `
  <div class="grid grid-4" style="margin-bottom:16px">
    ${statCard("Income", money(t.income), "2 salaries + freelance", "good")}
    ${statCard("Spent", money(t.spent), `Across ${CATEGORIES.length} categories`, "")}
    ${statCard("Left", money(t.left), `Includes ${money(t.unallocated)} never budgeted`, "good")}
    ${statCard("Savings rate", pct(t.savingsRate), `${money(t.byCat.savings)} moved to savings`, "good")}
  </div>
  <div class="grid grid-2">
    <section class="card">
      <h2>Budget at a glance</h2>
      ${barRow("Housing", t.byCat.housing, 1450, "#2f6f5e")}
      ${barRow("Groceries", t.byCat.groceries, 620, "#4a8c3f")}
      ${barRow("Transport", t.byCat.transport, 340, "#2b6cb0")}
      <p style="margin:4px 0 0"><a href="#/budget">See all ${CATEGORIES.length} budgets &rarr;</a></p>
    </section>
    <section class="card">
      <h2>Where the money went</h2>
      <p class="muted">Biggest categories in ${HOUSEHOLD.monthShort}, by amount spent.</p>
      ${[...CATEGORIES].sort((a, b) => t.byCat[b.id] - t.byCat[a.id]).slice(0, 5).map((c) =>
        `<div class="row-between" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>${c.label}</span><span class="amount">${money(t.byCat[c.id])} <span class="muted small">(${pct(t.byCat[c.id] / t.spent)} of spending)</span></span></div>`).join("")}
      <p style="margin:12px 0 0"><a href="#/reports">Full reports and charts &rarr;</a></p>
    </section>
    <section class="card">
      <h2>Latest transactions</h2>
      <ul class="link-list">
        ${recent.map((x) => `<li><div class="row-between"><span>${esc(x.description)}</span><span class="amount">${money(x.amount)}</span></div><span class="muted small">${fmtDate(x.date)} · ${esc(catLabel(x.category))}</span></li>`).join("")}
      </ul>
      <p style="margin:12px 0 0"><a href="#/transactions">All ${t.txs.length} transactions &rarr;</a></p>
    </section>
    <section class="card">
      <h2>Savings &amp; bills</h2>
      <p><strong>${money(goalsTotal)}</strong> saved across ${GOALS.length} goals, of ${money(goalsTarget)} — ${pct(goalsTotal / goalsTarget)} of the way there. <a href="#/goals">See the goals &rarr;</a></p>
      <h3>Coming up</h3>
      <ul class="link-list">
        ${upcoming.map((b) => `<li><div class="row-between"><span>${esc(b.name)}</span><span class="amount">${money(b.amount)}</span></div><span class="muted small">Due ${fmtDue(b.due)}</span></li>`).join("")}
      </ul>
      <p style="margin:12px 0 0"><a href="#/bills">All December bills &rarr;</a></p>
      ${over.length ? `<p class="small" style="margin-top:12px">Budgets fully used: ${over.map((c) => c.label).join(", ")}.</p>` : ""}
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Three things worth knowing this month</h2>
    ${TIPS.map((tip) => `<div class="tip"><h3>${tip.title}</h3><p style="margin:0">${tip.body}</p></div>`).join("")}
  </section>`;
  clearNotice();
}

// ---------- Transactions ----------

function renderTransactions() {
  const t = totals();
  const filtered = t.txs.filter((x) =>
    (txFilter.category === "all" || x.category === txFilter.category) &&
    (txFilter.search === "" || x.description.toLowerCase().includes(txFilter.search.toLowerCase())));
  const catOptions = `<option value="all">All categories</option>` +
    CATEGORIES.map((c) => `<option value="${c.id}"${txFilter.category === c.id ? " selected" : ""}>${c.label}</option>`).join("");
  view.innerHTML = head(
    "Transactions",
    `All ${t.txs.length} transactions for ${HOUSEHOLD.monthShort}, newest first — ${money(t.spent)} in total. Add one below and every total on the site updates at once.`,
  ) + `
  <div class="card" style="margin-bottom:16px">
    <h2>Add a transaction</h2>
    <form id="add-tx">
      <div class="form-grid">
        <div><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="2026-11-27" min="2026-11-01" max="2026-11-30" required></div>
        <div class="wide"><label for="tx-desc">Description</label><input id="tx-desc" name="description" type="text" maxlength="80" placeholder="e.g. GreenMart weekly shop" required></div>
        <div><label for="tx-cat">Category</label><select id="tx-cat" name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select></div>
        <div><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" min="0.01" max="100000" step="0.01" placeholder="0.00" required></div>
        <div><label for="tx-note" class="small muted">Income is fixed for this month</label><button type="submit">Add transaction</button></div>
      </div>
      <p id="tx-error" class="error" role="alert"></p>
    </form>
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="field"><label for="tx-filter-cat">Category</label><select id="tx-filter-cat">${catOptions}</select></div>
      <div class="field"><label for="tx-search">Search descriptions</label><input id="tx-search" type="search" placeholder="e.g. GreenMart" value="${esc(txFilter.search)}"></div>
      <div><button class="secondary" id="tx-reset" type="button">Reset demo data</button></div>
    </div>
    <p class="muted">Showing <strong>${filtered.length}</strong> of ${t.txs.length} transactions — <strong>${money(filtered.reduce((s, x) => s + x.amount, 0))}</strong>.</p>
    ${txTable(filtered)}
  </div>`;
  document.getElementById("add-tx").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const desc = form.description.value.trim();
    const amount = Number(form.amount.value);
    const err = document.getElementById("tx-error");
    if (!desc) { err.textContent = "Please write a short description."; return; }
    if (!Number.isFinite(amount) || amount <= 0) { err.textContent = "Please enter an amount above $0.00."; return; }
    const tx = { id: "u" + Date.now(), date: form.date.value || "2026-11-27", description: desc, category: form.category.value, amount: Math.round(amount * 100) / 100 };
    store.added.push(tx);
    saveStore();
    notice = `Added ${tx.description} — ${money(tx.amount)} (${catLabel(tx.category)}). Totals updated.`;
    renderTransactions();
  });
  document.getElementById("tx-filter-cat").addEventListener("change", (e) => { txFilter.category = e.target.value; renderTransactions(); });
  document.getElementById("tx-search").addEventListener("input", (e) => { txFilter.search = e.target.value; renderTransactions(); const s = document.getElementById("tx-search"); s.focus(); s.setSelectionRange(s.value.length, s.value.length); });
  document.getElementById("tx-reset").addEventListener("click", () => {
    store = { added: [], deleted: [], goalAdded: {}, paidBills: [] };
    saveStore();
    txFilter = { category: "all", search: "" };
    notice = "Demo data reset — back to the original November figures.";
    renderTransactions();
  });
  view.querySelectorAll("[data-delete]").forEach((btn) => btn.addEventListener("click", () => {
    const id = btn.dataset.delete;
    const tx = allTransactions().find((x) => x.id === id);
    if (!tx) return;
    if (tx.id.startsWith("u")) store.added = store.added.filter((x) => x.id !== id);
    else store.deleted.push(id);
    saveStore();
    notice = `Deleted ${tx.description} — ${money(tx.amount)}. Totals updated.`;
    renderTransactions();
  }));
  clearNotice();
}

// ---------- Budget ----------

function renderBudget() {
  const t = totals();
  view.innerHTML = head(
    "Budget",
    `Ten budgets for ${HOUSEHOLD.monthShort}, ${money(t.budgetTotal)} planned out of ${money(t.income)} income — ${money(t.unallocated)} was deliberately left unbudgeted as a cushion. ${money(t.spent)} spent so far, ${money(t.left)} left overall.`,
  ) + `
  <div class="grid grid-4" style="margin-bottom:16px">
    ${statCard("Budgeted", money(t.budgetTotal), "Across 10 categories", "")}
    ${statCard("Spent", money(t.spent), "From the transaction list", "")}
    ${statCard("Under budget", money(t.budgetTotal - t.spent), "Budgeted minus spent", "good")}
    ${statCard("Unbudgeted cushion", money(t.unallocated), "Income never assigned", "good")}
  </div>
  <div class="grid grid-2">
    ${CATEGORIES.map((c) => `<section class="card">
      <div class="row-between"><h2>${c.label}</h2><span class="pill" style="background:${c.color}22;color:${c.color}">${pct(t.byCat[c.id] / c.budget)} used</span></div>
      <p class="muted small" style="margin-top:0">${c.note}</p>
      ${barRow(c.label, t.byCat[c.id], c.budget, c.color)}
      <p class="small" style="margin:0">Budgeted <b>${money(c.budget)}</b> · Spent <b>${money(t.byCat[c.id])}</b> · <a href="#/transactions">See its transactions &rarr;</a></p>
    </section>`).join("")}
  </div>`;
  clearNotice();
}

// ---------- Savings goals ----------

function renderGoals() {
  const goalsTotal = GOALS.reduce((s, g) => s + goalSaved(g), 0);
  const goalsTarget = GOALS.reduce((s, g) => s + g.target, 0);
  view.innerHTML = head(
    "Savings Goals",
    `Three goals, ${money(goalsTotal)} saved of ${money(goalsTarget)} — ${pct(goalsTotal / goalsTarget)} of the way there. Add money to a goal and its progress updates straight away; it is saved on this device.`,
  ) + `
  <div class="grid grid-3">
    ${GOALS.map((g) => {
      const saved = goalSaved(g);
      const ratio = saved / g.target;
      const months = Math.ceil((g.target - saved) / g.monthly);
      return `<section class="card">
        <h2>${g.name}</h2>
        <p class="goal-amount">${money(saved)} <small>of ${money(g.target)}</small></p>
        <div class="bar" role="img" aria-label="${g.name}: ${money(saved)} saved of ${money(g.target)}"><span style="width:${Math.min(100, ratio * 100).toFixed(1)}%"></span></div>
        <p><b>${pct(ratio)}</b> saved · <b>${money(g.target - saved)}</b> to go</p>
        <p class="muted small">${g.detail}</p>
        <p class="small">Usual top-up: <b>${money(g.monthly)} a month</b>${saved < g.target ? ` · about <b>${months} month${months === 1 ? "" : "s"}</b> left at that pace` : " · goal reached"}</p>
        <form data-goal="${g.id}">
          <label for="add-${g.id}">Add to this goal ($)</label>
          <div style="display:flex;gap:8px">
            <input id="add-${g.id}" name="amount" type="number" min="0.01" max="100000" step="0.01" placeholder="50.00" required>
            <button class="small" type="submit">Add money</button>
          </div>
          <p class="error" data-goal-error="${g.id}" role="alert"></p>
        </form>
      </section>`;
    }).join("")}
  </div>`;
  view.querySelectorAll("form[data-goal]").forEach((form) => form.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = form.dataset.goal;
    const amount = Number(form.amount.value);
    const err = view.querySelector(`[data-goal-error="${id}"]`);
    if (!Number.isFinite(amount) || amount <= 0) { err.textContent = "Please enter an amount above $0.00."; return; }
    const rounded = Math.round(amount * 100) / 100;
    store.goalAdded[id] = (store.goalAdded[id] || 0) + rounded;
    saveStore();
    const g = GOALS.find((x) => x.id === id);
    notice = `Added ${money(rounded)} to ${g.name} — now ${money(goalSaved(g))} of ${money(g.target)}.`;
    renderGoals();
  }));
  clearNotice();
}

// ---------- Bills ----------

function renderBills() {
  const unpaid = BILLS.filter((b) => !store.paidBills.includes(b.id));
  const paid = BILLS.filter((b) => store.paidBills.includes(b.id));
  const upcomingTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const billRow = (b) => {
    const isPaid = store.paidBills.includes(b.id);
    return `<div class="bill${isPaid ? " paid" : ""}">
      <div><div class="bill-name">${esc(b.name)}</div><div class="bill-meta">${esc(b.payee)} · ${esc(b.repeat)} · ${esc(catLabel(b.category))}</div></div>
      <div style="text-align:right"><div class="amount">${money(b.amount)}</div><div class="bill-meta">Due ${fmtDue(b.due)}</div></div>
      <button class="${isPaid ? "secondary" : ""} small" data-bill="${b.id}" type="button">${isPaid ? "Mark unpaid" : "Mark paid"}</button>
    </div>`;
  };
  view.innerHTML = head(
    "Bills & Recurring Payments",
    `December bills for the household: ${BILLS.length} regular payments, ${money(unpaid.reduce((s, b) => s + b.amount, 0))} still to pay. Mark one paid when the money leaves the account and the totals below update.`,
  ) + `
  <div class="grid grid-4" style="margin-bottom:16px">
    ${statCard("Bills in December", String(BILLS.length), "Regular payments", "")}
    ${statCard("Still to pay", money(upcomingTotal), `${unpaid.length} bill${unpaid.length === 1 ? "" : "s"} unpaid`, unpaid.length ? "warn" : "good")}
    ${statCard("Paid", money(paid.reduce((s, b) => s + b.amount, 0)), `${paid.length} bill${paid.length === 1 ? "" : "s"} marked paid`, "good")}
    ${statCard("Next due", unpaid.length ? fmtDue(unpaid.sort((a, b) => (a.due < b.due ? -1 : 1))[0].due) : "All paid", unpaid.length ? `${esc(unpaid.sort((a, b) => (a.due < b.due ? -1 : 1))[0].name)} — ${money(unpaid.sort((a, b) => (a.due < b.due ? -1 : 1))[0].amount)}` : "Nothing left in December", "")}
  </div>
  <div class="grid grid-2">
    <section class="card"><h2>Upcoming</h2>${unpaid.length ? unpaid.sort((a, b) => (a.due < b.due ? -1 : 1)).map(billRow).join("") : "<p>All December bills are marked paid.</p>"}</section>
    <section class="card"><h2>Paid</h2>${paid.length ? paid.map(billRow).join("") : "<p>Nothing marked paid yet. Use “Mark paid” on an upcoming bill when it is paid.</p>"}</section>
  </div>`;
  view.querySelectorAll("[data-bill]").forEach((btn) => btn.addEventListener("click", () => {
    const id = btn.dataset.bill;
    if (store.paidBills.includes(id)) store.paidBills = store.paidBills.filter((x) => x !== id);
    else store.paidBills.push(id);
    saveStore();
    const b = BILLS.find((x) => x.id === id);
    notice = store.paidBills.includes(id) ? `Marked ${b.name} (${money(b.amount)}) as paid.` : `Marked ${b.name} as unpaid again.`;
    renderBills();
  }));
  clearNotice();
}

// ---------- Reports ----------

function monthlyChart() {
  const max = Math.max(...MONTHLY_HISTORY.map((m) => m.income));
  const W = 640, H = 260, base = 220, barW = 52, gap = 26;
  let x = 60;
  const bars = MONTHLY_HISTORY.map((m) => {
    const ih = (m.income / max) * 170;
    const sh = (m.spent / max) * 170;
    const g = `<g>
      <rect x="${x}" y="${(base - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" fill="#2f6f5e" rx="3"><title>${m.month} income ${money(m.income)}</title></rect>
      <rect x="${x + barW + 8}" y="${(base - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" fill="#d69e2e" rx="3"><title>${m.month} spent ${money(m.spent)}</title></rect>
      <text x="${x + barW}" y="${base + 20}" text-anchor="middle" font-size="13" fill="#24312c">${m.month}</text>
      <text x="${x + barW}" y="${(base - Math.max(ih, sh) - 8).toFixed(1)}" text-anchor="middle" font-size="12" fill="#5f6f68">${money(m.spent)}</text>
    </g>`;
    x += barW * 2 + 8 + gap + 40;
    return g;
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly income versus spending, September to November 2026">
    <line x1="40" y1="${base}" x2="620" y2="${base}" stroke="#dfe5dd" stroke-width="1"/>
    <text x="40" y="20" font-size="13" fill="#5f6f68">Income ${money(4850)} every month — spending rose each month</text>
    ${bars}
  </svg>
  <div class="legend"><span><i style="background:#2f6f5e"></i>Income</span><span><i style="background:#d69e2e"></i>Spent</span></div>`;
}

function categoryChart(t) {
  const rows = [...CATEGORIES].sort((a, b) => t.byCat[b.id] - t.byCat[a.id]);
  const max = Math.max(...rows.map((c) => t.byCat[c.id]));
  return rows.map((c) => {
    const w = (t.byCat[c.id] / max) * 100;
    return `<div style="margin-bottom:12px">
      <div class="bar-row"><span><b>${c.label}</b></span><span>${money(t.byCat[c.id])} · ${pct(t.byCat[c.id] / t.spent)} of spending</span></div>
      <div class="bar"><span style="width:${w.toFixed(1)}%;background:${c.color}"></span></div>
    </div>`;
  }).join("");
}

function renderReports() {
  const t = totals();
  const historyRows = MONTHLY_HISTORY.map((m) => `<tr>
    <td>${m.month}</td><td class="num">${money(m.income)}</td><td class="num">${money(m.spent)}</td>
    <td class="num">${money(m.income - m.spent)}</td><td class="num">${pct(m.spent / m.income)}</td>
  </tr>`).join("");
  view.innerHTML = head(
    "Reports",
    `Three months of the household's money, drawn from the real figures. November is through the 27th; September and October are complete months.`,
  ) + `
  <div class="grid grid-2">
    <section class="card">
      <h2>Income vs spending</h2>
      ${monthlyChart()}
      <div class="table-wrap" style="margin-top:14px"><table>
        <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Left</th><th class="num">Spent %</th></tr></thead>
        <tbody>${historyRows}</tbody>
      </table></div>
    </section>
    <section class="card">
      <h2>Where November's ${money(t.spent)} went</h2>
      ${categoryChart(t)}
      <p class="muted small">“Savings” is money moved to the goals, not money spent — it is shown here so the bars add up to the month's total.</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Income breakdown — ${HOUSEHOLD.monthShort}</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Source</th><th>Date</th><th class="num">Amount</th><th class="num">Share</th></tr></thead>
      <tbody>
        ${INCOME.map((i) => `<tr><td>${esc(i.source)}</td><td>${fmtDate(i.date)}</td><td class="num">${money(i.amount)}</td><td class="num">${pct(i.amount / t.income)}</td></tr>`).join("")}
        <tr><td><b>Total income</b></td><td></td><td class="num"><b>${money(t.income)}</b></td><td class="num"><b>100.0%</b></td></tr>
      </tbody>
    </table></div>
  </section>`;
  clearNotice();
}

// ---------- start ----------

route();
