// HomeLedger — seed data for the Hartono household, November 2026.
// Every figure below is hand-checked so the site adds up: each category's
// spent total is exactly the sum of its transactions, total spent is the
// sum of all transactions, and income minus spent is the amount left.
// Income $4,850.00, spent $3,883.92, left $966.08. All amounts in USD.

export const HOUSEHOLD = {
  name: "The Hartono Household",
  members: "Maya & Daniel, with Sofia (9) and Ben (6)",
  month: "November 2026",
  monthShort: "Nov 2026",
  currency: "USD",
};

export const INCOME = [
  { source: "Maya — salary, Northside Clinic", amount: 2900.0, date: "2026-11-01" },
  { source: "Daniel — salary, Riverside Logistics", amount: 1750.0, date: "2026-11-01" },
  { source: "Daniel — weekend freelance deliveries", amount: 200.0, date: "2026-11-14" },
];

export const CATEGORIES = [
  { id: "housing", label: "Housing", budget: 1450.0, color: "#2f6f5e", note: "Rent, insurance and home repairs" },
  { id: "groceries", label: "Groceries", budget: 620.0, color: "#4a8c3f", note: "Weekly shops and the farmers market" },
  { id: "transport", label: "Transport", budget: 340.0, color: "#2b6cb0", note: "Petrol, bus passes and rideshares" },
  { id: "utilities", label: "Utilities", budget: 260.0, color: "#805ad5", note: "Electricity, water, internet and mobile" },
  { id: "dining", label: "Dining Out", budget: 220.0, color: "#c05621", note: "Takeaway, cafés and eating out" },
  { id: "entertainment", label: "Entertainment", budget: 150.0, color: "#d69e2e", note: "Streaming, cinema and days out" },
  { id: "health", label: "Health", budget: 180.0, color: "#319795", note: "Pharmacy, dentist and gym" },
  { id: "clothing", label: "Clothing", budget: 120.0, color: "#718096", note: "Clothes and shoes for the family" },
  { id: "savings", label: "Savings", budget: 650.0, color: "#276749", note: "Transfers to the savings goals" },
  { id: "household", label: "Household & Personal", budget: 160.0, color: "#9b2c2c", note: "Haircuts, gifts and household supplies" },
];

// id, date (Nov 2026), description, category, amount. Sorted by date below
// in the app; the order here is the order they happened.
export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", description: "Rent — Maple Court Apt 12B", category: "housing", amount: 1200.0 },
  { id: "t02", date: "2026-11-01", description: "Bus pass — Maya (monthly)", category: "transport", amount: 62.0 },
  { id: "t03", date: "2026-11-01", description: "Transfer to Emergency Fund", category: "savings", amount: 400.0 },
  { id: "t04", date: "2026-11-01", description: "Transfer to Family Holiday Fund", category: "savings", amount: 150.0 },
  { id: "t05", date: "2026-11-02", description: "GreenMart weekly shop", category: "groceries", amount: 142.18 },
  { id: "t06", date: "2026-11-02", description: "MovieStream subscription", category: "entertainment", amount: 14.99 },
  { id: "t07", date: "2026-11-03", description: "Home insurance — SafeHome", category: "housing", amount: 145.0 },
  { id: "t08", date: "2026-11-03", description: "Pharmacy — cold medicine", category: "health", amount: 28.4 },
  { id: "t09", date: "2026-11-04", description: "Petrol — Shell Riverside", category: "transport", amount: 48.25 },
  { id: "t10", date: "2026-11-05", description: "Electricity — City Power", category: "utilities", amount: 98.4 },
  { id: "t11", date: "2026-11-06", description: "Family pizza night", category: "dining", amount: 42.8 },
  { id: "t12", date: "2026-11-07", description: "GreenMart weekly shop", category: "groceries", amount: 96.4 },
  { id: "t13", date: "2026-11-07", description: "Haircut — Daniel", category: "household", amount: 32.0 },
  { id: "t14", date: "2026-11-08", description: "Water — City Water", category: "utilities", amount: 42.0 },
  { id: "t15", date: "2026-11-08", description: "Kids' winter jackets (x2)", category: "clothing", amount: 58.2 },
  { id: "t16", date: "2026-11-09", description: "Cinema tickets — family of four", category: "entertainment", amount: 38.0 },
  { id: "t17", date: "2026-11-10", description: "Petrol — Shell Riverside", category: "transport", amount: 52.5 },
  { id: "t18", date: "2026-11-10", description: "Dental check-up — Sofia", category: "health", amount: 85.0 },
  { id: "t19", date: "2026-11-11", description: "Farmers market — vegetables & eggs", category: "groceries", amount: 58.75 },
  { id: "t20", date: "2026-11-12", description: "Internet — NorthLink Fibre", category: "utilities", amount: 55.0 },
  { id: "t21", date: "2026-11-12", description: "Washing machine repair", category: "housing", amount: 105.0 },
  { id: "t22", date: "2026-11-13", description: "Lunch out — Maya with friends", category: "dining", amount: 28.5 },
  { id: "t23", date: "2026-11-14", description: "Parking — city centre", category: "transport", amount: 18.0 },
  { id: "t24", date: "2026-11-14", description: "Gift for Mrs. Alvarez", category: "household", amount: 24.3 },
  { id: "t25", date: "2026-11-15", description: "GreenMart weekly shop", category: "groceries", amount: 131.2 },
  { id: "t26", date: "2026-11-15", description: "Transfer to College Fund", category: "savings", amount: 100.0 },
  { id: "t27", date: "2026-11-15", description: "Kids' book set — Sofia & Ben", category: "entertainment", amount: 29.46 },
  { id: "t28", date: "2026-11-16", description: "Takeaway noodles", category: "dining", amount: 36.9 },
  { id: "t29", date: "2026-11-17", description: "Gym — Riverside Fitness", category: "health", amount: 32.0 },
  { id: "t30", date: "2026-11-18", description: "Petrol — Shell Riverside", category: "transport", amount: 46.0 },
  { id: "t31", date: "2026-11-18", description: "Socks & school basics", category: "clothing", amount: 28.0 },
  { id: "t32", date: "2026-11-19", description: "Mobile — NorthLink (2 lines)", category: "utilities", amount: 36.0 },
  { id: "t33", date: "2026-11-20", description: "GreenMart weekly shop", category: "groceries", amount: 88.64 },
  { id: "t34", date: "2026-11-20", description: "Household supplies — cleaning & laundry", category: "household", amount: 42.0 },
  { id: "t35", date: "2026-11-21", description: "Café breakfast — Saturday", category: "dining", amount: 24.75 },
  { id: "t36", date: "2026-11-22", description: "Rideshare — airport run", category: "transport", amount: 24.0 },
  { id: "t37", date: "2026-11-23", description: "Music streaming — TuneWave", category: "entertainment", amount: 10.99 },
  { id: "t38", date: "2026-11-24", description: "Sushi takeaway", category: "dining", amount: 54.65 },
  { id: "t39", date: "2026-11-24", description: "Vitamins — pharmacy", category: "health", amount: 19.5 },
  { id: "t40", date: "2026-11-25", description: "GreenMart weekly shop", category: "groceries", amount: 67.15 },
  { id: "t41", date: "2026-11-26", description: "Petrol — Shell Riverside", category: "transport", amount: 48.0 },
  { id: "t42", date: "2026-11-26", description: "Museum tickets — science museum", category: "entertainment", amount: 39.01 },
];

// Category spent totals, computed from TRANSACTIONS above (rounded to cents):
// housing 1450.00, groceries 584.32, transport 298.75, utilities 231.40,
// dining 187.60, entertainment 132.45, health 164.90, clothing 86.20,
// savings 650.00, household 98.30. Total spent 3883.92.

export const GOALS = [
  {
    id: "g1",
    name: "Emergency Fund",
    detail: "Three months of essential costs, kept in a separate savings account for job loss or a big repair.",
    target: 6000.0,
    saved: 4250.0,
    monthly: 400.0,
  },
  {
    id: "g2",
    name: "Family Holiday",
    detail: "A week by the coast next summer — train tickets, a small cottage and day trips for the four of us.",
    target: 1800.0,
    saved: 1125.0,
    monthly: 150.0,
  },
  {
    id: "g3",
    name: "College Fund",
    detail: "A slow, steady pot for Sofia and Ben, started when Sofia was born and topped up every month.",
    target: 10000.0,
    saved: 2340.0,
    monthly: 100.0,
  },
];

export const BILLS = [
  { id: "b1", name: "Rent — Maple Court Apt 12B", payee: "Maple Court Lettings", amount: 1200.0, due: "2026-12-01", repeat: "Monthly", category: "housing" },
  { id: "b2", name: "MovieStream subscription", payee: "MovieStream", amount: 14.99, due: "2026-12-02", repeat: "Monthly", category: "entertainment" },
  { id: "b3", name: "Electricity — City Power", payee: "City Power", amount: 95.0, due: "2026-12-05", repeat: "Monthly (estimated)", category: "utilities" },
  { id: "b4", name: "Internet — NorthLink Fibre", payee: "NorthLink", amount: 55.0, due: "2026-12-12", repeat: "Monthly", category: "utilities" },
  { id: "b5", name: "Mobile — NorthLink (2 lines)", payee: "NorthLink", amount: 36.0, due: "2026-12-15", repeat: "Monthly", category: "utilities" },
  { id: "b6", name: "Gym — Riverside Fitness", payee: "Riverside Fitness", amount: 32.0, due: "2026-12-17", repeat: "Monthly", category: "health" },
  { id: "b7", name: "Home insurance — SafeHome", payee: "SafeHome Insurance", amount: 145.0, due: "2026-12-20", repeat: "Every 3 months", category: "housing" },
];

// Past months, for the Reports view. Income was $4,850 in each month.
export const MONTHLY_HISTORY = [
  { month: "Sep 2026", income: 4850.0, spent: 3642.1 },
  { month: "Oct 2026", income: 4850.0, spent: 3715.55 },
  { month: "Nov 2026", income: 4850.0, spent: 3883.92 },
];

export const TIPS = [
  {
    title: "Groceries are $35.68 under budget",
    body: "Five weekly shops and one market trip came to $584.32 of a $620 budget. The farmers market on the 11th was the cheapest basket of the month at $58.75.",
  },
  {
    title: "Housing used its whole budget",
    body: "Rent ($1,200), insurance ($145) and the washing machine repair ($105) add up to exactly the $1,450 budget. No room left here — repairs are the risk to watch.",
  },
  {
    title: "Savings rate is 13.4%",
    body: "$650 of the $4,850 income went to the three savings goals in November. The Emergency Fund is 70.8% full; at $400 a month it reaches $6,000 in about 4½ months.",
  },
];
