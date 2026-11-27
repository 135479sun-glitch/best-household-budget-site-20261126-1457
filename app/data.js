// Hearth & Ledger — data.js
// The household's numbers: income sources, budget categories, transactions and
// savings goals. Everything lives in localStorage under one key, seeded on first
// visit with a realistic example household (the Alvarez family) so the planner
// shows a working month before the user enters their own figures.

export const STORE_KEY = 'hearth-and-ledger-v1';

export const CATEGORY_COLORS = {
  Housing: '#234434',
  Groceries: '#5f7a5a',
  Utilities: '#7a9e7e',
  Transport: '#3e6b8e',
  Insurance: '#8a7ca8',
  Health: '#c97b7b',
  Childcare: '#b5502a',
  'Eating out': '#c97b1e',
  Fun: '#e3a82b',
  Clothing: '#a8660f',
  'Home & repairs': '#6b6156',
  Gifts: '#d97706',
  Savings: '#234434',
};

// Which bucket of the 50/30/20 split each category belongs to.
export const CATEGORY_GROUPS = {
  Housing: 'needs',
  Groceries: 'needs',
  Utilities: 'needs',
  Transport: 'needs',
  Insurance: 'needs',
  Health: 'needs',
  Childcare: 'needs',
  'Home & repairs': 'needs',
  'Eating out': 'wants',
  Fun: 'wants',
  Clothing: 'wants',
  Gifts: 'wants',
};

export const GROUP_LABELS = {
  needs: 'Needs',
  wants: 'Wants',
  savings: 'Savings',
};

export const GROUP_TARGETS = { needs: 50, wants: 30, savings: 20 };

function seedState() {
  return {
    householdName: 'The Alvarez family',
    householdNote:
      'Two adults and one child, renting in the suburbs. Figures are the example household’s real monthly plan — replace them with your own.',
    currency: 'USD',
    currentMonth: '2026-11',
    income: [
      { id: 'inc-1', name: 'Take-home pay — Maya', amount: 3150 },
      { id: 'inc-2', name: 'Take-home pay — Jon', amount: 2450 },
      { id: 'inc-3', name: 'Weekend market stall', amount: 320 },
      { id: 'inc-4', name: 'Interest & refunds', amount: 45 },
    ],
    // Monthly plan: what the household intends to spend per category.
    categories: [
      { id: 'cat-housing', name: 'Housing', group: 'needs', budget: 1750 },
      { id: 'cat-groceries', name: 'Groceries', group: 'needs', budget: 580 },
      { id: 'cat-utilities', name: 'Utilities', group: 'needs', budget: 215 },
      { id: 'cat-transport', name: 'Transport', group: 'needs', budget: 310 },
      { id: 'cat-insurance', name: 'Insurance', group: 'needs', budget: 285 },
      { id: 'cat-health', name: 'Health', group: 'needs', budget: 160 },
      { id: 'cat-childcare', name: 'Childcare', group: 'needs', budget: 420 },
      { id: 'cat-home', name: 'Home & repairs', group: 'needs', budget: 120 },
      { id: 'cat-eating', name: 'Eating out', group: 'wants', budget: 180 },
      { id: 'cat-fun', name: 'Fun', group: 'wants', budget: 110 },
      { id: 'cat-clothing', name: 'Clothing', group: 'wants', budget: 95 },
      { id: 'cat-gifts', name: 'Gifts', group: 'wants', budget: 60 },
    ],
    // What the household puts aside each month, by goal.
    goals: [
      { id: 'goal-1', name: 'Emergency fund', target: 6000, saved: 2350, monthly: 380 },
      { id: 'goal-2', name: 'Family holiday — coast trip', target: 2400, saved: 900, monthly: 150 },
      { id: 'goal-3', name: 'Next car', target: 12000, saved: 3100, monthly: 250 },
    ],
    // Transactions are dated; the planner shows the selected month.
    transactions: [
      { id: 'tx-101', date: '2026-11-02', name: 'Rent — November', category: 'Housing', amount: 1750 },
      { id: 'tx-102', date: '2026-11-03', name: 'Weekly shop — GreenMart', category: 'Groceries', amount: 142.6 },
      { id: 'tx-103', date: '2026-11-04', name: 'Electricity bill', category: 'Utilities', amount: 96.4 },
      { id: 'tx-104', date: '2026-11-05', name: 'Bus passes x2', category: 'Transport', amount: 88 },
      { id: 'tx-105', date: '2026-11-07', name: 'Weekly shop — GreenMart', category: 'Groceries', amount: 128.35 },
      { id: 'tx-106', date: '2026-11-08', name: 'Pizza night', category: 'Eating out', amount: 34.5 },
      { id: 'tx-107', date: '2026-11-09', name: 'Car insurance — monthly', category: 'Insurance', amount: 142 },
      { id: 'tx-108', date: '2026-11-10', name: 'After-school care', category: 'Childcare', amount: 210 },
      { id: 'tx-109', date: '2026-11-12', name: 'Pharmacy — inhaler', category: 'Health', amount: 42.8 },
      { id: 'tx-110', date: '2026-11-14', name: 'Weekly shop — GreenMart', category: 'Groceries', amount: 151.2 },
      { id: 'tx-111', date: '2026-11-15', name: 'Fuel', category: 'Transport', amount: 54.3 },
      { id: 'tx-112', date: '2026-11-16', name: 'Cinema — family film', category: 'Fun', amount: 38 },
      { id: 'tx-113', date: '2026-11-18', name: 'Internet bill', category: 'Utilities', amount: 69 },
      { id: 'tx-114', date: '2026-11-19', name: 'Kids’ winter coat', category: 'Clothing', amount: 64.95 },
      { id: 'tx-115', date: '2026-11-21', name: 'Weekly shop — GreenMart', category: 'Groceries', amount: 133.7 },
      { id: 'tx-116', date: '2026-11-22', name: 'Birthday gift — Grandma', category: 'Gifts', amount: 45 },
      { id: 'tx-117', date: '2026-11-23', name: 'Health insurance — monthly', category: 'Insurance', amount: 143 },
      { id: 'tx-118', date: '2026-11-24', name: 'After-school care', category: 'Childcare', amount: 210 },
      { id: 'tx-119', date: '2026-11-25', name: 'Leaky tap — plumber', category: 'Home & repairs', amount: 85 },
      { id: 'tx-120', date: '2026-10-05', name: 'Weekly shop — GreenMart', category: 'Groceries', amount: 138.4 },
      { id: 'tx-121', date: '2026-10-06', name: 'Rent — October', category: 'Housing', amount: 1750 },
      { id: 'tx-122', date: '2026-10-14', name: 'Fuel', category: 'Transport', amount: 61.2 },
      { id: 'tx-123', date: '2026-10-20', name: 'Dentist check-up', category: 'Health', amount: 95 },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.categories) || !Array.isArray(parsed.transactions)) {
      return seedState();
    }
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

// ---- derived numbers -------------------------------------------------------

export function totalIncome(state) {
  return state.income.reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

export function totalPlannedSavings(state) {
  return state.goals.reduce((sum, goal) => sum + Number(goal.monthly || 0), 0);
}

export function monthTransactions(state, monthKey) {
  return state.transactions
    .filter((tx) => tx.date.startsWith(monthKey))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function spentByCategory(state, monthKey) {
  const spent = {};
  for (const tx of state.transactions) {
    if (!tx.date.startsWith(monthKey)) continue;
    spent[tx.category] = (spent[tx.category] || 0) + Number(tx.amount || 0);
  }
  return spent;
}

export function totalSpent(state, monthKey) {
  return Object.values(spentByCategory(state, monthKey)).reduce((a, b) => a + b, 0);
}

// Planned and actual amounts per 50/30/20 group for a month.
// Planned savings come from the goals' monthly contributions; actual savings
// are the same contributions — money moved to a goal is money saved.
export function groupTotals(state, monthKey) {
  const spent = spentByCategory(state, monthKey);
  const planned = { needs: 0, wants: 0, savings: 0 };
  const actual = { needs: 0, wants: 0, savings: 0 };
  for (const cat of state.categories) {
    planned[cat.group] = (planned[cat.group] || 0) + Number(cat.budget || 0);
    actual[cat.group] = (actual[cat.group] || 0) + (spent[cat.name] || 0);
  }
  planned.savings = totalPlannedSavings(state);
  actual.savings = totalPlannedSavings(state);
  return { planned, actual };
}

export function monthName(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shiftMonth(monthKey, delta) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function money(amount) {
  return '$' + Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function moneyShort(amount) {
  return '$' + Math.round(Number(amount || 0)).toLocaleString('en-US');
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
