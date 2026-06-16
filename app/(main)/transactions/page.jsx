import { getTransactionHistory } from "@/actions/planning";
import DemoTransactionActions from "@/components/demo-transaction-actions";
import TransactionHistoryTable from "@/components/transaction-history-table";
import { hasDatabaseConfig } from "@/lib/env";

export const dynamic = "force-dynamic";

async function TransactionsPage() {
  const transactions = await getTransactionHistory();

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
          Transaction History
        </h1>
        <p className="mt-2 text-gray-600">
          Search and filter all your entries by category, type, account, and month.
        </p>
      </div>

      {!hasDatabaseConfig && <DemoTransactionActions />}

      <TransactionHistoryTable transactions={transactions} />
    </section>
  );
}

export default TransactionsPage;
