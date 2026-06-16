"use client";

import BudgetProgress from "./_component/budget-progress";
import AccountCard from "./_component/account-card";
import CreateAccountDrawer from "@/components/create-account-drawer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { categoryColors } from "@/data/categories";
import { format } from "date-fns";
import { ArrowDownCircle, ArrowUpCircle, PiggyBank } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const DEMO_TRANSACTIONS_STORAGE_KEY = "welth-demo-transactions";
const HIDE_SEED_DEMO_TRANSACTIONS_KEY = "welth-hide-seed-demo-transactions";

function formatMoney(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString()}`;
}

function getCurrentMonthTransactions(transactions) {
  const now = new Date();

  return transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date);
    return (
      transactionDate.getMonth() === now.getMonth() &&
      transactionDate.getFullYear() === now.getFullYear()
    );
  });
}

function getDashboardMetrics(accounts, transactions) {
  const currentMonthTransactions = getCurrentMonthTransactions(transactions);

  const income = currentMonthTransactions
    .filter((transaction) => transaction.type === "INCOME")
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

  const expense = currentMonthTransactions
    .filter((transaction) => transaction.type === "EXPENSE")
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

  const savings = income - expense;

  const expenseByCategory = currentMonthTransactions
    .filter((transaction) => transaction.type === "EXPENSE")
    .reduce((acc, transaction) => {
      const category = transaction.category || "other-expense";
      acc[category] = (acc[category] || 0) + Number(transaction.amount || 0);
      return acc;
    }, {});

  const topSpendingCategoryEntry = Object.entries(expenseByCategory).sort(
    (a, b) => b[1] - a[1]
  )[0];

  return {
    income,
    expense,
    savings,
    recentTransactions: [...transactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5),
    expenseByCategory,
    topSpendingCategory: topSpendingCategoryEntry
      ? { name: topSpendingCategoryEntry[0], amount: topSpendingCategoryEntry[1] }
      : null,
  };
}

function StatsCard({ title, value, icon: Icon, valueClassName = "text-gray-900" }) {
  return (
    <Card className="border border-gray-200 bg-white shadow-sm">
      <CardContent className="flex items-start justify-between p-6">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className={`mt-2 text-3xl font-bold ${valueClassName}`}>{value}</p>
        </div>
        <div className="rounded-full bg-gray-100 p-3 text-gray-700">
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

function RecentTransactionsCard({ transactions, accounts }) {
  const accountMap = new Map(accounts.map((account) => [account.id, account.name]));

  return (
    <Card className="border border-gray-200 bg-white shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-semibold text-gray-900">Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {transactions.length === 0 ? (
          <p className="text-sm text-gray-500">No recent transactions found.</p>
        ) : (
          transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3"
            >
              <div>
                <p className="font-medium text-gray-900">
                  {transaction.description || "Untitled transaction"}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {transaction.account?.name ||
                    accountMap.get(transaction.accountId) ||
                    "Unknown account"}{" "}
                  • {format(new Date(transaction.date), "dd MMM yyyy")}
                </p>
              </div>
              <div className="text-right">
                <Badge
                  className="border border-gray-200 text-black"
                  style={{ backgroundColor: categoryColors[transaction.category] || "#ffffff" }}
                >
                  {transaction.category}
                </Badge>
                <p
                  className={`mt-2 font-semibold ${
                    transaction.type === "INCOME" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {transaction.type === "INCOME" ? "+" : "-"}
                  {formatMoney(transaction.amount)}
                </p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function ExpenseBreakdownCard({ expenseByCategory }) {
  const entries = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]);
  const totalExpenses = entries.reduce((sum, [, amount]) => sum + amount, 0);

  return (
    <Card className="border border-gray-200 bg-white shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-semibold text-gray-900">Expense Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {entries.length === 0 ? (
          <p className="text-sm text-gray-500">No expenses recorded for this month.</p>
        ) : (
          entries.map(([category, amount]) => {
            const percent = totalExpenses ? (amount / totalExpenses) * 100 : 0;

            return (
              <div key={category} className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <Badge
                    className="border border-gray-200 text-black"
                    style={{ backgroundColor: categoryColors[category] || "#ffffff" }}
                  >
                    {category}
                  </Badge>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{formatMoney(amount)}</p>
                    <p className="text-xs text-gray-500">{percent.toFixed(1)}%</p>
                  </div>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-gray-900"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

function TopSpendingCategoryCard({ topSpendingCategory }) {
  return (
    <Card className="border border-gray-200 bg-white shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-semibold text-gray-900">Top Spending Category</CardTitle>
      </CardHeader>
      <CardContent>
        {topSpendingCategory ? (
          <div className="space-y-3">
            <Badge
              className="border border-gray-200 text-black"
              style={{
                backgroundColor:
                  categoryColors[topSpendingCategory.name] || "#ffffff",
              }}
            >
              {topSpendingCategory.name}
            </Badge>
            <p className="text-3xl font-bold text-gray-900">
              {formatMoney(topSpendingCategory.amount)}
            </p>
            <p className="text-sm text-gray-500">
              This category has the highest spending in the current month.
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-500">No spending data available for this month.</p>
        )}
      </CardContent>
    </Card>
  );
}

function DashboardClient({
  initialAccounts,
  initialTransactions,
  initialBudgetAmount,
  initialCurrentExpenses,
  hasRealDatabase,
}) {
  const [transactions, setTransactions] = useState(initialTransactions);

  useEffect(() => {
    if (hasRealDatabase) return;

    const savedDemoTransactions = JSON.parse(
      window.localStorage.getItem(DEMO_TRANSACTIONS_STORAGE_KEY) || "[]"
    );
    const hideSeedDemoTransactions =
      window.localStorage.getItem(HIDE_SEED_DEMO_TRANSACTIONS_KEY) === "true";

    const visibleTransactions = hideSeedDemoTransactions
      ? initialTransactions.filter((transaction) => !transaction.id?.startsWith("demo"))
      : initialTransactions;

    const mergedTransactions = [...savedDemoTransactions, ...visibleTransactions].filter(
      (transaction, index, list) =>
        index === list.findIndex((item) => item.id === transaction.id)
    );

    setTransactions(mergedTransactions);
  }, [hasRealDatabase, initialTransactions]);

  const metrics = useMemo(
    () => getDashboardMetrics(initialAccounts, transactions),
    [initialAccounts, transactions]
  );

  const budgetAmount = hasRealDatabase ? initialBudgetAmount : 12000;
  const currentExpenses = hasRealDatabase ? initialCurrentExpenses : metrics.expense;

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-5 py-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-600">A simple overview of your finances.</p>
      </div>

      {/* Accounts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Bank Accounts</h2>
          <CreateAccountDrawer>
            <Button size="sm" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold shadow-md">
              + Add Account
            </Button>
          </CreateAccountDrawer>
        </div>

        {initialAccounts.length === 0 ? (
          <div className="p-8 text-center border-2 border-dashed border-purple-200 bg-purple-50/20 rounded-xl space-y-4">
            <div>
              <p className="text-gray-600 font-medium">No active accounts in the database.</p>
              <p className="text-sm text-gray-500">Create your first account to start tracking transactions.</p>
            </div>
            <CreateAccountDrawer>
              <Button size="sm" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold">
                Create First Account
              </Button>
            </CreateAccountDrawer>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {initialAccounts.map((account) => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="This Month Income"
          value={formatMoney(metrics.income)}
          icon={ArrowUpCircle}
          valueClassName="text-green-600"
        />
        <StatsCard
          title="This Month Expense"
          value={formatMoney(metrics.expense)}
          icon={ArrowDownCircle}
          valueClassName="text-red-600"
        />
        <StatsCard
          title="Savings"
          value={formatMoney(metrics.savings)}
          icon={PiggyBank}
          valueClassName={metrics.savings >= 0 ? "text-green-600" : "text-red-600"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentTransactionsCard transactions={metrics.recentTransactions} accounts={initialAccounts} />
        <div className="space-y-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Budget Management</h2>
            <p className="text-sm text-gray-600">
              Track your monthly expenses and stay within budget
            </p>
          </div>
          <BudgetProgress initialBudget={budgetAmount} currentExpenses={currentExpenses} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ExpenseBreakdownCard expenseByCategory={metrics.expenseByCategory} />
        <TopSpendingCategoryCard topSpendingCategory={metrics.topSpendingCategory} />
      </div>
    </section>
  );
}

export default DashboardClient;
