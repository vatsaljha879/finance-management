"use client";

import { upsertCategoryBudget } from "@/actions/planning";
import { defaultCategories } from "@/data/categories";
import UseFetch from "@/hooks/useFetch";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Progress } from "./ui/progress";

const expenseCategories = defaultCategories.filter((category) => category.type === "EXPENSE");

function CategoryBudgetManager({ insights }) {
  const [drafts, setDrafts] = useState(() =>
    Object.fromEntries(insights.map((item) => [item.category, item.monthlyLimit.toString()]))
  );
  const { loading, fn } = UseFetch(async (payload) => {
    const result = await upsertCategoryBudget(payload);
    if (!result.success) {
      throw new Error(result.error);
    }
    toast.success("Category budget saved");
    return result;
  });

  const insightMap = useMemo(
    () => new Map(insights.map((item) => [item.category, item])),
    [insights]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {expenseCategories.map((category) => {
        const insight = insightMap.get(category.id);
        const limit = drafts[category.id] ?? insight?.monthlyLimit?.toString() ?? "";
        const percentage = insight?.percentage || 0;
        const badgeStyles =
          insight?.status === "over"
            ? "bg-red-100 text-red-700"
            : insight?.status === "warning"
            ? "bg-amber-100 text-amber-700"
            : "bg-green-100 text-green-700";

        return (
          <Card key={category.id} className="border-2 border-purple-100 shadow-lg">
            <CardContent className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 rounded-full" style={{ backgroundColor: category.color }}></div>
                    <h3 className="text-lg font-bold text-gray-900">{category.name}</h3>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    Spent Rs. {(insight?.spent || 0).toLocaleString()}
                    {insight ? ` of Rs. ${insight.monthlyLimit.toLocaleString()}` : " this month"}
                  </p>
                </div>
                {insight && (
                  <div className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeStyles}`}>
                    {insight.status === "over" ? "Over budget" : insight.status === "warning" ? "Close to limit" : "On track"}
                  </div>
                )}
              </div>

              <Progress value={Math.min(percentage, 100)} className="h-3" />

              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Monthly cap"
                  value={limit}
                  onChange={(event) =>
                    setDrafts((current) => ({
                      ...current,
                      [category.id]: event.target.value,
                    }))
                  }
                />
                <Button
                  disabled={loading}
                  className="bg-gradient-to-r from-purple-600 to-pink-600"
                  onClick={() => fn({ category: category.id, monthlyLimit: limit })}
                >
                  Save Limit
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default CategoryBudgetManager;
