"use client";

import { updateSavingsGoalProgress } from "@/actions/planning";
import UseFetch from "@/hooks/useFetch";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Progress } from "./ui/progress";

function GoalCard({ goal }) {
  const [amount, setAmount] = useState(goal.currentAmount.toString());
  const { data, loading, error, fn } = UseFetch(updateSavingsGoalProgress);

  useEffect(() => {
    if (data?.success && !loading) {
      toast.success("Goal progress updated");
    }
  }, [data, loading]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Failed to update goal");
    }
  }, [error]);

  return (
    <Card className="border-2 border-purple-100 shadow-lg">
      <CardContent className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-4 w-4 rounded-full" style={{ backgroundColor: goal.color || "#8b5cf6" }}></div>
              <h3 className="text-xl font-bold text-gray-900">{goal.name}</h3>
            </div>
            <p className="mt-2 text-sm text-gray-600">
              Saved Rs. {goal.currentAmount.toLocaleString()} of Rs. {goal.targetAmount.toLocaleString()}
            </p>
            {goal.targetDate && (
              <p className="mt-1 text-xs text-gray-500">Target date: {new Date(goal.targetDate).toLocaleDateString()}</p>
            )}
          </div>
          <div className="rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-700">
            {goal.progress.toFixed(0)}%
          </div>
        </div>

        <Progress value={goal.progress} className="h-3" />

        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <Input
            type="number"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Update saved amount"
          />
          <Button
            className="bg-gradient-to-r from-purple-600 to-pink-600"
            disabled={loading}
            onClick={() => fn(goal.id, amount)}
          >
            {loading ? "Updating..." : "Update Progress"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SavingsGoalsList({ goals }) {
  if (goals.length === 0) {
    return (
      <Card className="border-2 border-dashed border-purple-200 bg-purple-50">
        <CardContent className="py-12 text-center text-gray-600">
          Create your first savings goal to start tracking progress.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {goals.map((goal) => (
        <GoalCard key={goal.id} goal={goal} />
      ))}
    </div>
  );
}

export default SavingsGoalsList;
