// Hearth & Ledger — views.js
// One render function per page. Each returns an HTML string for #app; main.js
// wires up the controls afterwards. All figures come from data.js, so every
// number on screen is computed live from the household's own state.

import {
  CATEGORY_COLORS,
  GROUP_LABELS,
  GROUP_TARGETS,
  escapeHtml,
  groupTotals,
  money,
  moneyShort,
  monthName,
  monthTransactions,
  pct,
  spentByCategory,
  totalIncome,
  totalPlannedSavings,
  totalSpent,
} from './data.js';
import { donutChart, plannedVsActualBars, splitBar } from './charts.js';

function monthBar(state) {
  return `<div class="month-bar">
    <div>
      <div class="month-name">${monthName(state.currentMonth)}</div>
      <div class="month-note">Showing ${escapeHtml(state.householdName)} · example household figures until you change them</div>
    </div>
    <div>
      <button type="button" class="btn ghost small" data-action="prev-month" aria-label="Previous month">← Prev</button>
      <button type="button" class="btn ghost small" data-action="next-month" aria-label="Next month">Next →</button>
    </div>
  </div>`;
}

function statCard(label, value, sub, valueClass = '') {
  return `<div class="card stat">
    <div class="label">${label}</div>
    <div class="value ${valueClass}">${value}</div>
    <div class="sub">${sub}</div>
  </div>`;
}

// ---- Dashboard -------------------------------------------------------------

export function renderDashboard(state) {
  const month = state.currentMonth;
  const income = totalIncome(state);
  const spent = totalSpent(state, month);
  const savings = totalPlannedSavings(state);
  const left = income - spent - savings;
  const groups = groupTotals(state, month);
  const spentByCat = spentByCategory(state, month);
  const recent = monthTransactions(state, month).slice(0, 6);

  const donutSegments = state.categories
    .map((cat) => ({
      label: cat.name,
      value: spentByCat[cat.name] || 0,
      color: CATEGORY_COLORS[cat.name] || '#8a7ca8',
    }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);

  const unassigned = Math.max(0, income - groups.planned.needs - groups.planned.wants - groups.planned.savings);
  const savingsRate = pct(savings, income);

  return `
  <section class="page-head">
    <span class="eyebrow">Dashboard</span>
    <h1>How is ${escapeHtml(state.householdName)} doing?</h1>
    <p class="lede">One page that answers the only question that matters at the end of the month:
    did the money go where we meant it to go? Everything below is live — change a figure in the
    Planner and these numbers move.</p>
  </section>
  ${monthBar(state)}
  <div class="grid grid-4" style="margin-bottom:18px">
    ${statCard('Monthly income', money(income), `${state.income.length} sources`, 'positive')}
    ${statCard('Spent so far', money(spent), `${monthTransactions(state, month).length} transactions`)}
    ${statCard('Going to savings', money(savings), `${savingsRate}% of income — target 20%`, savingsRate >= 20 ? 'good' : 'warn')}
    ${statCard('Left to spend', money(left), left >= 0 ? 'after spending + savings' : 'over budget — see Planner', left >= 0 ? 'good' : 'warn')}
  </div>

  <div class="grid grid-2" style="margin-bottom:18px">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="chart-wrap">
        ${donutChart(donutSegments, spent)}
        <ul class="legend">
          ${donutSegments
            .map(
              (s) =>
                `<li><span><span class="swatch" style="background:${s.color}"></span>${escapeHtml(s.label)}</span><span class="amt">${money(s.value)}</span></li>`,
            )
            .join('') || '<li class="empty">No spending recorded this month yet.</li>'}
        </ul>
      </div>
      <p class="hint">Housing is the biggest slice, as it is for most households — the point of the donut is
      to spot the slice that quietly grew. <a href="#/planner">Adjust the plan →</a></p>
    </section>

    <section class="card">
      <h2>The 50/30/20 split, live</h2>
      <p class="hint">The rule of thumb: about 50% of take-home pay on needs, 30% on wants, 20% to savings.
      This bar is computed from your plan, not from a fixed template.</p>
      ${splitBar(
        { needs: groups.planned.needs, wants: groups.planned.wants, savings: groups.planned.savings, unassigned },
        income,
      )}
      <p class="target-note">Targets: needs 50% · wants 30% · savings 20%. This household plans
      ${pct(groups.planned.needs, income)}% needs, ${pct(groups.planned.wants, income)}% wants and
      ${pct(groups.planned.savings, income)}% savings — needs run high because childcare and rent
      are fixed, so wants stay lean. ${unassigned > 0 ? `<strong>${money(unassigned)} is still unassigned</strong> — give it a job in the Planner or a Goal.` : ''}</p>
      <p><a class="btn small" href="#/guide">Read how the split works</a></p>
    </section>
  </div>

  <div class="grid grid-2">
    <section class="card">
      <h2>Plan vs actual</h2>
      <p class="hint">Pale bar: what you planned. Solid bar: what you actually spent. Terracotta means over budget.</p>
      ${plannedVsActualBars(
        state.categories.map((cat) => ({
          name: cat.name,
          planned: cat.budget,
          actual: spentByCat[cat.name] || 0,
        })),
      )}
    </section>

    <section class="card">
      <h2>Latest spending</h2>
      ${recent.length === 0
        ? '<p class="empty">No transactions this month yet. Add one in the Planner.</p>'
        : `<table>
          <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
          <tbody>
          ${recent
            .map(
              (tx) => `<tr>
                <td class="nowrap">${tx.date.slice(5)}</td>
                <td>${escapeHtml(tx.name)}</td>
                <td><span class="cat-dot" style="background:${CATEGORY_COLORS[tx.category] || '#8a7ca8'}"></span>${escapeHtml(tx.category)}</td>
                <td class="num">${money(tx.amount)}</td>
              </tr>`,
            )
            .join('')}
          </tbody>
        </table>`}
      <p style="margin-top:12px"><a class="btn small" href="#/planner">Add a transaction</a></p>
    </section>
  </div>`;
}

// ---- Planner ---------------------------------------------------------------

export function renderPlanner(state, ui = {}) {
  const editingTxId = ui.editingTxId || null;
  const month = state.currentMonth;
  const income = totalIncome(state);
  const spent = totalSpent(state, month);
  const savings = totalPlannedSavings(state);
  const spentByCat = spentByCategory(state, month);
  const txs = monthTransactions(state, month);
  const groups = groupTotals(state, month);
  const unassigned = income - groups.planned.needs - groups.planned.wants - groups.planned.savings;

  const categoryOptions = state.categories
    .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)} (${GROUP_LABELS[c.group]})</option>`)
    .join('');

  return `
  <section class="page-head">
    <span class="eyebrow">Planner</span>
    <h1>Plan ${monthName(month)}</h1>
    <p class="lede">Set what comes in, set what each category may spend, and record what actually leaves.
    The split at the bottom re-computes the moment you change anything.</p>
  </section>
  ${monthBar(state)}

  <div class="grid grid-2" style="margin-bottom:18px">
    <section class="card">
      <h2>Income — ${money(income)} / month</h2>
      <table>
        <thead><tr><th>Source</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>
          ${state.income
            .map(
              (item) => `<tr>
                <td>${escapeHtml(item.name)}</td>
                <td class="num">${money(item.amount)}</td>
                <td class="right"><button type="button" class="linklike danger" data-action="delete-income" data-id="${item.id}">Remove</button></td>
              </tr>`,
            )
            .join('')}
        </tbody>
      </table>
      <form data-form="add-income" class="inline-form" style="margin-top:14px">
        <div class="field"><label for="inc-name">New income source</label>
          <input id="inc-name" name="name" type="text" placeholder="e.g. Overtime" required></div>
        <div class="field"><label for="inc-amount">Monthly amount ($)</label>
          <input id="inc-amount" name="amount" type="number" min="0" step="0.01" placeholder="0.00" required></div>
        <button class="btn small" type="submit">Add income</button>
      </form>
    </section>

    <section class="card">
      <h2>Monthly budget by category</h2>
      <p class="hint">Change any figure and press <strong>Save plan</strong> — the dashboard, the split and
      the plan-vs-actual bars all update. Totals: needs ${money(groups.planned.needs)} ·
      wants ${money(groups.planned.wants)} · savings ${money(savings)}.</p>
      <form data-form="save-plan">
        <div class="table-scroll"><table>
          <thead><tr><th>Category</th><th>Group</th><th class="num">Spent</th><th class="num">Budget $</th></tr></thead>
          <tbody>
            ${state.categories
              .map((cat) => {
                const actual = spentByCat[cat.name] || 0;
                return `<tr class="${actual > cat.budget ? 'over' : ''}">
                  <td><span class="cat-dot" style="background:${CATEGORY_COLORS[cat.name] || '#8a7ca8'}"></span>${escapeHtml(cat.name)}</td>
                  <td>${GROUP_LABELS[cat.group]}</td>
                  <td class="num">${money(actual)}</td>
                  <td class="num"><input type="number" min="0" step="1" name="budget-${cat.id}" value="${cat.budget}" aria-label="Budget for ${escapeHtml(cat.name)}" style="width:110px;text-align:right"></td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table></div>
        <p style="margin-top:12px">
          <button class="btn" type="submit">Save plan</button>
          <span class="small muted" style="margin-left:10px">${unassigned >= 0 ? `${money(unassigned)} unassigned` : `${money(-unassigned)} over budget — trim a category or a goal`}</span>
        </p>
      </form>
    </section>
  </div>

  <section class="card" style="margin-bottom:18px">
    <h2>The 50/30/20 split, from your plan</h2>
    ${splitBar(
      { needs: groups.planned.needs, wants: groups.planned.wants, savings: groups.planned.savings, unassigned: Math.max(0, unassigned) },
      income,
    )}
    <p class="target-note">Targets — needs 50% · wants 30% · savings 20%. Yours now:
    needs ${pct(groups.planned.needs, income)}% · wants ${pct(groups.planned.wants, income)}% · savings ${pct(groups.planned.savings, income)}%.
    ${unassigned > 0 ? `The remaining ${money(unassigned)} (${pct(unassigned, income)}%) has no job yet — assign it to a category or raise a goal's monthly amount.` : ''}</p>
  </section>

  <section class="card">
    <h2>Transactions — ${monthName(month)} <span class="pill">${txs.length} recorded</span></h2>
    <form data-form="add-transaction" style="margin-bottom:16px">
      <div class="form-row">
        <div class="field"><label for="tx-date">Date</label>
          <input id="tx-date" name="date" type="date" value="${month}-15" required></div>
        <div class="field"><label for="tx-name">What was it?</label>
          <input id="tx-name" name="name" type="text" placeholder="e.g. Weekly shop" required></div>
        <div class="field"><label for="tx-category">Category</label>
          <select id="tx-category" name="category">${categoryOptions}</select></div>
        <div class="field"><label for="tx-amount">Amount ($)</label>
          <input id="tx-amount" name="amount" type="number" min="0" step="0.01" placeholder="0.00" required></div>
      </div>
      <button class="btn" type="submit">Add transaction</button>
    </form>
    ${txs.length === 0
      ? '<p class="empty">Nothing recorded this month yet — add your first transaction above.</p>'
      : `<div class="table-scroll"><table>
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>
          ${txs
            .map((tx) => {
              if (tx.id === editingTxId) {
                return `<tr><td colspan="5">
                  <form data-form="edit-transaction" data-id="${tx.id}">
                    <div class="form-row">
                      <div class="field"><label>Date</label><input name="date" type="date" value="${tx.date}" required></div>
                      <div class="field"><label>What was it?</label><input name="name" type="text" value="${escapeHtml(tx.name)}" required></div>
                      <div class="field"><label>Category</label><select name="category">${state.categories
                        .map((c) => `<option value="${escapeHtml(c.name)}" ${c.name === tx.category ? 'selected' : ''}>${escapeHtml(c.name)}</option>`)
                        .join('')}</select></div>
                      <div class="field"><label>Amount ($)</label><input name="amount" type="number" min="0" step="0.01" value="${tx.amount}" required></div>
                    </div>
                    <button class="btn small" type="submit">Save changes</button>
                    <button type="button" class="btn ghost small" data-action="cancel-edit">Cancel</button>
                  </form>
                </td></tr>`;
              }
              return `<tr>
                <td class="nowrap">${tx.date}</td>
                <td>${escapeHtml(tx.name)}</td>
                <td><span class="cat-dot" style="background:${CATEGORY_COLORS[tx.category] || '#8a7ca8'}"></span>${escapeHtml(tx.category)}</td>
                <td class="num">${money(tx.amount)}</td>
                <td class="right">
                  <button type="button" class="linklike" data-action="edit-transaction" data-id="${tx.id}">Edit</button> ·
                  <button type="button" class="linklike danger" data-action="delete-transaction" data-id="${tx.id}">Delete</button>
                </td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table></div>`}
    <p class="small muted" style="margin-top:10px">Total spent in ${monthName(month)}: <strong>${money(spent)}</strong> of ${money(income)} income.</p>
  </section>`;
}

// ---- Goals -----------------------------------------------------------------

function goalCard(goal) {
  const progress = goal.target > 0 ? Math.min(100, (goal.saved / goal.target) * 100) : 0;
  const remaining = Math.max(0, goal.target - goal.saved);
  const monthsLeft = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly) : null;
  return `<article class="goal">
    <header>
      <h3>${escapeHtml(goal.name)}</h3>
      <span class="pill ${progress >= 100 ? '' : 'amber'}">${Math.round(progress)}% saved</span>
    </header>
    <div class="goal-figures">
      <span><strong>${money(goal.saved)}</strong> saved</span>
      <span>of <strong>${money(goal.target)}</strong> target</span>
      <span><strong>${money(remaining)}</strong> to go</span>
    </div>
    <div class="progress" role="img" aria-label="${escapeHtml(goal.name)}: ${Math.round(progress)} percent saved">
      <span class="${progress >= 100 ? '' : 'amber'}" style="width:${progress.toFixed(1)}%"></span>
    </div>
    <p class="goal-meta">${monthsLeft === null ? 'Set a monthly amount to see when you get there.' : monthsLeft === 0 ? 'Goal reached — well done.' : `About ${monthsLeft} month${monthsLeft === 1 ? '' : 's'} to go at the current monthly amount.`}</p>
    <form data-form="goal-monthly" data-id="${goal.id}">
      <label for="monthly-${goal.id}">Monthly contribution — <output>${money(goal.monthly)}</output> / month</label>
      <input id="monthly-${goal.id}" name="monthly" type="range" min="0" max="1000" step="10" value="${goal.monthly}" data-action="goal-slider" data-id="${goal.id}">
      <div style="display:flex;gap:10px;align-items:center;margin-top:10px;flex-wrap:wrap">
        <button class="btn small" type="submit">Save monthly amount</button>
        <button type="button" class="btn ghost small" data-action="goal-add-saved" data-id="${goal.id}">Add this month's ${money(goal.monthly)} to saved</button>
        <button type="button" class="linklike danger" data-action="delete-goal" data-id="${goal.id}">Delete goal</button>
      </div>
    </form>
  </article>`;
}

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + Number(g.saved || 0), 0);
  const totalTarget = state.goals.reduce((s, g) => s + Number(g.target || 0), 0);
  const monthly = totalPlannedSavings(state);
  return `
  <section class="page-head">
    <span class="eyebrow">Savings goals</span>
    <h1>What are we saving for?</h1>
    <p class="lede">A budget without a goal is just a list of limits. Give the savings a name and a date,
    and the monthly amount becomes a promise instead of a leftover.</p>
  </section>

  <div class="grid grid-3" style="margin-bottom:18px">
    ${statCard('Saved so far', money(totalSaved), `across ${state.goals.length} goals`, 'positive')}
    ${statCard('Total target', money(totalTarget), `${pct(totalSaved, totalTarget)}% of the way there`)}
    ${statCard('Saving each month', money(monthly), `${pct(monthly, totalIncome(state))}% of income — target 20%`, pct(monthly, totalIncome(state)) >= 20 ? 'good' : 'warn')}
  </div>

  <div class="grid grid-2" style="margin-bottom:18px">
    ${state.goals.map(goalCard).join('')}
  </div>

  <section class="card">
    <h2>Start a new goal</h2>
    <form data-form="add-goal">
      <div class="form-row">
        <div class="field"><label for="goal-name">Goal name</label>
          <input id="goal-name" name="name" type="text" placeholder="e.g. New washing machine" required></div>
        <div class="field"><label for="goal-target">Target amount ($)</label>
          <input id="goal-target" name="target" type="number" min="1" step="1" placeholder="1000" required></div>
        <div class="field"><label for="goal-saved">Already saved ($)</label>
          <input id="goal-saved" name="saved" type="number" min="0" step="1" placeholder="0" value="0"></div>
        <div class="field"><label for="goal-monthly-new">Monthly amount ($)</label>
          <input id="goal-monthly-new" name="monthly" type="number" min="0" step="1" placeholder="100" value="100"></div>
      </div>
      <button class="btn" type="submit">Add goal</button>
    </form>
    <p class="hint" style="margin-top:14px">Tip: keep the emergency fund first. Three to six months of essential
    spending in an account you can reach in a day is the goal that makes all the others safe to chase.</p>
  </section>`;
}

// ---- Guide -----------------------------------------------------------------

export function renderGuide(state) {
  const income = totalIncome(state);
  const groups = groupTotals(state, state.currentMonth);
  // Read the two big fixed costs from the plan itself, so this worked example
  // stays true even after the user changes their own budget.
  const rentBudget = state.categories.find((c) => c.name === 'Housing')?.budget ?? 0;
  const childcareBudget = state.categories.find((c) => c.name === 'Childcare')?.budget ?? 0;
  return `
  <section class="page-head">
    <span class="eyebrow">Guide</span>
    <h1>Budgeting that survives real life</h1>
    <p class="lede">No guilt, no spreadsheets the size of a phone book. Four ideas, used in order, and a
    worked example from the household already loaded in this planner.</p>
  </section>

  <div class="grid grid-2" style="margin-bottom:18px">
    <section class="card tinted">
      <h2>The 50/30/20 split, in plain words</h2>
      <p>Take your monthly take-home pay — the money that actually lands in the account — and aim to split it
      roughly into three buckets:</p>
      <ul>
        <li><strong>Needs (about 50%):</strong> rent or mortgage, groceries, utilities, transport, insurance, health, childcare — the bills that keep the household running.</li>
        <li><strong>Wants (about 30%):</strong> eating out, streaming, hobbies, clothes beyond replacement, gifts — the things that make life good but not the things that keep it going.</li>
        <li><strong>Savings (about 20%):</strong> emergency fund first, then extra debt payments, then longer goals like a holiday or a car.</li>
      </ul>
      <p>It is a compass, not a law. A family renting in an expensive city may sit at 60% needs and 10% wants
      for a while — the point is to know the number, not to feel bad about it.</p>
    </section>

    <section class="card amber">
      <h2>Worked example: the Alvarez family</h2>
      <p>The example household in this planner brings home <strong>${money(income)}</strong> a month.
      Their plan splits it as:</p>
      <ul>
        <li>Needs <strong>${money(groups.planned.needs)}</strong> — ${pct(groups.planned.needs, income)}% (rent ${money(rentBudget)} and childcare ${money(childcareBudget)} are the big fixed costs)</li>
        <li>Wants <strong>${money(groups.planned.wants)}</strong> — ${pct(groups.planned.wants, income)}% (kept deliberately lean)</li>
        <li>Savings <strong>${money(groups.planned.savings)}</strong> — ${pct(groups.planned.savings, income)}% (emergency fund, holiday, next car)</li>
      </ul>
      <p>Their needs run above 50% — normal for a renting family with a child in care — so they keep wants
      small instead of pretending the 50% target is reachable this year. Change any figure in the
      <a href="#/planner">Planner</a> and this example updates to your household.</p>
    </section>
  </div>

  <section class="card" style="margin-bottom:18px">
    <h2>Four steps to a budget that sticks</h2>
    <ol class="guide-steps">
      <li><strong>Write down what comes in.</strong> Take-home pay first, then anything regular — a side job,
      benefits, interest. If income varies, budget on the lowest recent month and treat extra as a bonus.
      <a href="#/planner">Add your income →</a></li>
      <li><strong>List the fixed bills before anything else.</strong> Rent, utilities, insurance, transport,
      childcare. These are the numbers the month has to cover before a single want is considered.</li>
      <li><strong>Give every dollar a job.</strong> Plan each category, then move the savings out on payday —
      before spending starts, not from whatever is left. Unassigned money in this planner is shown on the
      split bar so it cannot hide.</li>
      <li><strong>Check in once a week, for ten minutes.</strong> Record what you spent, compare it with the
      plan on the <a href="#/">Dashboard</a>, and move money between categories when life happens. A budget
      you adjust is a budget you keep.</li>
    </ol>
  </section>

  <div class="grid grid-2">
    <section class="card">
      <h2>Common traps</h2>
      <ul>
        <li><strong>Budgeting on gross pay.</strong> Tax and deductions never reach you — plan on take-home only.</li>
        <li><strong>Forgetting the irregular bills.</strong> Car registration, annual insurance, school fees. Divide each by 12 and set it aside monthly.</li>
        <li><strong>One “misc” bucket for everything.</strong> It always overflows. Split it into named categories, even small ones.</li>
        <li><strong>Treating savings as a leftover.</strong> Leftovers rarely arrive. Pay the future first, on payday.</li>
      </ul>
    </section>
    <section class="card">
      <h2>Your data stays yours</h2>
      <p>Everything you enter is saved in this browser only, using localStorage. There is no account, no
      server and no tracking — close the tab and your numbers are still here when you come back, on this
      device.</p>
      <p>Want a fresh start? The footer link restores the example household at any time, and every change
      you make is saved the moment you make it.</p>
      <p><a class="btn" href="#/planner">Open the Planner</a></p>
    </section>
  </div>`;
}
