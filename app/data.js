// The Alder household — November 2026 fixture data.
// Every total on screen is computed from these rows at render time; nothing
// in the UI hardcodes a sum that also appears elsewhere.
const HOUSEHOLD = {
  name: 'The Alder Household',
  members: 'Mara & Tomas Alder, with June (9) and Milo (6)',
  month: 'November 2026',
  asOf: '28 November 2026',
  currency: 'USD',
};

const CATEGORIES = [
  { key: 'housing',   label: 'Housing',   budget: 1800, color: '#1f5c46' },
  { key: 'food',      label: 'Food',      budget: 720,  color: '#3e7d5b' },
  { key: 'transport', label: 'Transport', budget: 340,  color: '#7a9e7e' },
  { key: 'utilities', label: 'Utilities', budget: 260,  color: '#c08a2d' },
  { key: 'fun',       label: 'Fun',       budget: 220,  color: '#8a6fb8' },
  { key: 'health',    label: 'Health',    budget: 180,  color: '#4a7fa5' },
  { key: 'kids',      label: 'Kids',      budget: 300,  color: '#c05b2e' },
  { key: 'savings',   label: 'Savings',   budget: 800,  color: '#2e6f6a' },
];

// amount > 0 is money in, < 0 is money out. Savings rows are transfers to the
// household's own savings pots: set aside, not spent.
const TRANSACTIONS = [
  { date: '2026-11-01', desc: 'Salary — Mara Alder',            cat: 'income',    amount: 5200.00 },
  { date: '2026-11-01', desc: 'Rent — Alder House',             cat: 'housing',   amount: -1800.00 },
  { date: '2026-11-02', desc: 'To emergency fund',              cat: 'savings',   amount: -500.00 },
  { date: '2026-11-02', desc: 'Weekly market — Green Grocer',   cat: 'food',      amount: -96.40 },
  { date: '2026-11-03', desc: 'Fuel — Station on Mill Road',    cat: 'transport', amount: -42.00 },
  { date: '2026-11-04', desc: 'Bus passes — both adults',       cat: 'transport', amount: -68.00 },
  { date: '2026-11-05', desc: 'Weekly market — Green Grocer',   cat: 'food',      amount: -54.20 },
  { date: '2026-11-05', desc: 'School lunches — June & Milo',   cat: 'kids',      amount: -86.00 },
  { date: '2026-11-06', desc: 'Pharmacy — cough syrup, plasters', cat: 'health',  amount: -28.40 },
  { date: '2026-11-07', desc: 'Freelance — Tomas Alder',        cat: 'income',    amount: 640.00 },
  { date: '2026-11-08', desc: 'Cinema — family Saturday',       cat: 'fun',       amount: -34.00 },
  { date: '2026-11-09', desc: 'Weekly market — Green Grocer',   cat: 'food',      amount: -128.75 },
  { date: '2026-11-10', desc: 'Electric bill — North Power',    cat: 'utilities', amount: -132.00 },
  { date: '2026-11-11', desc: 'Internet — Fiber 200',           cat: 'utilities', amount: -79.00 },
  { date: '2026-11-12', desc: 'Weekly market — Green Grocer',   cat: 'food',      amount: -61.30 },
  { date: '2026-11-13', desc: 'Streaming — films & shows',      cat: 'fun',       amount: -15.99 },
  { date: '2026-11-14', desc: 'Refund — energy provider',       cat: 'income',    amount: 120.00 },
  { date: '2026-11-15', desc: 'Fuel — Station on Mill Road',    cat: 'transport', amount: -38.50 },
  { date: '2026-11-16', desc: 'Weekly market — Green Grocer',   cat: 'food',      amount: -88.90 },
  { date: '2026-11-16', desc: 'To holiday fund',                cat: 'savings',   amount: -200.00 },
  { date: '2026-11-17', desc: 'Water bill — City Water',        cat: 'utilities', amount: -64.00 },
  { date: '2026-11-18', desc: 'School shoes — Milo',            cat: 'kids',      amount: -59.99 },
  { date: '2026-11-19', desc: 'Books — June birthday present',  cat: 'fun',       amount: -27.50 },
  { date: '2026-11-20', desc: 'Weekly market — Green Grocer',   cat: 'food',      amount: -142.10 },
  { date: '2026-11-21', desc: 'Dentist — Tomas check-up',       cat: 'health',    amount: -95.00 },
  { date: '2026-11-22', desc: 'Parking — town centre',          cat: 'transport', amount: -12.00 },
  { date: '2026-11-23', desc: 'Swimming lessons — both kids',   cat: 'kids',      amount: -45.00 },
  { date: '2026-11-24', desc: 'Weekly market — Green Grocer',   cat: 'food',      amount: -73.45 },
  { date: '2026-11-26', desc: 'Board game — family night',      cat: 'fun',       amount: -42.00 },
  { date: '2026-11-27', desc: 'Weekly market — Green Grocer',   cat: 'food',      amount: -49.80 },
];

// Scheduled payments. These are the scheduled side of payments that also
// appear above as transactions, so they are counted once, in spending.
const BILLS = [
  { name: 'Rent — Alder House',        amount: 1800, dueDay: 1,  paid: true },
  { name: 'Gym — Riverside Fitness',   amount: 45,   dueDay: 8,  paid: true },
  { name: 'Electric — North Power',    amount: 132,  dueDay: 12, paid: true },
  { name: 'Internet — Fiber 200',      amount: 79,   dueDay: 15, paid: true },
  { name: 'Water — City Water',        amount: 64,   dueDay: 18, paid: true },
  { name: 'Phone — both mobiles',      amount: 96,   dueDay: 20, paid: true },
  { name: 'Home insurance',            amount: 210,  dueDay: 25, paid: true },
  { name: 'Car insurance',             amount: 118,  dueDay: 28, paid: false },
];

const GOALS = [
  { name: 'Emergency fund',   target: 6000, saved: 4120, note: '3 months of essentials' },
  { name: 'Summer holiday',   target: 1500, saved: 860,  note: 'Train to the coast, 2 weeks' },
  { name: 'New bikes',        target: 900,  saved: 235,  note: 'One each for June & Milo' },
];

const DEBTS = [
  { name: 'Credit card',  balance: 1240, apr: 19.9, payment: 120, note: 'Pay this one first — highest rate' },
  { name: 'Student loan', balance: 3800, apr: 5.4,  payment: 145, note: 'Fixed payment, on track' },
];

// Past months are closed books: income and spending as recorded then.
const HISTORY = [
  { month: 'Jun', income: 5740, spent: 3420 },
  { month: 'Jul', income: 5890, spent: 3610 },
  { month: 'Aug', income: 5710, spent: 3380 },
  { month: 'Sep', income: 6020, spent: 3590 },
  { month: 'Oct', income: 5880, spent: 3470 },
  { month: 'Nov', income: null, spent: null }, // filled in live from TRANSACTIONS
];
