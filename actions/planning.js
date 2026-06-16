"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { hasDatabaseConfig } from "@/lib/env";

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
  {
    id: "demo-txn-6",
    type: "EXPENSE",
    amount: 3400,
    description: "Online shopping",
    date: new Date("2026-02-19T16:00:00.000Z"),
    category: "shopping",
    account: { name: "Main Salary Account" },
  },
];

const serializeRecord = (obj) => {
  const serialized = { ...obj };

  if (obj.amount) serialized.amount = obj.amount.toNumber();
  if (obj.balance) serialized.balance = obj.balance.toNumber();
  if (obj.targetAmount) serialized.targetAmount = obj.targetAmount.toNumber();
  if (obj.currentAmount) serialized.currentAmount = obj.currentAmount.toNumber();
  if (obj.monthlyLimit) serialized.monthlyLimit = obj.monthlyLimit.toNumber();
  if (obj.suggestedSaving) serialized.suggestedSaving = obj.suggestedSaving.toNumber();

  return serialized;
};

async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return user;
}

export async function getTransactionHistory() {
  if (!hasDatabaseConfig) {
    return demoTransactions;
  }

  const user = await getCurrentUser();
  const transactions = await db.transaction.findMany({
    where: { userId: user.id },
    include: { account: true },
    orderBy: { date: "desc" },
  });

  return transactions.map((transaction) => ({
    ...serializeRecord(transaction),
    account: serializeRecord(transaction.account),
  }));
}

export async function getSavingsGoals() {
  if (!hasDatabaseConfig) return [];

  const user = await getCurrentUser();
  const goals = await db.savingsGoal.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return goals.map((goal) => {
    const serialized = serializeRecord(goal);
    return {
      ...serialized,
      progress:
        serialized.targetAmount > 0
          ? Math.min((serialized.currentAmount / serialized.targetAmount) * 100, 100)
          : 0,
    };
  });
}

export async function createSavingsGoal(data) {
  try {
    if (!hasDatabaseConfig) {
      throw new Error("Database is not configured. Add DATABASE_URL to .env.local to save goals.");
    }

    const user = await getCurrentUser();
    const targetAmount = parseFloat(data.targetAmount);
    const currentAmount = parseFloat(data.currentAmount);

    if (Number.isNaN(targetAmount) || Number.isNaN(currentAmount)) {
      throw new Error("Invalid goal amount");
    }

    const goal = await db.savingsGoal.create({
      data: {
        name: data.name,
        targetAmount,
        currentAmount,
        targetDate: data.targetDate ? new Date(data.targetDate) : null,
        color: data.color || "#8b5cf6",
        userId: user.id,
      },
    });

    revalidatePath("/saving");
    return { success: true, data: serializeRecord(goal) };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function updateSavingsGoalProgress(goalId, currentAmount) {
  try {
    if (!hasDatabaseConfig) {
      throw new Error("Database is not configured. Add DATABASE_URL to .env.local to update goals.");
    }

    const user = await getCurrentUser();
    const amount = parseFloat(currentAmount);

    if (Number.isNaN(amount)) throw new Error("Invalid saved amount");

    const existingGoal = await db.savingsGoal.findFirst({
      where: {
        id: goalId,
        userId: user.id,
      },
    });

    if (!existingGoal) throw new Error("Savings goal not found");

    const goal = await db.savingsGoal.update({
      where: { id: goalId },
      data: { currentAmount: amount },
    });

    revalidatePath("/saving");
    return { success: true, data: serializeRecord(goal) };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function getCategoryBudgetInsights() {
  if (!hasDatabaseConfig) return [];

  const user = await getCurrentUser();
  const budgets = await db.categoryBudget.findMany({
    where: { userId: user.id },
    orderBy: { category: "asc" },
  });

  const currentDate = new Date();
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const expenses = await db.transaction.groupBy({
    by: ["category"],
    where: {
      userId: user.id,
      type: "EXPENSE",
      date: { gte: startOfMonth, lte: endOfMonth },
    },
    _sum: { amount: true },
  });

  const expenseMap = new Map(
    expenses.map((entry) => [entry.category, entry._sum.amount?.toNumber() || 0])
  );

  return budgets.map((budget) => {
    const serialized = serializeRecord(budget);
    const spent = expenseMap.get(serialized.category) || 0;
    const remaining = serialized.monthlyLimit - spent;
    const percentage =
      serialized.monthlyLimit > 0
        ? Math.min((spent / serialized.monthlyLimit) * 100, 999)
        : 0;

    return {
      ...serialized,
      spent,
      remaining,
      percentage,
      status:
        spent > serialized.monthlyLimit
          ? "over"
          : spent >= serialized.monthlyLimit * 0.8
          ? "warning"
          : "healthy",
    };
  });
}

export async function upsertCategoryBudget(data) {
  try {
    if (!hasDatabaseConfig) {
      throw new Error("Database is not configured. Add DATABASE_URL to .env.local to save category budgets.");
    }

    const user = await getCurrentUser();
    const monthlyLimit = parseFloat(data.monthlyLimit);

    if (Number.isNaN(monthlyLimit)) throw new Error("Invalid monthly limit");

    const budget = await db.categoryBudget.upsert({
      where: {
        userId_category: {
          userId: user.id,
          category: data.category,
        },
      },
      update: { monthlyLimit },
      create: {
        category: data.category,
        monthlyLimit,
        userId: user.id,
      },
    });

    revalidatePath("/budget");
    return { success: true, data: serializeRecord(budget) };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
