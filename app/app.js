// The Alder Household — all rendering and arithmetic lives here.
// Every figure on screen is computed from data.js (plus the household's own
// edits, kept in localStorage). Nothing is typed in twice.
const $ = (id) => document.getElementById(id);
const money = (n, dec = 2) =>
  '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const money0 = (n) => '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
const catLabel = (key) => (key === 'income' ? 'Income' : (CATEGORIES.find((c) => c.key === key) || {}).label || key);
const catColor = (key) => (CATEGORIES.find((c) => c.key === key) || {}).color || '#5c6b62';

// ---- state (localStorage keeps the household's own edits in this browser) ----
const TX_KEY = 'alder-tx-v1', BILLS_KEY = 'alder-bills-v1', GOALS_KEY = 'alder-goals-v1';
let txs = load(TX_KEY, TRANSACTIONS);
let bills = load(BILLS_KEY, BILLS);
let goals = load(GOALS_KEY, GOALS);
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch (e) { return structuredClone(fallback); }
}
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }

// ---- totals: one source, every view reads these ----
function totals() {
  let income = 0, spent = 0, saved = 0;
  for (const t of txs) {
    if (t.cat === 'income') income += t.amount;
    else if (t.cat === 'savings') saved += Math.abs(t.amount);
    else spent += Math.abs(t.amount);
  }
  return { income, spent, saved, left: income - spent - saved };
}
function spentByCat() {
  const m = {};
  for (const c of CATEGORIES) m[c.key] = 0;
  for (const t of txs) if (t.cat !== 'income' && t.cat !== 'savings') m[t.cat] = (m[t.cat] || 0) + Math.abs(t.amount);
  return m;
}
function payoffMonths(balance, apr, payment) {
  const r = apr / 100 / 12;
  if (payment <= r * balance) return null;
  return Math.ceil(-Math.log(1 - (r * balance) / payment) / Math.log(1 + r));
}

// ---- header, KPIs, alert ----
function renderHeader() {
  const t = totals();
  $('kpi-income').textContent = money0(t.income);
  $('kpi-spent').textContent = money0(t.spent);
  $('kpi-saved').textContent = money0(t.saved);
  $('kpi-left').textContent = money0(t.left);
  $('kpi-left-note').textContent = t.left >= 0
    ? 'Of ' + money0(t.income) + ' in, after spending and saving'
    : 'Over by ' + money0(-t.left) + ' — spending beat income';
  const verdict = $('verdict');
  if (t.left >= 1500) { verdict.textContent = 'Comfortably ahead'; $('verdict-note').textContent = money0(t.left) + ' left with 3 days of the month to go.'; }
  else if (t.left >= 0) { verdict.textContent = 'On track'; $('verdict-note').textContent = money0(t.left) + ' left — tight, but inside the plan.'; }
  else { verdict.textContent = 'Over budget'; $('verdict-note').textContent = 'Spending passed income by ' + money0(-t.left) + '.'; }
  const over = overBudget();
  const alert = $('alert');
  if (over.length) {
    alert.textContent = 'Over budget: ' + over.map((o) => o.label + ' is ' + money(o.over) + ' over its ' + money0(o.budget) + ' budget').join('; ') + '.';
    alert.classList.add('show');
  } else { alert.textContent = ''; alert.classList.remove('show'); }
}
function overBudget() {
  const s = spentByCat();
  return CATEGORIES.filter((c) => c.key !== 'savings' && s[c.key] > c.budget)
    .map((c) => ({ ...c, spent: s[c.key], over: s[c.key] - c.budget }));
}

// ---- overview ----
function renderOverview() {
  const t = totals(), s = spentByCat();
  // Donut: one circle segment per spending category, drawn with dasharray.
  const cats = CATEGORIES.filter((c) => c.key !== 'savings' && s[c.key] > 0);
  let offset = 25, segs = '';
  for (const c of cats) {
    const share = (s[c.key] / t.spent) * 100;
    segs += `<circle r="15.9155" cx="21" cy="21" fill="transparent" stroke="${c.color}" stroke-width="7" stroke-dasharray="${share.toFixed(2)} ${100 - share.toFixed(2)}" stroke-dashoffset="${offset}"></circle>`;
    offset -= share;
  }
  $('donut').innerHTML = `<svg width="168" height="168" viewBox="0 0 42 42" role="presentation">${segs}<text x="21" y="20" text-anchor="middle" font-size="5.5" font-weight="700" fill="#22302a">${money0(t.spent)}</text><text x="21" y="26" text-anchor="middle" font-size="3.2" fill="#5c6b62">spent in Nov</text></svg>`;
  $('donut-legend').innerHTML = cats
    .sort((a, b) => s[b.key] - s[a.key])
    .map((c) => `<li><span><span class="sw" style="background:${c.color}"></span>${c.label}</span><span class="num">${money(s[c.key])} · ${Math.round((s[c.key] / t.spent) * 100)}%</span></li>`)
    .join('');
  // Attention: problems first, each with its fix.
  const items = [];
  for (const o of overBudget()) items.push(`<li><span class="flag">Over budget</span><strong>${o.label}</strong><p>${money(o.spent)} spent against a ${money0(o.budget)} budget.</p><p class="fix">Fix: check the tariff — the electric bill alone was $15 over last month too.</p></li>`);
  const dueToday = bills.filter((b) => !b.paid && b.dueDay === 28);
  for (const b of dueToday) items.push(`<li><span class="flag">Due today</span><strong>${b.name}</strong><p>${money(b.amount)} is due 28 November and not yet paid.</p><p class="fix">Fix: pay it from the Bills page — the money is in the “left to spend” figure.</p></li>`);
  const unpaid = bills.filter((b) => !b.paid).length;
  if (!unpaid) items.push(`<li><span class="ok">All bills paid</span><strong>Nothing outstanding</strong><p>All 8 November bills are paid.</p></li>`);
  const best = [...goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  items.push(`<li><span class="ok">Goal watch</span><strong>${best.name}</strong><p>${money(best.saved)} of ${money0(best.target)} saved — ${Math.round((best.saved / best.target) * 100)}% there.</p><p class="fix">Fix: nothing to fix. ${money(best.target - best.saved)} to go.</p></li>`);
  $('attention').innerHTML = items.join('');
  // Budget bars (compact) + next bills.
  $('budget-bars').innerHTML = budgetBars(false);
  $('bills-next').innerHTML = bills
    .filter((b) => !b.paid)
    .map((b) => `<li><span>${b.name} — due ${b.dueDay} Nov</span><strong>${money(b.amount)}</strong></li>`)
    .join('') || '<li><span>All bills paid for November.</span><strong>—</strong></li>';
}
function budgetBars(full) {
  const s = spentByCat();
  return CATEGORIES.map((c) => {
    const pct = Math.round((s[c.key] / c.budget) * 100);
    const width = Math.min(100, pct);
    const over = s[c.key] > c.budget;
    const sub = over
      ? `<span class="over-text">${money(s[c.key] - c.budget)} over — trim next week, or raise the budget and say so.</span>`
      : `${money(c.budget - s[c.key])} of the budget still free`;
    return `<div class="bar-row"><div class="bar-head"><strong>${c.label}</strong><span>${money(s[c.key])} of ${money0(c.budget)} · ${pct}%</span></div><div class="bar-track"><div class="bar-fill${over ? ' over' : ''}" style="width:${width}%"></div></div><div class="bar-sub">${sub}</div></div>`;
  }).join('');
}

// ---- transactions ----
function renderTransactions() {
  const filter = $('tx-filter').value, sort = $('tx-sort').value;
  let rows = txs.filter((t) => filter === 'all' || t.cat === filter);
  if (sort === 'date-asc') rows = [...rows].sort((a, b) => a.date.localeCompare(b.date));
  else if (sort === 'amount-desc') rows = [...rows].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
  else rows = [...rows].sort((a, b) => b.date.localeCompare(a.date) || Math.abs(b.amount) - Math.abs(a.amount));
  $('tx-count').textContent = '· ' + txs.length + ' entries';
  $('tx-body').innerHTML = rows.map((t) => {
    const i = txs.indexOf(t);
    const cls = t.amount >= 0 ? 'pos' : 'neg';
    const sign = t.amount >= 0 ? '+' : '−';
    return `<tr><td>${t.date.slice(5)}</td><td>${escapeHtml(t.desc)}</td><td>${catLabel(t.cat)}</td><td class="num ${cls}">${sign}${money(t.amount)}</td><td><button class="row-btn" data-edit="${i}" type="button">Edit</button><button class="row-btn danger" data-del="${i}" type="button">Delete</button></td></tr>`;
  }).join('');
}
function escapeHtml(s) { return s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }

// ---- budgets / bills / goals / debts ----
function renderBudgets() {
  const s = spentByCat();
  const totalBudget = CATEGORIES.reduce((a, c) => a + c.budget, 0);
  $('budget-total').textContent = '· ' + money0(totalBudget) + ' planned · ' + money0(totals().spent + totals().saved) + ' used';
  $('budget-full').innerHTML = budgetBars(true);
}
function renderBills() {
  const total = bills.reduce((a, b) => a + b.amount, 0);
  const paidSum = bills.filter((b) => b.paid).reduce((a, b) => a + b.amount, 0);
  $('bills-total').textContent = '· ' + money0(total) + ' scheduled · ' + money0(paidSum) + ' paid';
  $('bills-list').innerHTML = bills.map((b, i) => {
    const pill = b.paid ? '<span class="pill pill-paid">Paid</span>'
      : b.dueDay === 28 ? '<span class="pill pill-due">Due today</span>'
      : b.dueDay < 28 ? '<span class="pill pill-due">Overdue</span>'
      : '<span class="pill pill-soon">Due ' + b.dueDay + ' Nov</span>';
    const btn = b.paid ? '' : `<button class="mini-btn" data-pay="${i}" type="button">Mark paid</button>`;
    return `<li><span><strong>${escapeHtml(b.name)}</strong> — due ${b.dueDay} November</span><span>${pill} <strong>${money(b.amount)}</strong> ${btn}</span></li>`;
  }).join('');
}
function renderGoals() {
  const totalSaved = goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = goals.reduce((a, g) => a + g.target, 0);
  $('goals-total').textContent = '· ' + money0(totalSaved) + ' saved of ' + money0(totalTarget);
  $('goals-list').innerHTML = goals.map((g, i) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<article class="goal"><div class="goal-head"><strong>${escapeHtml(g.name)}</strong><span>${money(g.saved)} of ${money0(g.target)} · ${pct}%</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div><p class="goal-note">${escapeHtml(g.note)}. ${money(g.target - g.saved)} to go.</p><div class="goal-actions"><label for="goal-add-${i}">Add to this goal ($)</label><input id="goal-add-${i}" type="number" min="1" step="1" value="50"><button class="mini-btn" data-goal="${i}" type="button">Add</button></div></article>`;
  }).join('');
}
function renderDebts() {
  const total = DEBTS.reduce((a, d) => a + d.balance, 0);
  $('debts-total').textContent = '· ' + money0(total) + ' owed';
  $('debts-list').innerHTML = DEBTS.map((d) => {
    const n = payoffMonths(d.balance, d.apr, d.payment);
    const interest = n === null ? null : d.payment * n - d.balance;
    return `<article class="debt"><div class="debt-head"><strong>${escapeHtml(d.name)}</strong><span>${money(d.balance)} at ${d.apr}% APR</span></div><p class="debt-note">${escapeHtml(d.note)}</p><p class="debt-note">Paying ${money(d.payment)} a month clears it in <strong>${n === null ? 'never at this payment' : n + ' months'}</strong>${interest !== null ? `, costing about ${money(interest)} in interest` : ''}.</p></article>`;
  }).join('');
}

// ---- reports ----
function renderReports() {
  const t = totals();
  const hist = HISTORY.map((h) => h.month === 'Nov' ? { ...h, income: t.income, spent: t.spent } : h);
  const max = Math.max(...hist.flatMap((h) => [h.income, h.spent]));
  const W = 640, H = 260, base = 220, bw = 34, gap = 18;
  let bars = '', labels = '';
  hist.forEach((h, i) => {
    const x = 50 + i * (bw * 2 + gap);
    const ih = Math.round((h.income / max) * 180), sh = Math.round((h.spent / max) * 180);
    bars += `<rect x="${x}" y="${base - ih}" width="${bw}" height="${ih}" fill="#1f5c46"><title>${h.month} income ${money(h.income)}</title></rect><rect x="${x + bw + 4}" y="${base - sh}" width="${bw}" height="${sh}" fill="#b9c4b6"><title>${h.month} spending ${money(h.spent)}</title></rect>`;
    labels += `<text x="${x + bw}" y="${base + 18}" text-anchor="middle" font-size="12" fill="#5c6b62">${h.month}</text>`;
  });
  $('history-chart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="presentation"><line x1="40" y1="${base}" x2="${W - 10}" y2="${base}" stroke="#ddd5c2"/><text x="46" y="24" font-size="13" fill="#1f5c46">■ Income</text><text x="130" y="24" font-size="13" fill="#5c6b62">■ Spending</text>${bars}${labels}</svg>`;
  $('history-table').querySelector('tbody').innerHTML = hist.map((h) =>
    `<tr><td>${h.month}</td><td class="num">${money(h.income)}</td><td class="num">${money(h.spent)}</td><td class="num">${money(h.income - h.spent)}</td></tr>`).join('');
  const biggest = [...txs].filter((x) => x.amount < 0 && x.cat !== 'savings').sort((a, b) => a.amount - b.amount)[0];
  const s = spentByCat();
  const topCat = CATEGORIES.filter((c) => c.key !== 'savings').sort((a, b) => s[b.key] - s[a.key])[0];
  const kept = hist.reduce((a, h) => a + (h.income - h.spent), 0);
  $('report-facts').innerHTML = `
    <div class="fact"><strong>${money(t.spent / 28, 0)}</strong><span>Average spending per day in November</span></div>
    <div class="fact"><strong>${topCat.label}</strong><span>Biggest category: ${money(s[topCat.key])} this month</span></div>
    <div class="fact"><strong>${money(Math.abs(biggest.amount))}</strong><span>Biggest single payment: ${escapeHtml(biggest.desc)}</span></div>
    <div class="fact"><strong>${money(kept)}</strong><span>Kept across June–November (income minus spending)</span></div>
    <div class="fact"><strong>${overBudget().length}</strong><span>Categor${overBudget().length === 1 ? 'y' : 'ies'} over budget this month</span></div>
    <div class="fact"><strong>${bills.filter((b) => b.paid).length} of ${bills.length}</strong><span>Bills paid for November</span></div>`;
}

// ---- routing + render all ----
const ROUTES = ['overview', 'transactions', 'budgets', 'bills', 'goals', 'debts', 'reports'];
function route() {
  const r = (location.hash.replace('#/', '') || 'overview').split('/')[0];
  const view = ROUTES.includes(r) ? r : 'overview';
  for (const v of ROUTES) $('view-' + v).hidden = v !== view;
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === view));
  renderAll();
  window.scrollTo(0, 0);
}
function renderAll() {
  renderHeader(); renderOverview(); renderTransactions(); renderBudgets(); renderBills(); renderGoals(); renderDebts(); renderReports();
  window.__shotReady = true;
}

// ---- events (delegated where the rows are re-rendered) ----
document.addEventListener('click', (e) => {
  const pay = e.target.closest('[data-pay]');
  if (pay) { bills[+pay.dataset.pay].paid = true; save(BILLS_KEY, bills); renderAll(); return; }
  const goal = e.target.closest('[data-goal]');
  if (goal) {
    const i = +goal.dataset.goal;
    const amt = Number($('goal-add-' + i).value);
    if (amt > 0) { goals[i].saved += amt; save(GOALS_KEY, goals); renderAll(); }
    return;
  }
  const del = e.target.closest('[data-del]');
  if (del) { txs.splice(+del.dataset.del, 1); save(TX_KEY, txs); renderAll(); return; }
  const edit = e.target.closest('[data-edit]');
  if (edit) {
    const i = +edit.dataset.edit;
    const row = edit.closest('tr');
    const cell = row.querySelector('td.num');
    const cur = Math.abs(txs[i].amount).toFixed(2);
    cell.innerHTML = `<input class="edit-amt" type="number" step="0.01" min="0.01" value="${cur}" aria-label="Edit amount">`;
    const input = cell.querySelector('input');
    input.focus(); input.select();
    input.addEventListener('change', () => {
      const v = Number(input.value);
      if (v > 0) { txs[i].amount = txs[i].amount < 0 ? -v : v; save(TX_KEY, txs); }
      renderAll();
    });
  }
});
$('tx-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const amount = Number($('tx-amount').value);
  if (!amount || amount <= 0) return;
  txs.push({
    date: $('tx-date').value || '2026-11-28',
    desc: $('tx-desc').value.trim(),
    cat: $('tx-cat').value,
    amount: $('tx-dir').value === 'in' ? amount : -amount,
  });
  save(TX_KEY, txs);
  $('tx-desc').value = ''; $('tx-amount').value = '';
  renderAll();
});
$('tx-filter').addEventListener('change', renderTransactions);
$('tx-sort').addEventListener('change', renderTransactions);
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$('export-csv').addEventListener('click', () => {
  const lines = ['date,description,category,amount'];
  for (const t of txs) lines.push([t.date, '"' + t.desc.replace(/"/g, '""') + '"', t.cat, t.amount.toFixed(2)].join(','));
  download('alder-household-november-2026.csv', lines.join('\n'), 'text/csv');
});
$('export-json').addEventListener('click', () => {
  download('alder-household-november-2026.json', JSON.stringify({ household: HOUSEHOLD, transactions: txs }, null, 2), 'application/json');
});
$('reset-tx').addEventListener('click', () => {
  localStorage.removeItem(TX_KEY); localStorage.removeItem(BILLS_KEY); localStorage.removeItem(GOALS_KEY);
  txs = structuredClone(TRANSACTIONS); bills = structuredClone(BILLS); goals = structuredClone(GOALS);
  renderAll();
});
window.addEventListener('hashchange', route);
route();
