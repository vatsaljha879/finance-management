import { getCurrentBudget } from "@/actions/budget";
import { getUserAccounts } from "@/actions/dashboard";
import { getCategoryBudgetInsights } from "@/actions/planning";
import CategoryBudgetManager from "@/components/category-budget-manager";
import BudgetProgress from "../dashboard/_component/budget-progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, TrendingDown, Calendar } from "lucide-react";
import React, { Suspense } from "react";
import { BudgetSkeleton } from "@/components/loading";
import { hasDatabaseConfig } from "@/lib/env";

// Mark this page as dynamic
export const dynamic = 'force-dynamic';

async function BudgetPage() {
  const accounts = await getUserAccounts();
  const categoryInsights = await getCategoryBudgetInsights();
  const defaultAccount = accounts?.find((account) => account.isDefault);

  if (!hasDatabaseConfig) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
            Budget Management
          </h1>
          <p className="text-gray-600 mt-2">Track your monthly expenses and stay within budget</p>
        </div>
        <Suspense fallback={<BudgetSkeleton />}>
          <BudgetProgress initialBudget={12000} currentExpenses={2000} />
        </Suspense>
      </div>
    );
  }

  if (!defaultAccount) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">No Default Account Found</h1>
        <p className="text-gray-600">Please create a default account to manage your budget.</p>
      </div>
    );
  }

  const budgetData = await getCurrentBudget(defaultAccount.id);

  if (!budgetData || !budgetData.budget) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">No Budget Set</h1>
        <p className="text-gray-600">Set up your monthly budget to track expenses.</p>
      </div>
    );
  }

  const budgetLimit = budgetData.budget.amount;
  const remaining = budgetLimit - (budgetData.currentExpenses || 0);
  const percentage = Math.min((budgetData.currentExpenses / budgetLimit) * 100, 100);

  return (
    <section className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
          Budget Management
        </h1>
        <p className="text-gray-600 mt-2">Track your monthly expenses and stay within budget</p>
      </div>

      {/* Budget Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-2 border-purple-100 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Monthly Budget</CardTitle>
            <Target className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              Rs. {budgetLimit.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-red-100 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Current Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              Rs. {(budgetData.currentExpenses || 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card className={`border-2 shadow-lg ${remaining >= 0 ? 'border-green-100' : 'border-red-100'}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Remaining</CardTitle>
            <Calendar className={`h-4 w-4 ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              Rs. {remaining.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress */}
      <div className="space-y-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Budget Management</h2>
          <p className="text-sm text-gray-600">
            Track your monthly expenses and stay within budget
          </p>
        </div>
        <Suspense fallback={<BudgetSkeleton />}>
          <BudgetProgress
            initialBudget={budgetLimit}
            currentExpenses={budgetData.currentExpenses || 0}
          />
        </Suspense>
      </div>

      <Card className="border-2 border-purple-100 shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-gray-900">
            Category-wise Budgets
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryBudgetManager insights={categoryInsights} />
        </CardContent>
      </Card>
    </section>
  );
}

export default BudgetPage;
