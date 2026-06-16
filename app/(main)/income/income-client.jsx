"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";

const DEMO_TRANSACTIONS_STORAGE_KEY = "welth-demo-transactions";
const HIDE_SEED_DEMO_TRANSACTIONS_KEY = "welth-hide-seed-demo-transactions";

function IncomeClient({ initialTransactions, hasRealDatabase }) {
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

  const {
    incomeTransactions,
    currentMonthIncome,
    currentYearIncome,
    totalCurrentMonthIncome,
    totalCurrentYearIncome,
    incomeByCategory,
  } = useMemo(() => {
    const incomeTransactions = transactions.filter((t) => t.type === "INCOME");

    const currentDate = new Date();
    const currentMonthIncome = incomeTransactions.filter((t) => {
      const transactionDate = new Date(t.date);
      return (
        transactionDate.getMonth() === currentDate.getMonth() &&
        transactionDate.getFullYear() === currentDate.getFullYear()
      );
    });

    const totalCurrentMonthIncome = currentMonthIncome.reduce(
      (sum, t) => sum + Number(t.amount || 0),
      0
    );

    const currentYearIncome = incomeTransactions.filter((t) => {
      const transactionDate = new Date(t.date);
      return transactionDate.getFullYear() === currentDate.getFullYear();
    });

    const totalCurrentYearIncome = currentYearIncome.reduce(
      (sum, t) => sum + Number(t.amount || 0),
      0
    );

    const incomeByCategory = currentMonthIncome.reduce((acc, transaction) => {
      const category = transaction.category;
      if (!acc[category]) {
        acc[category] = 0;
      }
      acc[category] += Number(transaction.amount || 0);
      return acc;
    }, {});

    return {
      incomeTransactions,
      currentMonthIncome,
      currentYearIncome,
      totalCurrentMonthIncome,
      totalCurrentYearIncome,
      incomeByCategory,
    };
  }, [transactions]);

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
          Income Tracking
        </h1>
        <p className="text-gray-600 mt-2">Monitor your income sources and earnings</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-2 border-green-100 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              Rs. {totalCurrentMonthIncome.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {currentMonthIncome.length} transactions
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-blue-100 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">This Year</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              Rs. {totalCurrentYearIncome.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {currentYearIncome.length} transactions
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-2 border-purple-100 shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-purple-600" />
            Income by Category (This Month)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(incomeByCategory).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(incomeByCategory).map(([category, amount]) => (
                <div key={category} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-medium text-gray-900">{category}</span>
                  </div>
                  <span className="font-bold text-green-600">Rs. {amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No income transactions this month</p>
          )}
        </CardContent>
      </Card>

      <Card className="border-2 border-purple-100 shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-gray-900">Recent Income</CardTitle>
        </CardHeader>
        <CardContent>
          {incomeTransactions.slice(0, 10).length > 0 ? (
            <div className="space-y-3">
              {incomeTransactions.slice(0, 10).map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{transaction.description}</p>
                    <p className="text-sm text-gray-500">
                      {transaction.category} • {format(new Date(transaction.date), "MMM dd, yyyy")}
                    </p>
                  </div>
                  <span className="font-bold text-green-600">
                    +Rs. {Number(transaction.amount || 0).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No income transactions found</p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

export default IncomeClient;
