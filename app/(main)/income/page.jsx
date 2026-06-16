import { getDashboardData } from "@/actions/dashboard";
import { hasDatabaseConfig } from "@/lib/env";
import IncomeClient from "./income-client";

export const dynamic = "force-dynamic";

const demoTransactions = [
  {
    id: "demo-txn-1",
    type: "EXPENSE",
    amount: 800,
    description: "Coffee with snacks",
    date: new Date("2026-04-02T09:00:00.000Z"),
    category: "food",
  },
  {
    id: "demo-txn-2",
    type: "INCOME",
    amount: 45000,
    description: "Monthly Salary",
    date: new Date("2026-04-01T05:00:00.000Z"),
    category: "salary",
  },
  {
    id: "demo-txn-3",
    type: "EXPENSE",
    amount: 2200,
    description: "Grocery shopping",
    date: new Date("2026-03-28T13:00:00.000Z"),
    category: "groceries",
  },
  {
    id: "demo-txn-4",
    type: "EXPENSE",
    amount: 1200,
    description: "Movie and dinner",
    date: new Date("2026-03-24T18:30:00.000Z"),
    category: "entertainment",
  },
  {
    id: "demo-txn-5",
    type: "EXPENSE",
    amount: 650,
    description: "Cab ride",
    date: new Date("2026-03-21T08:30:00.000Z"),
    category: "transportation",
  },
];

async function IncomePage() {
  const transactions = hasDatabaseConfig ? await getDashboardData() : demoTransactions;

  return (
    <IncomeClient
      initialTransactions={transactions}
      hasRealDatabase={hasDatabaseConfig}
    />
  );
}

export default IncomePage;
