// Maplewood Household Budget — bootstrap.
// One job: load the household's state, hand it to the router, and keep the
// footer honest (reset link, data note). No network, no framework.

import { loadState, resetState, saveState } from './data.js';
import { route } from './router.js';

const state = loadState();
const filter = { q: '', cat: 'All' };

const ctx = {
  state,
  filter,
  save: () => saveState(state),
};

window.addEventListener('hashchange', () => route(ctx));

document.getElementById('reset-data').addEventListener('click', (e) => {
  e.preventDefault();
  const fresh = resetState();
  ctx.state.transactions = fresh.transactions;
  ctx.state.budgets = fresh.budgets;
  ctx.state.goals = fresh.goals;
  ctx.state.bills = fresh.bills;
  route(ctx);
});

route(ctx);
