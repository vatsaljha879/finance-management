"use client";

import { Button } from "@/components/ui/button";

const DEMO_TRANSACTIONS_STORAGE_KEY = "welth-demo-transactions";
const HIDE_SEED_DEMO_TRANSACTIONS_KEY = "welth-hide-seed-demo-transactions";

function DemoTransactionActions() {
  const handleDeleteAllDemoTransactions = () => {
    window.localStorage.removeItem(DEMO_TRANSACTIONS_STORAGE_KEY);
    window.localStorage.setItem(HIDE_SEED_DEMO_TRANSACTIONS_KEY, "true");
    window.location.href = "/transactions";
  };

  const handleDeleteSavingsAccountTransactions = () => {
    const savedTransactions = JSON.parse(
      window.localStorage.getItem(DEMO_TRANSACTIONS_STORAGE_KEY) || "[]"
    );

    const filteredTransactions = savedTransactions.filter((transaction) => {
      const accountName = transaction.account?.name || "";
      return (
        transaction.accountId !== "demo-savings" &&
        accountName !== "Savings Account"
      );
    });

    window.localStorage.setItem(
      DEMO_TRANSACTIONS_STORAGE_KEY,
      JSON.stringify(filteredTransactions)
    );
    window.location.href = "/transactions";
  };

  return (
    <div className="mt-4 flex flex-wrap gap-3">
      <Button
        type="button"
        variant="outline"
        className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
        onClick={handleDeleteAllDemoTransactions}
      >
        Delete All Demo Transactions
      </Button>
      <Button
        type="button"
        variant="outline"
        className="border-orange-300 text-orange-600 hover:bg-orange-50 hover:text-orange-700"
        onClick={handleDeleteSavingsAccountTransactions}
      >
        Delete Savings Account Transactions
      </Button>
    </div>
  );
}

export default DemoTransactionActions;
