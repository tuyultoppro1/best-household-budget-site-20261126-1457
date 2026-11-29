// Maplewood Household Budget — page views.
// One job: turn state into HTML for each hash route, and wire the controls
// on that page. Every button here does real work against the state in
// data.js and re-renders through the callback the router passes in.

import {
  CATEGORIES,
  CATEGORY_COLORS,
  MONTH_LABEL,
  budgetRows,
  categorySpent,
  money,
  money0,
  pct,
  prettyDate,
  totalIncome,
  totalSpent,
  totalTransferredToSavings,
} from './data.js';
import { drawBudgetBars, drawDonut, drawWeeklyBars } from './charts.js';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function progressBar(frac, color) {
  const w = Math.max(0, Math.min(100, Math.round(frac * 100)));
  return (
    '<div class="bar-track" role="img" aria-label="' +
    w +
    '%"><div class="bar-fill" style="width:' +
    w +
    '%;background:' +
    color +
    '"></div></div>'
  );
}

function categoryChip(cat) {
  const color = CATEGORY_COLORS[cat] || '#888';
  return (
    '<span class="chip"><span class="dot" style="background:' +
    color +
    '"></span>' +
    esc(cat) +
    '</span>'
  );
}

// ---------------------------------------------------------------- dashboard

export function renderDashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const saved = totalTransferredToSavings(state);
  const left = income - spent - saved;
  const rows = budgetRows(state);
  const over = rows.filter((r) => r.spent > r.limit);
  const upcoming = state.bills
    .filter((b) => !b.paid)
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .slice(0, 4);
  const unpaidTotal = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${esc(MONTH_LABEL)} · Family of four</p>
      <h1>Your money, in plain sight.</h1>
      <p class="lede">Maplewood tracks every dollar the household earns, spends and sets
      aside — no spreadsheets, no surprises at the end of the month.</p>
    </div>
    <div class="hero-card">
      <p class="card-label">Left to spend this month</p>
      <p class="big-number">${money(left)}</p>
      <p class="card-sub">of ${money(income)} income · ${money(spent)} spent · ${money(saved)} to savings</p>
      ${progressBar(spent / income, '#d9a441')}
      <p class="card-sub">${pct(spent / income)} of income spent so far</p>
    </div>
  </section>

  <section class="stat-grid" aria-label="Month at a glance">
    <div class="stat"><p class="stat-label">Income</p><p class="stat-value">${money(income)}</p><p class="stat-sub">Salary + freelance</p></div>
    <div class="stat"><p class="stat-label">Spent</p><p class="stat-value">${money(spent)}</p><p class="stat-sub">${state.transactions.filter((t) => t.type === 'expense').length} purchases</p></div>
    <div class="stat"><p class="stat-label">To savings</p><p class="stat-value">${money(saved)}</p><p class="stat-sub">Emergency fund transfer</p></div>
    <div class="stat"><p class="stat-label">Bills still due</p><p class="stat-value">${money(unpaidTotal)}</p><p class="stat-sub">${state.bills.filter((b) => !b.paid).length} bills unpaid</p></div>
  </section>

  ${over.length ? `<div class="alert" role="alert"><strong>Heads up:</strong> ${over
    .map((r) => esc(r.category) + ' is ' + money(r.spent - r.limit) + ' over budget')
    .join('; ')}. <a href="#/budget">Review the budget →</a></div>` : ''}

  <section class="two-col">
    <div class="panel">
      <div class="panel-head"><h2>Budget at a glance</h2><a href="#/budget">See full budget →</a></div>
      <canvas id="dash-bars" aria-label="Bar chart of spending against budget by category"></canvas>
      <p class="hint">Bars show what you spent; the dark line marks the budget limit.</p>
    </div>
    <div class="panel">
      <div class="panel-head"><h2>Where the money went</h2><a href="#/reports">Full reports →</a></div>
      <canvas id="dash-donut" aria-label="Donut chart of spending share by category"></canvas>
    </div>
  </section>

  <section class="two-col">
    <div class="panel">
      <div class="panel-head"><h2>Upcoming bills</h2><a href="#/bills">All bills →</a></div>
      <ul class="bill-list">
        ${upcoming
          .map(
            (b) =>
              '<li><span>' +
              esc(b.name) +
              '</span><span class="bill-due">due ' +
              prettyDate(b.due) +
              '</span><strong>' +
              money(b.amount) +
              '</strong></li>',
          )
          .join('')}
      </ul>
    </div>
    <div class="panel">
      <div class="panel-head"><h2>Recent activity</h2><a href="#/transactions">All transactions →</a></div>
      <ul class="txn-list">
        ${recent
          .map(
            (t) =>
              '<li><span>' +
              esc(t.merchant) +
              '</span><span class="txn-date">' +
              prettyDate(t.date) +
              '</span><strong class="' +
              (t.type === 'income' ? 'positive' : '') +
              '">' +
              (t.type === 'income' ? '+' : '−') +
              money(t.amount) +
              '</strong></li>',
          )
          .join('')}
      </ul>
    </div>
  </section>`;
}

export function bindDashboard(state) {
  drawBudgetBars(document.getElementById('dash-bars'), budgetRows(state));
  drawDonut(document.getElementById('dash-donut'), budgetRows(state));
}

// ------------------------------------------------------------- transactions

export function renderTransactions(state, filter) {
  const q = (filter.q || '').toLowerCase();
  const cat = filter.cat || 'All';
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (cat !== 'All') list = list.filter((t) => t.category === cat);
  if (q) list = list.filter((t) => (t.merchant + ' ' + t.note + ' ' + t.category).toLowerCase().includes(q));
  const shownSpent = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return `
  <h1>Transactions</h1>
  <p class="lede">Every dollar in and out, ${esc(MONTH_LABEL)}. Add a purchase, fix a
  mistake, or remove a duplicate — the budget, dashboard and reports update at once.</p>

  <section class="panel">
    <h2>Add a transaction</h2>
    <form id="txn-form" class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-28" required></label>
      <label>What was it? <input type="text" name="merchant" placeholder="e.g. Green Mart" maxlength="80" required></label>
      <label>Category
        <select name="category">
          ${CATEGORIES.map((c) => '<option>' + c + '</option>').join('')}
          <option>Income</option><option>Savings</option>
        </select>
      </label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type
        <select name="type">
          <option value="expense">Spending</option>
          <option value="income">Income</option>
          <option value="transfer">Transfer to savings</option>
        </select>
      </label>
      <label>Note <input type="text" name="note" placeholder="Optional note" maxlength="120"></label>
      <div class="form-actions"><button class="btn" type="submit">Add transaction</button>
      <span class="form-note" id="txn-form-note"></span></div>
    </form>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>${list.length} transactions · ${money(shownSpent)} spent</h2>
      <div class="filters">
        <label class="visually-hidden" for="filter-cat">Filter by category</label>
        <select id="filter-cat">
          <option${cat === 'All' ? ' selected' : ''}>All</option>
          ${CATEGORIES.map((c) => '<option' + (cat === c ? ' selected' : '') + '>' + c + '</option>').join('')}
          <option${cat === 'Income' ? ' selected' : ''}>Income</option>
          <option${cat === 'Savings' ? ' selected' : ''}>Savings</option>
        </select>
        <label class="visually-hidden" for="filter-q">Search transactions</label>
        <input id="filter-q" type="search" placeholder="Search…" value="${esc(filter.q || '')}">
      </div>
    </div>
    <div class="table-wrap">
    <table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
      ${list
        .map(
          (t) =>
            '<tr><td>' +
            prettyDate(t.date) +
            '</td><td>' +
            esc(t.merchant) +
            '</td><td>' +
            categoryChip(t.category) +
            '</td><td class="muted">' +
            esc(t.note) +
            '</td><td class="num ' +
            (t.type === 'income' ? 'positive' : '') +
            '">' +
            (t.type === 'income' ? '+' : t.type === 'transfer' ? '→ ' : '−') +
            money(t.amount) +
            '</td><td class="row-actions"><button class="btn-small" data-edit="' +
            t.id +
            '">Edit</button> <button class="btn-small danger" data-del="' +
            t.id +
            '">Delete</button></td></tr>',
        )
        .join('') || '<tr><td colspan="6">No transactions match that filter.</td></tr>'}
      </tbody>
    </table>
    </div>
  </section>`;
}

export function bindTransactions(state, save, rerender, filter) {
  const form = document.getElementById('txn-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const editingId = form.dataset.editing || '';
    const txn = {
      id: editingId || 't' + Date.now(),
      date: String(fd.get('date')),
      merchant: String(fd.get('merchant')).trim(),
      category: String(fd.get('category')),
      amount: Math.round(Number(fd.get('amount')) * 100) / 100,
      type: String(fd.get('type')),
      note: String(fd.get('note') || '').trim(),
    };
    if (!txn.merchant || !(txn.amount > 0) || !txn.date) return;
    if (editingId) {
      const i = state.transactions.findIndex((t) => t.id === editingId);
      if (i >= 0) state.transactions[i] = txn;
      form.dataset.editing = '';
      form.querySelector('button[type=submit]').textContent = 'Add transaction';
    } else {
      state.transactions.push(txn);
    }
    save();
    document.getElementById('txn-form-note').textContent = editingId
      ? 'Saved — budget updated.'
      : 'Added — budget updated.';
    form.reset();
    form.querySelector('[name=date]').value = '2026-11-28';
    rerender();
  });

  document.getElementById('filter-cat').addEventListener('change', (e) => {
    filter.cat = e.target.value;
    rerender();
  });
  document.getElementById('filter-q').addEventListener('input', (e) => {
    filter.q = e.target.value;
    rerender();
  });

  document.querySelectorAll('[data-del]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.del);
      save();
      rerender();
    }),
  );
  document.querySelectorAll('[data-edit]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const t = state.transactions.find((x) => x.id === btn.dataset.edit);
      if (!t) return;
      form.dataset.editing = t.id;
      form.querySelector('[name=date]').value = t.date;
      form.querySelector('[name=merchant]').value = t.merchant;
      form.querySelector('[name=category]').value = t.category;
      form.querySelector('[name=amount]').value = t.amount.toFixed(2);
      form.querySelector('[name=type]').value = t.type;
      form.querySelector('[name=note]').value = t.note;
      form.querySelector('button[type=submit]').textContent = 'Save changes';
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      form.querySelector('[name=merchant]').focus();
    }),
  );
}

// ------------------------------------------------------------------- budget

export function renderBudget(state) {
  const rows = budgetRows(state);
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalSpentNow = rows.reduce((s, r) => s + r.spent, 0);
  return `
  <h1>Budget</h1>
  <p class="lede">A monthly limit for each part of household life. The “spent” column is
  always the real total of your transactions — change a transaction and this page changes too.</p>

  <section class="stat-grid">
    <div class="stat"><p class="stat-label">Total budget</p><p class="stat-value">${money(totalLimit)}</p><p class="stat-sub">All categories, ${esc(MONTH_LABEL)}</p></div>
    <div class="stat"><p class="stat-label">Spent so far</p><p class="stat-value">${money(totalSpentNow)}</p><p class="stat-sub">${pct(totalSpentNow / totalLimit)} of the budget used</p></div>
    <div class="stat"><p class="stat-label">Still available</p><p class="stat-value">${money(totalLimit - totalSpentNow)}</p><p class="stat-sub">Across all categories</p></div>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>Spending vs. limit</h2></div>
    <canvas id="budget-bars" aria-label="Bar chart of spending against budget by category"></canvas>
    <p class="hint">Bars show what you spent; the dark line marks the budget limit. A red bar means over budget.</p>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>Monthly limits</h2><span class="hint">Edit a limit and press Save — the dashboard and reports follow.</span></div>
    <div class="table-wrap">
    <table>
      <thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Remaining</th><th>Progress</th><th></th></tr></thead>
      <tbody>
      ${rows
        .map(
          (r) =>
            '<tr><td>' +
            categoryChip(r.category) +
            '</td><td class="num"><label class="visually-hidden" for="limit-' +
            esc(r.category) +
            '">Budget for ' +
            esc(r.category) +
            '</label><input class="num-input" id="limit-' +
            esc(r.category) +
            '" type="number" min="0" step="1" value="' +
            r.limit +
            '" data-cat="' +
            esc(r.category) +
            '"></td><td class="num">' +
            money(r.spent) +
            '</td><td class="num ' +
            (r.remaining < 0 ? 'over' : 'positive') +
            '">' +
            money(r.remaining) +
            '</td><td>' +
            progressBar(r.spent / r.limit, r.spent > r.limit ? '#b4452f' : CATEGORY_COLORS[r.category]) +
            '<span class="muted">' +
            pct(r.spent / r.limit) +
            '</span></td><td><button class="btn-small" data-save-cat="' +
            esc(r.category) +
            '">Save</button></td></tr>',
        )
        .join('')}
      </tbody>
    </table>
    </div>
    <p class="hint" id="budget-note">Tip: Groceries ran ${money(
      Math.max(0, categorySpent(state, 'Groceries') - 650),
    )} over this month — a $25 bump to the limit would cover the Thanksgiving shop.</p>
  </section>`;
}

export function bindBudget(state, save, rerender) {
  drawBudgetBars(document.getElementById('budget-bars'), budgetRows(state));
  document.querySelectorAll('[data-save-cat]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const cat = btn.dataset.saveCat;
      const input = document.querySelector('input[data-cat="' + cat + '"]');
      const value = Math.round(Number(input.value));
      if (!(value >= 0)) return;
      const row = state.budgets.find((b) => b.category === cat);
      if (row) row.limit = value;
      save();
      document.getElementById('budget-note').textContent =
        cat + ' budget set to ' + money(value) + ' — dashboard and reports updated.';
      rerender();
    }),
  );
}

// -------------------------------------------------------------------- goals

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">Three things the household is saving for. Add money whenever there is
  spare cash — every deposit is recorded and the progress bars move.</p>

  <section class="stat-grid">
    <div class="stat"><p class="stat-label">Saved across all goals</p><p class="stat-value">${money(totalSaved)}</p><p class="stat-sub">of ${money(totalTarget)} total target</p></div>
    <div class="stat"><p class="stat-label">Overall progress</p><p class="stat-value">${pct(totalSaved / totalTarget)}</p><p class="stat-sub">${money(totalTarget - totalSaved)} still to go</p></div>
    <div class="stat"><p class="stat-label">This month’s transfer</p><p class="stat-value">${money(500)}</p><p class="stat-sub">Automatic transfer on Nov 2</p></div>
  </section>

  <section class="goal-grid">
    ${state.goals
      .map(
        (g) => `
    <article class="panel goal-card">
      <h2>${esc(g.name)}</h2>
      <p class="muted">${esc(g.note)}</p>
      <p class="goal-figures"><strong>${money(g.saved)}</strong> saved of ${money(g.target)}</p>
      ${progressBar(g.saved / g.target, '#2e6b4f')}
      <p class="goal-pct">${pct(g.saved / g.target)} funded · ${money(g.target - g.saved)} to go</p>
      <form class="goal-form" data-goal="${g.id}">
        <label class="visually-hidden" for="add-${g.id}">Add funds to ${esc(g.name)}</label>
        <input id="add-${g.id}" type="number" min="1" step="1" placeholder="$ amount" required>
        <button class="btn" type="submit">Add funds</button>
      </form>
      <p class="goal-note" id="note-${g.id}"></p>
    </article>`,
      )
      .join('')}
  </section>

  <section class="panel">
    <h2>How the goals are funded</h2>
    <p>Every month the household moves $500 automatically into the Emergency Fund
    on the 2nd — that is the “Transfer to Emergency Fund” line in
    <a href="#/transactions">Transactions</a>. Extra money at month’s end goes to the
    goal furthest behind: right now that is the New Car Down Payment at 34% funded.
    A goal is marked complete the moment its saved amount reaches its target.</p>
  </section>`;
}

export function bindGoals(state, save, rerender) {
  document.querySelectorAll('.goal-form').forEach((form) =>
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      const input = form.querySelector('input');
      const amount = Math.round(Number(input.value) * 100) / 100;
      if (!goal || !(amount > 0)) return;
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      save();
      document.getElementById('note-' + goal.id).textContent =
        money(amount) + ' added to ' + goal.name + ' — now ' + money(goal.saved) + ' saved.';
      rerender();
    }),
  );
}

// -------------------------------------------------------------------- bills

export function renderBills(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const row = (b) => `
    <li class="${b.paid ? 'paid' : ''}">
      <label><input type="checkbox" data-bill="${b.id}" ${b.paid ? 'checked' : ''}>
      <span class="bill-name">${esc(b.name)}</span></label>
      <span class="bill-due">due ${prettyDate(b.due)}</span>
      <strong>${money(b.amount)}</strong>
      <span class="bill-status">${b.paid ? 'Paid ✓' : 'Unpaid'}</span>
    </li>`;
  return `
  <h1>Bills</h1>
  <p class="lede">Everything the household owes in December, in due-date order. Tick a
  bill when you pay it — the totals and the dashboard update immediately.</p>

  <section class="stat-grid">
    <div class="stat"><p class="stat-label">Still to pay</p><p class="stat-value">${money(unpaidTotal)}</p><p class="stat-sub">${unpaid.length} bills unpaid</p></div>
    <div class="stat"><p class="stat-label">Already paid</p><p class="stat-value">${money(paidTotal)}</p><p class="stat-sub">${paid.length} bills paid</p></div>
    <div class="stat"><p class="stat-label">Next bill due</p><p class="stat-value">${unpaid.length ? prettyDate(unpaid.sort((a, b) => (a.due < b.due ? -1 : 1))[0].due) : 'None'}</p><p class="stat-sub">${unpaid.length ? esc(unpaid.sort((a, b) => (a.due < b.due ? -1 : 1))[0].name) : ''}</p></div>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>December bills</h2><span class="hint" id="bills-note">Check a bill off as soon as it is paid.</span></div>
    <ul class="bill-list big">${state.bills
      .slice()
      .sort((a, b) => (a.due < b.due ? -1 : 1))
      .map(row)
      .join('')}</ul>
  </section>

  <section class="panel">
    <h2>Never miss a bill</h2>
    <p>Rent is due on the 1st and is already paid for December. The biggest remaining
    bill is the credit card minimum of $320 on Dec 10 — paying more than the minimum
    keeps interest down. Set a reminder two days before each due date, and tick bills
    off here the day you pay them so the “still to pay” total is always honest.</p>
  </section>`;
}

export function bindBills(state, save, rerender) {
  document.querySelectorAll('[data-bill]').forEach((box) =>
    box.addEventListener('change', () => {
      const bill = state.bills.find((b) => b.id === box.dataset.bill);
      if (!bill) return;
      bill.paid = box.checked;
      save();
      const remaining = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
      document.getElementById('bills-note').textContent =
        bill.name + ' marked ' + (bill.paid ? 'paid' : 'unpaid') + ' — ' + money(remaining) + ' still to pay.';
      rerender();
    }),
  );
}

// ------------------------------------------------------------------ reports

export function renderReports(state) {
  const rows = budgetRows(state);
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const saved = totalTransferredToSavings(state);
  const savingsRate = (income - spent) / income;
  const top = [...rows].sort((a, b) => b.spent - a.spent).slice(0, 3);
  const weeks = [
    { label: 'Nov 1–7', spent: weekSpent(state, '2026-11-01', '2026-11-07') },
    { label: 'Nov 8–14', spent: weekSpent(state, '2026-11-08', '2026-11-14') },
    { label: 'Nov 15–21', spent: weekSpent(state, '2026-11-15', '2026-11-21') },
    { label: 'Nov 22–28', spent: weekSpent(state, '2026-11-22', '2026-11-28') },
  ];
  return `
  <h1>Reports</h1>
  <p class="lede">November 2026 in review: where the money went, week by week, and what
  the household kept. Every figure comes from the same transactions as the other pages.</p>

  <section class="stat-grid">
    <div class="stat"><p class="stat-label">Income</p><p class="stat-value">${money(income)}</p><p class="stat-sub">Salary $5,400 + freelance $450</p></div>
    <div class="stat"><p class="stat-label">Spent</p><p class="stat-value">${money(spent)}</p><p class="stat-sub">${pct(spent / income)} of income</p></div>
    <div class="stat"><p class="stat-label">Kept (not spent)</p><p class="stat-value">${money(income - spent)}</p><p class="stat-sub">Savings rate ${pct(savingsRate)}</p></div>
    <div class="stat"><p class="stat-label">Biggest category</p><p class="stat-value">${esc(top[0].category)}</p><p class="stat-sub">${money(top[0].spent)} · ${pct(top[0].spent / spent)} of spending</p></div>
  </section>

  <section class="two-col">
    <div class="panel">
      <div class="panel-head"><h2>Spending by week</h2></div>
      <canvas id="report-weeks" aria-label="Bar chart of spending per week of November"></canvas>
      <p class="hint">Week 1 ran highest — rent ($1,650) and the monthly transit pass land in the first week.</p>
    </div>
    <div class="panel">
      <div class="panel-head"><h2>Share by category</h2></div>
      <canvas id="report-donut" aria-label="Donut chart of spending share by category"></canvas>
    </div>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>Category breakdown</h2></div>
    <div class="table-wrap">
    <table>
      <thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Remaining</th><th>Verdict</th></tr></thead>
      <tbody>
      ${rows
        .map(
          (r) =>
            '<tr><td>' +
            categoryChip(r.category) +
            '</td><td class="num">' +
            money(r.limit) +
            '</td><td class="num">' +
            money(r.spent) +
            '</td><td class="num">' +
            pct(r.spent / spent) +
            '</td><td class="num ' +
            (r.remaining < 0 ? 'over' : '') +
            '">' +
            money(r.remaining) +
            '</td><td>' +
            (r.spent > r.limit
              ? '<span class="over">Over by ' + money(r.spent - r.limit) + '</span>'
              : '<span class="positive">On track</span>') +
            '</td></tr>',
        )
        .join('')}
      </tbody>
    </table>
    </div>
  </section>

  <section class="panel">
    <h2>What this month says</h2>
    <p><strong>Groceries went over.</strong> At ${money(
      categorySpent(state, 'Groceries'),
    )} against a $650 budget, the Thanksgiving shop pushed the category $22 over.
    Either raise the limit to $675 for December or move one weekly shop to the first week of next month.</p>
    <p><strong>Housing dominates, as it should.</strong> Rent and insurance are ${money(
      categorySpent(state, 'Housing'),
    )} — ${pct(categorySpent(state, 'Housing') / spent)} of all spending — and fixed, so the
    household’s real choices live in groceries, dining out and entertainment, the three
    categories that together cost ${money(
      categorySpent(state, 'Groceries') + categorySpent(state, 'Dining Out') + categorySpent(state, 'Entertainment'),
    )}.</p>
    <p><strong>The savings habit held.</strong> With ${money(saved)} moved to the
    Emergency Fund and ${money(income - spent - saved)} left unspent, the household kept
    ${pct((income - spent) / income)} of its income this month — enough to add $100 to the
    New Car Down Payment goal on the <a href="#/goals">Goals</a> page.</p>
  </section>`;
}

function weekSpent(state, from, to) {
  return state.transactions
    .filter((t) => t.type === 'expense' && t.date >= from && t.date <= to)
    .reduce((s, t) => s + t.amount, 0);
}

export function bindReports(state) {
  const rows = budgetRows(state);
  drawDonut(document.getElementById('report-donut'), rows);
  const weeks = [
    { label: 'Nov 1–7', spent: weekSpent(state, '2026-11-01', '2026-11-07') },
    { label: 'Nov 8–14', spent: weekSpent(state, '2026-11-08', '2026-11-14') },
    { label: 'Nov 15–21', spent: weekSpent(state, '2026-11-15', '2026-11-21') },
    { label: 'Nov 22–28', spent: weekSpent(state, '2026-11-22', '2026-11-28') },
  ];
  drawWeeklyBars(document.getElementById('report-weeks'), weeks);
}
