// Hearth & Ledger — main.js
// The wiring: hash routing between the four pages, event delegation for every
// control, and saving every change to localStorage the moment it happens.
// No network calls anywhere — the site is its own files and your browser.

import {
  loadState,
  saveState,
  resetState,
  newId,
  shiftMonth,
  totalIncome,
  money,
} from './data.js';
import { renderDashboard, renderPlanner, renderGoals, renderGuide } from './views.js';

const app = document.getElementById('app');
let state = loadState();
// The transaction currently being edited inline (null when none). Kept in memory
// only — it is interface state, not household data.
let editingTxId = null;

function toast(message) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  document.body.appendChild(el);
  window.setTimeout(() => el.remove(), 2600);
}

function route() {
  const hash = window.location.hash || '#/';
  const page = hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === page);
  });
  if (page === 'planner') app.innerHTML = renderPlanner(state, { editingTxId });
  else if (page === 'goals') app.innerHTML = renderGoals(state);
  else if (page === 'guide') app.innerHTML = renderGuide(state);
  else app.innerHTML = renderDashboard(state);
  window.scrollTo({ top: 0 });
}

function rerender() {
  saveState(state);
  route();
}

// ---- form handling ---------------------------------------------------------

function readNumber(form, name) {
  const value = Number(new FormData(form).get(name));
  return Number.isFinite(value) ? value : 0;
}

function handleForm(form) {
  const kind = form.dataset.form;

  if (kind === 'add-income') {
    const name = String(new FormData(form).get('name') || '').trim();
    const amount = readNumber(form, 'amount');
    if (!name || amount <= 0) return toast('Give the income a name and an amount above $0.');
    state.income.push({ id: newId('inc'), name, amount });
    rerender();
    return toast(`Added income: ${name} — ${money(amount)} a month.`);
  }

  if (kind === 'save-plan') {
    let changed = 0;
    for (const cat of state.categories) {
      const value = readNumber(form, `budget-${cat.id}`);
      if (value >= 0 && value !== cat.budget) {
        cat.budget = value;
        changed += 1;
      }
    }
    rerender();
    return toast(changed ? `Plan saved — ${changed} categor${changed === 1 ? 'y' : 'ies'} updated.` : 'Plan saved — nothing changed.');
  }

  if (kind === 'add-transaction') {
    const data = new FormData(form);
    const tx = {
      id: newId('tx'),
      date: String(data.get('date') || `${state.currentMonth}-01`),
      name: String(data.get('name') || '').trim(),
      category: String(data.get('category') || state.categories[0].name),
      amount: readNumber(form, 'amount'),
    };
    if (!tx.name || tx.amount <= 0) return toast('A transaction needs a description and an amount above $0.');
    state.transactions.push(tx);
    if (!tx.date.startsWith(state.currentMonth)) {
      state.currentMonth = tx.date.slice(0, 7);
    }
    rerender();
    return toast(`Recorded: ${tx.name} — ${money(tx.amount)}.`);
  }

  if (kind === 'edit-transaction') {
    const tx = state.transactions.find((t) => t.id === form.dataset.id);
    if (!tx) return;
    const data = new FormData(form);
    tx.date = String(data.get('date') || tx.date);
    tx.name = String(data.get('name') || '').trim() || tx.name;
    tx.category = String(data.get('category') || tx.category);
    tx.amount = Math.max(0, readNumber(form, 'amount'));
    editingTxId = null;
    rerender();
    return toast(`Updated: ${tx.name} — ${money(tx.amount)}.`);
  }

  if (kind === 'add-goal') {
    const data = new FormData(form);
    const goal = {
      id: newId('goal'),
      name: String(data.get('name') || '').trim(),
      target: Math.max(1, readNumber(form, 'target')),
      saved: Math.max(0, readNumber(form, 'saved')),
      monthly: Math.max(0, readNumber(form, 'monthly')),
    };
    if (!goal.name) return toast('Give the goal a name.');
    state.goals.push(goal);
    rerender();
    return toast(`Goal added: ${goal.name} — target ${money(goal.target)}.`);
  }

  if (kind === 'goal-monthly') {
    const goal = state.goals.find((g) => g.id === form.dataset.id);
    if (!goal) return;
    goal.monthly = Math.max(0, readNumber(form, 'monthly'));
    rerender();
    return toast(`${goal.name}: monthly contribution set to ${money(goal.monthly)}.`);
  }
}

// ---- click handling ----------------------------------------------------------

function handleAction(button) {
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === 'prev-month' || action === 'next-month') {
    state.currentMonth = shiftMonth(state.currentMonth, action === 'prev-month' ? -1 : 1);
    editingTxId = null;
    rerender();
    return;
  }

  if (action === 'reset-example') {
    if (!window.confirm('Restore the example household? Your own figures will be replaced.')) return;
    state = resetState();
    editingTxId = null;
    rerender();
    return toast('Example household restored.');
  }

  if (action === 'delete-income') {
    const item = state.income.find((i) => i.id === id);
    if (!item) return;
    if (!window.confirm(`Remove income “${item.name}” (${money(item.amount)}/month)?`)) return;
    state.income = state.income.filter((i) => i.id !== id);
    rerender();
    return toast(`Removed income: ${item.name}.`);
  }

  if (action === 'delete-transaction') {
    const tx = state.transactions.find((t) => t.id === id);
    if (!tx) return;
    if (!window.confirm(`Delete “${tx.name}” (${money(tx.amount)})?`)) return;
    state.transactions = state.transactions.filter((t) => t.id !== id);
    rerender();
    return toast(`Deleted: ${tx.name}.`);
  }

  if (action === 'edit-transaction') {
    editingTxId = editingTxId === id ? null : id;
    route();
    return;
  }

  if (action === 'cancel-edit') {
    editingTxId = null;
    route();
    return;
  }

  if (action === 'delete-goal') {
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) return;
    if (!window.confirm(`Delete the goal “${goal.name}”?`)) return;
    state.goals = state.goals.filter((g) => g.id !== id);
    rerender();
    return toast(`Deleted goal: ${goal.name}.`);
  }

  if (action === 'goal-add-saved') {
    const goal = state.goals.find((g) => g.id === id);
    if (!goal || goal.monthly <= 0) return toast('Set a monthly amount above $0 first.');
    goal.saved = Math.min(goal.target, goal.saved + goal.monthly);
    rerender();
    return toast(`Added ${money(goal.monthly)} to ${goal.name}.`);
  }
}

// A goal's slider shows the value live in its <output> as it moves.
function handleInput(target) {
  if (target.matches('input[type="range"][data-action="goal-slider"]')) {
    const output = target.closest('form').querySelector('output');
    if (output) output.textContent = money(Number(target.value));
  }
}

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  handleForm(form);
});

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  handleAction(button);
});

document.addEventListener('input', (event) => handleInput(event.target));

window.addEventListener('hashchange', () => {
  editingTxId = null;
  route();
});

// First paint: show the dashboard with the example household (or the user's
// saved numbers) and say so in the console for anyone curious.
route();
console.info(`Hearth & Ledger — monthly income ${money(totalIncome(state))}, data saved locally only.`);
