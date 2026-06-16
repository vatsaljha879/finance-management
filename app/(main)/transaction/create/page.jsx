export const dynamic = "force-dynamic";
import { getUserAccounts } from '@/actions/dashboard';
import { defaultCategories } from '@/data/categories';
import { hasDatabaseConfig } from '@/lib/env';
import React from 'react';
import AddTransactionForm from '../_components/transaction-form';
import { getTransaction } from '@/actions/transaction';
import CreateAccountDrawer from "@/components/create-account-drawer";
import { Button } from "@/components/ui/button";
import ProgressLink from "@/components/progress-link";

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

async function AddTransactionPage({ searchParams }) {
  const userAccounts = await getUserAccounts();
  
  // If DB is configured but user has no accounts, prompt them to create one
  if (hasDatabaseConfig && userAccounts.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-5 py-16 text-center space-y-6 bg-white border-2 border-purple-100 rounded-2xl shadow-xl mt-12">
        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
          <span className="text-3xl">🏦</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900">Create an Account First</h1>
        <p className="text-gray-600 text-lg">
          You need at least one bank account in the database to record transactions.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <CreateAccountDrawer>
            <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold px-6 py-5 shadow-lg">
              Create Account
            </Button>
          </CreateAccountDrawer>
          <ProgressLink href="/dashboard">
            <Button variant="outline" className="border-2 border-purple-300 text-purple-600 hover:bg-purple-50 px-6 py-5">
              Back to Dashboard
            </Button>
          </ProgressLink>
        </div>
      </div>
    );
  }

  const accounts = !hasDatabaseConfig ? demoAccounts : userAccounts;
  const params = await searchParams;
  const editId = params.edit;

  let initialData = null;
  if (editId) {
    const transaction = await getTransaction(editId);
    initialData = transaction;
  }
  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <div className="mb-8">
        <h1 className="text-5xl font-black mb-3">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
            {editId ? "Edit" : "Add New"}
          </span>{" "}
          Transaction
        </h1>
        <p className="text-gray-600 text-lg">
          {editId ? "Update your transaction details" : "Record your income or expense transaction"}
        </p>
      </div>
      <AddTransactionForm accounts={accounts} categories={defaultCategories} editMode={!!editId} initialData={initialData} />
    </div>
  );
}

export default AddTransactionPage;
