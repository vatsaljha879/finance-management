"use client";

import { updateBudget } from "@/actions/budget";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import UseFetch from "@/hooks/useFetch";
import { Check, Pencil, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

function BudgetProgress({ initialBudget, currentExpenses }) {
  const budgetAmount = typeof initialBudget === "number" ? initialBudget : initialBudget?.amount;
  const [isEditing, setIsEditing] = useState(false);
  const [newBudget, setNewBudget] = useState(budgetAmount?.toString() || "");
  const percentUsed = budgetAmount ? (currentExpenses / budgetAmount) * 100 : 0;

  const {
    loading: isLoading,
    fn: updateBudgetFn,
    data: updatedBudget,
    error,
  } = UseFetch(updateBudget);

  const handleUpdateBudget = async () => {
    const amount = parseFloat(newBudget);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    await updateBudgetFn(amount);
  };

  useEffect(() => {
    if (updatedBudget?.success) {
      setIsEditing(false);
      toast.success("Budget updated successfully");
    }
  }, [updatedBudget]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Failed to update budget");
    }
  }, [error]);

  const handleCancel = () => {
    setNewBudget(budgetAmount?.toString() || "");
    setIsEditing(false);
  };

  return (
    <Card className="border border-gray-200 bg-white shadow-sm">
      <CardHeader className="border-b border-gray-100 pb-4">
        <div className="mb-3">
          <CardTitle className="text-2xl font-bold text-gray-900">Budget Management</CardTitle>
          <CardDescription className="mt-1 text-sm text-gray-600">
            Track your monthly expenses and stay within budget
          </CardDescription>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="text-xl font-semibold text-gray-900">Monthly Budget</CardTitle>
            <CardDescription className="mt-1 text-sm text-gray-600">
              {budgetAmount
                ? `Rs. ${currentExpenses.toFixed(2)} of Rs. ${budgetAmount.toFixed(2)} spent`
                : "No budget set"}
            </CardDescription>
          </div>

          {isEditing ? (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                className="w-36"
                placeholder="Enter amount"
                autoFocus
                disabled={isLoading}
              />
              <Button variant="ghost" size="icon" disabled={isLoading} onClick={handleUpdateBudget}>
                <Check className="h-4 w-4 text-green-600" />
              </Button>
              <Button variant="ghost" size="icon" disabled={isLoading} onClick={handleCancel}>
                <X className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          ) : (
            <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)} className="text-gray-600 hover:bg-gray-100">
              <Pencil className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        {budgetAmount && (
          <div className="space-y-3">
            <Progress
              extraStyles={`${
                percentUsed >= 90 ? "bg-red-500" : percentUsed >= 75 ? "bg-yellow-500" : "bg-gray-900"
              }`}
              value={percentUsed <= 100 ? percentUsed : 100}
              className="h-3"
            />
            <div className="flex items-center justify-between text-sm">
              <p className="text-gray-600">Progress: {percentUsed.toFixed(1)}% used</p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  percentUsed >= 90
                    ? "bg-red-100 text-red-700"
                    : percentUsed >= 75
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {percentUsed >= 90 ? "Over budget" : percentUsed >= 75 ? "High usage" : "On track"}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default BudgetProgress;
