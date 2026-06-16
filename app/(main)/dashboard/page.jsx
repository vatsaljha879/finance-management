import { getCurrentBudget } from "@/actions/budget";
import { getDashboardData, getUserAccounts } from "@/actions/dashboard";
import { hasDatabaseConfig } from "@/lib/env";
import DashboardClient from "./dashboard-client";

export const dynamic = "force-dynamic";

const demoAccounts = [
  {
    id: "demo-wallet",
    name: "Demo Wallet",
    type: "CURRENT",
    balance: 12500,
    isDefault: true,
  },
  {
    id: "demo-savings",
    name: "Savings Account",
    type: "SAVINGS",
    balance: 50000,
    isDefault: false,
  },
];

const demoTransactions = [
  {
    id: "demo-txn-1",
    type: "EXPENSE",
    amount: 800,
    description: "Coffee with snacks",
    date: new Date("2026-04-02T09:00:00.000Z"),
    category: "food",
    accountId: "demo-wallet",
    account: { name: "Demo Wallet" },
  },
  {
    id: "demo-txn-2",
    type: "INCOME",
    amount: 45000,
    description: "Monthly Salary",
    date: new Date("2026-04-01T05:00:00.000Z"),
    category: "salary",
    accountId: "demo-wallet",
    account: { name: "Demo Wallet" },
  },
  {
    id: "demo-txn-3",
    type: "EXPENSE",
    amount: 2200,
    description: "Grocery shopping",
    date: new Date("2026-03-28T13:00:00.000Z"),
    category: "groceries",
    accountId: "demo-savings",
    account: { name: "Savings Account" },
  },
  {
    id: "demo-txn-4",
    type: "EXPENSE",
    amount: 1200,
    description: "Movie and dinner",
    date: new Date("2026-03-24T18:30:00.000Z"),
    category: "entertainment",
    accountId: "demo-wallet",
    account: { name: "Demo Wallet" },
  },
  {
    id: "demo-txn-5",
    type: "EXPENSE",
    amount: 650,
    description: "Cab ride",
    date: new Date("2026-03-21T08:30:00.000Z"),
    category: "transportation",
    accountId: "demo-wallet",
    account: { name: "Demo Wallet" },
  },
];

async function Dashboard() {
  const accounts = hasDatabaseConfig ? await getUserAccounts() : demoAccounts;
  const transactions = hasDatabaseConfig ? await getDashboardData() : demoTransactions;
  const defaultAccount = accounts.find((account) => account.isDefault) || accounts[0];

  let budgetAmount = 12000;
  let currentExpenses = 0;

  if (hasDatabaseConfig && defaultAccount) {
    const budgetData = await getCurrentBudget(defaultAccount.id);
    budgetAmount = budgetData?.budget || null;
    currentExpenses = budgetData?.currentExpenses || 0;
  }

  return (
    <DashboardClient
      initialAccounts={accounts}
      initialTransactions={transactions}
      initialBudgetAmount={budgetAmount}
      initialCurrentExpenses={currentExpenses}
      hasRealDatabase={hasDatabaseConfig}
    />
  );
}

export default Dashboard;
