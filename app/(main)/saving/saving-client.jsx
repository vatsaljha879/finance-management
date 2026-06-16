"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, AlertCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const DEMO_TRANSACTIONS_STORAGE_KEY = "welth-demo-transactions";
const HIDE_SEED_DEMO_TRANSACTIONS_KEY = "welth-hide-seed-demo-transactions";

function SavingClient({ initialTransactions, hasRealDatabase }) {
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

  const { totalIncome, totalExpenses } = useMemo(() => {
    const currentDate = new Date();
    const currentMonthTransactions = transactions.filter((transaction) => {
      const transactionDate = new Date(transaction.date);
      return (
        transactionDate.getMonth() === currentDate.getMonth() &&
        transactionDate.getFullYear() === currentDate.getFullYear()
      );
    });

    const totalIncome = currentMonthTransactions
      .filter((transaction) => transaction.type === "INCOME")
      .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

    const totalExpenses = currentMonthTransactions
      .filter((transaction) => transaction.type === "EXPENSE")
      .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

    return { totalIncome, totalExpenses };
  }, [transactions]);

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
          Savings Overview
        </h1>
        <p className="text-gray-600 mt-2">Track your savings progress and financial goals</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-2 border-green-100 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Monthly Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              Rs. {totalIncome.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-red-100 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Monthly Expenses</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              Rs. {totalExpenses.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export default SavingClient;
