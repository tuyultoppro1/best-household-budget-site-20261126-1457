// Maplewood Household Budget — seed data and state.
// One job: hold the household's figures and persist them in localStorage.
// Every figure below is fixed seed data for November 2026; the app never
// invents numbers at render time — budget "actual" columns are always sums
// of these transactions, so the pages can never disagree with each other.

export const STORAGE_KEY = 'maplewood-budget-v1';
export const HOUSEHOLD_NAME = 'The Maplewood Household';
export const MONTH_LABEL = 'November 2026';

export const CATEGORIES = [
  'Housing',
  'Groceries',
  'Transport',
  'Utilities',
  'Dining Out',
  'Entertainment',
  'Healthcare',
  'Personal',
];

export const CATEGORY_COLORS = {
  Housing: '#2e6b4f',
  Groceries: '#7ba05b',
  Transport: '#4a7fa5',
  Utilities: '#d9a441',
  'Dining Out': '#c96f4a',
  Entertainment: '#8a6fb8',
  Healthcare: '#4fa08a',
  Personal: '#a85d7a',
};

function seedTransactions() {
  // [id, date, merchant, category, amount, type, note]
  const rows = [
    // Income — the household's November pay.
    [1, '2026-11-01', 'Northwind Payroll — salary', 'Income', 5400.0, 'income', 'Monthly salary, after tax'],
    [2, '2026-11-14', 'Freelance — weekend design work', 'Income', 450.0, 'income', 'Logo work for a local bakery'],
    // Money moved to savings (a transfer, not spending).
    [3, '2026-11-02', 'Transfer to Emergency Fund', 'Savings', 500.0, 'transfer', 'Automatic monthly transfer'],
    // Housing.
    [4, '2026-11-01', 'Maplewood Apartments — rent', 'Housing', 1650.0, 'expense', 'Two-bedroom, November rent'],
    [5, '2026-11-03', "Renter's insurance — Harbor Mutual", 'Housing', 45.0, 'expense', 'Monthly premium'],
    // Groceries — deliberately $22 over the $650 budget this month.
    [6, '2026-11-02', 'Green Mart', 'Groceries', 86.4, 'expense', 'Weekly shop'],
    [7, '2026-11-05', 'Fresh Foods Market', 'Groceries', 74.25, 'expense', 'Weekly shop'],
    [8, '2026-11-08', 'Green Mart', 'Groceries', 92.1, 'expense', 'Weekly shop + pantry stock-up'],
    [9, '2026-11-12', 'Costco', 'Groceries', 128.6, 'expense', 'Bulk rice, oats, paper goods'],
    [10, '2026-11-15', 'Fresh Foods Market', 'Groceries', 68.9, 'expense', 'Weekly shop'],
    [11, '2026-11-19', 'Green Mart', 'Groceries', 81.35, 'expense', 'Weekly shop'],
    [12, '2026-11-22', 'Maplewood Farmers Market', 'Groceries', 42.8, 'expense', 'Vegetables and eggs'],
    [13, '2026-11-26', 'Fresh Foods Market', 'Groceries', 97.6, 'expense', 'Thanksgiving groceries'],
    // Transport.
    [14, '2026-11-01', 'City Metro — monthly pass', 'Transport', 85.0, 'expense', 'Unlimited transit pass'],
    [15, '2026-11-06', 'Shell — fuel', 'Transport', 42.3, 'expense', ''],
    [16, '2026-11-13', 'Shell — fuel', 'Transport', 38.75, 'expense', ''],
    [17, '2026-11-17', 'Rideshare — airport run', 'Transport', 18.4, 'expense', ''],
    [18, '2026-11-20', 'Shell — fuel', 'Transport', 41.2, 'expense', ''],
    [19, '2026-11-24', 'Downtown parking garage', 'Transport', 12.0, 'expense', ''],
    [20, '2026-11-27', 'Rideshare — late night home', 'Transport', 22.5, 'expense', ''],
    // Utilities.
    [21, '2026-11-04', 'City Power — electricity', 'Utilities', 96.4, 'expense', 'October usage billed in November'],
    [22, '2026-11-07', 'FiberNet — internet', 'Utilities', 79.0, 'expense', 'Monthly broadband'],
    [23, '2026-11-10', 'City Water', 'Utilities', 58.25, 'expense', ''],
    [24, '2026-11-18', 'Mobile — two lines', 'Utilities', 86.0, 'expense', 'Family plan'],
    // Dining out.
    [25, '2026-11-03', 'Maple Cafe', 'Dining Out', 24.5, 'expense', 'Breakfast with the kids'],
    [26, '2026-11-07', 'Burger Barn', 'Dining Out', 31.2, 'expense', 'Friday dinner'],
    [27, '2026-11-11', 'Sakura Sushi', 'Dining Out', 48.75, 'expense', 'Anniversary dinner'],
    [28, '2026-11-14', 'Tony’s Pizza', 'Dining Out', 27.9, 'expense', 'Movie night pizza'],
    [29, '2026-11-21', 'Bangkok Thai — takeout', 'Dining Out', 34.6, 'expense', ''],
    [30, '2026-11-25', 'The Corner Brunch', 'Dining Out', 42.15, 'expense', 'Weekend brunch'],
    // Entertainment.
    [31, '2026-11-02', 'Regal Cinema — movie night', 'Entertainment', 28.0, 'expense', 'Two tickets'],
    [32, '2026-11-09', 'StreamPlus — monthly', 'Entertainment', 15.99, 'expense', 'Streaming subscription'],
    [33, '2026-11-16', 'Concert — The Willows live', 'Entertainment', 65.0, 'expense', 'Two tickets'],
    [34, '2026-11-23', 'Game Night — board game', 'Entertainment', 32.5, 'expense', 'Family game night'],
    // Healthcare.
    [35, '2026-11-05', 'CVS Pharmacy', 'Healthcare', 24.8, 'expense', 'Prescription refill'],
    [36, '2026-11-13', 'Bright Smile Dental — copay', 'Healthcare', 75.0, 'expense', 'Six-month checkup'],
    [37, '2026-11-19', 'CVS Pharmacy', 'Healthcare', 18.45, 'expense', 'Cold medicine'],
    // Personal.
    [38, '2026-11-06', 'Shear Delight — haircut', 'Personal', 38.0, 'expense', ''],
    [39, '2026-11-12', 'Old Navy — kids’ clothes', 'Personal', 64.9, 'expense', 'Winter jackets'],
    [40, '2026-11-20', 'FitLife Gym — monthly', 'Personal', 35.0, 'expense', 'Membership'],
    [41, '2026-11-26', 'Gift — birthday present', 'Personal', 28.0, 'expense', 'For grandma'],
  ];
  return rows.map(([id, date, merchant, category, amount, type, note]) => ({
    id: 't' + id,
    date,
    merchant,
    category,
    amount,
    type,
    note: note || '',
  }));
}

function seedBudgets() {
  return [
    { category: 'Housing', limit: 1850 },
    { category: 'Groceries', limit: 650 },
    { category: 'Transport', limit: 380 },
    { category: 'Utilities', limit: 320 },
    { category: 'Dining Out', limit: 300 },
    { category: 'Entertainment', limit: 220 },
    { category: 'Healthcare', limit: 200 },
    { category: 'Personal', limit: 180 },
  ];
}

function seedGoals() {
  return [
    { id: 'g1', name: 'Emergency Fund', target: 5000, saved: 3250, note: 'Six months of essentials, kept in a high-yield savings account.' },
    { id: 'g2', name: 'Family Vacation', target: 2400, saved: 1180, note: 'A week at the lake cabin next summer — deposit due in March.' },
    { id: 'g3', name: 'New Car Down Payment', target: 8000, saved: 2750, note: 'Replacing the 2012 sedan before next winter.' },
  ];
}

function seedBills() {
  // [id, name, amount, due, paid]
  const rows = [
    ['b1', 'Rent — Maplewood Apartments', 1650.0, '2026-12-01', true],
    ['b2', 'StreamPlus subscription', 15.99, '2026-12-03', true],
    ['b3', 'City Power — electricity', 118.0, '2026-12-05', false],
    ['b4', 'FiberNet — internet', 79.0, '2026-12-08', false],
    ['b5', 'Credit card — minimum payment', 320.0, '2026-12-10', false],
    ['b6', 'City Water', 64.0, '2026-12-12', false],
    ['b7', 'Mobile — two lines', 89.0, '2026-12-15', false],
    ['b8', 'Car insurance — Harbor Mutual', 146.0, '2026-12-18', false],
    ['b9', 'FitLife Gym — membership', 35.0, '2026-12-20', false],
  ];
  return rows.map(([id, name, amount, due, paid]) => ({ id, name, amount, due, paid }));
}

export function seedState() {
  return {
    version: 1,
    transactions: seedTransactions(),
    budgets: seedBudgets(),
    goals: seedGoals(),
    bills: seedBills(),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch (_err) {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

// --- Derived figures: always computed from the transactions, never typed. ---

export function totalIncome(state) {
  return state.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpent(state) {
  return state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalTransferredToSavings(state) {
  return state.transactions
    .filter((t) => t.type === 'transfer')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function categorySpent(state, category) {
  return state.transactions
    .filter((t) => t.type === 'expense' && t.category === category)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function budgetRows(state) {
  return state.budgets.map((b) => {
    const spent = categorySpent(state, b.category);
    return { category: b.category, limit: b.limit, spent, remaining: b.limit - spent };
  });
}

export function money(n) {
  return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function pct(n) {
  return Math.round(n * 100) + '%';
}

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[m - 1] + ' ' + d + ', ' + y;
}
