// Maplewood Household Budget — router.
// One job: read the URL hash, pick a page, and hand it the app element.
// Every page is reachable by its own link (#/dashboard, #/transactions,
// #/budget, #/goals, #/bills, #/reports) and the nav highlights where you are.

import {
  bindBills,
  bindBudget,
  bindDashboard,
  bindGoals,
  bindReports,
  bindTransactions,
  renderBills,
  renderBudget,
  renderDashboard,
  renderGoals,
  renderReports,
  renderTransactions,
} from './views.js';

export const ROUTES = [
  { hash: '#/dashboard', label: 'Dashboard' },
  { hash: '#/transactions', label: 'Transactions' },
  { hash: '#/budget', label: 'Budget' },
  { hash: '#/goals', label: 'Goals' },
  { hash: '#/bills', label: 'Bills' },
  { hash: '#/reports', label: 'Reports' },
];

const PAGES = {
  '#/dashboard': { render: renderDashboard, bind: bindDashboard },
  '#/transactions': { render: renderTransactions, bind: bindTransactions },
  '#/budget': { render: renderBudget, bind: bindBudget },
  '#/goals': { render: renderGoals, bind: bindGoals },
  '#/bills': { render: renderBills, bind: bindBills },
  '#/reports': { render: renderReports, bind: bindReports },
};

export function currentHash() {
  const h = window.location.hash || '#/dashboard';
  return PAGES[h] ? h : '#/dashboard';
}

export function renderNav(activeHash) {
  return ROUTES.map(
    (r) =>
      '<a href="' +
      r.hash +
      '" class="nav-link' +
      (r.hash === activeHash ? ' active' : '') +
      '"' +
      (r.hash === activeHash ? ' aria-current="page"' : '') +
      '>' +
      r.label +
      '</a>',
  ).join('');
}

// Render the current page into #app and wire its controls.
// `ctx` carries the shared state helpers from app.js.
export function route(ctx) {
  const hash = currentHash();
  const page = PAGES[hash];
  const app = document.getElementById('app');
  const rerender = () => route(ctx);
  if (hash === '#/transactions') {
    app.innerHTML = page.render(ctx.state, ctx.filter);
    page.bind(ctx.state, ctx.save, rerender, ctx.filter);
  } else if (hash === '#/budget' || hash === '#/goals' || hash === '#/bills') {
    app.innerHTML = page.render(ctx.state);
    page.bind(ctx.state, ctx.save, rerender);
  } else if (hash === '#/reports' || hash === '#/dashboard') {
    app.innerHTML = page.render(ctx.state);
    page.bind(ctx.state);
  } else {
    app.innerHTML = page.render(ctx.state);
    page.bind(ctx.state);
  }
  document.getElementById('nav').innerHTML = renderNav(hash);
  window.scrollTo(0, 0);
}
