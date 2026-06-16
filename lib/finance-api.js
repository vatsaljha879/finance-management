import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { hasDatabaseConfig } from "@/lib/env";

const demoAccounts = [
  { id: "demo-account-1", name: "Demo Wallet", type: "CURRENT", balance: 12500 },
  { id: "demo-account-2", name: "Savings Account", type: "SAVINGS", balance: 50000 },
];

const demoTransactions = [
  {
    id: "demo-txn-1",
    type: "EXPENSE",
    amount: 800,
    description: "Coffee with snacks",
    date: new Date("2026-04-02T09:00:00.000Z"),
    category: "food",
    account: { name: "Demo Wallet" },
  },
  {
    id: "demo-txn-2",
    type: "INCOME",
    amount: 45000,
    description: "Monthly Salary",
    date: new Date("2026-04-01T05:00:00.000Z"),
    category: "salary",
    account: { name: "Main Salary Account" },
  },
  {
    id: "demo-txn-3",
    type: "EXPENSE",
    amount: 2200,
    description: "Grocery shopping",
    date: new Date("2026-03-28T13:00:00.000Z"),
    category: "groceries",
    account: { name: "Main Salary Account" },
  },
  {
    id: "demo-txn-4",
    type: "EXPENSE",
    amount: 1200,
    description: "Movie and dinner",
    date: new Date("2026-03-24T18:30:00.000Z"),
    category: "entertainment",
    account: { name: "Demo Wallet" },
  },
  {
    id: "demo-txn-5",
    type: "EXPENSE",
    amount: 650,
    description: "Cab ride",
    date: new Date("2026-03-21T08:30:00.000Z"),
    category: "transportation",
    account: { name: "Demo Wallet" },
  },
];

function serializeTransaction(transaction) {
  const serialized = { ...transaction };

  if (transaction.amount !== undefined && transaction.amount !== null) {
    serialized.amount = typeof transaction.amount === "number" ? transaction.amount : transaction.amount.toNumber?.();
  }

  if (transaction.balance !== undefined && transaction.balance !== null) {
    serialized.balance = typeof transaction.balance === "number" ? transaction.balance : transaction.balance.toNumber?.();
  }

  if (transaction.date instanceof Date) {
    serialized.date = transaction.date.toISOString();
  }

  return serialized;
}

async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");
  return user;
}

export async function getUserTransactions() {
  if (!hasDatabaseConfig) {
    return demoTransactions.map(serializeTransaction);
  }

  const user = await getCurrentUser();
  const transactions = await db.transaction.findMany({
    where: { userId: user.id },
    include: { account: true },
    orderBy: { date: "desc" },
  });

  return transactions.map((transaction) => ({
    ...serializeTransaction(transaction),
    account: transaction.account ? serializeTransaction(transaction.account) : null,
  }));
}

export async function getUserAccounts() {
  if (!hasDatabaseConfig) {
    return demoAccounts;
  }

  const user = await getCurrentUser();
  const accounts = await db.account.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return accounts.map(serializeTransaction);
}
