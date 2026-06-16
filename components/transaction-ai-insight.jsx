"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Lightbulb, TrendingDown } from "lucide-react";

function TransactionAIInsight({ transaction, compact = false }) {
  if (
    !transaction.expenseType &&
    !transaction.intelligenceNote &&
    !transaction.alternativeSuggestion
  ) {
    return null;
  }

  const getExpenseTypeColor = (type) => {
    switch (type) {
      case "Need":
        return "bg-green-100 text-green-800 hover:bg-green-100";
      case "Want":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
      case "Wasteful":
        return "bg-red-100 text-red-800 hover:bg-red-100";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
    }
  };

  const getExpenseTypeIcon = (type) => {
    switch (type) {
      case "Wasteful":
        return <AlertCircle className="h-3 w-3" />;
      case "Want":
        return <Lightbulb className="h-3 w-3" />;
      case "Need":
        return <TrendingDown className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const label = transaction.spendingLabel || transaction.expenseType;

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {transaction.expenseType && (
          <Badge className={`text-xs ${getExpenseTypeColor(transaction.expenseType)}`}>
            {getExpenseTypeIcon(transaction.expenseType)}
            <span className="ml-1">{label}</span>
          </Badge>
        )}
        {transaction.suggestedSaving > 0 && (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100 text-xs">
            Save Rs. {transaction.suggestedSaving.toFixed(0)}
          </Badge>
        )}
      </div>
    );
  }

  return (
    <Card className="border-l-4 border-l-purple-500 bg-purple-50">
      <CardContent className="pt-4">
        <div className="space-y-3">
          {transaction.expenseType && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Classification:</span>
              <Badge className={`text-sm ${getExpenseTypeColor(transaction.expenseType)}`}>
                {getExpenseTypeIcon(transaction.expenseType)}
                <span className="ml-1">{label}</span>
              </Badge>
            </div>
          )}

          {transaction.intelligenceNote && (
            <div className="rounded-lg border-l-2 border-l-yellow-400 bg-white p-3">
              <p className="text-sm font-medium text-gray-700">Insight</p>
              <p className="mt-1 text-sm text-gray-600">{transaction.intelligenceNote}</p>
            </div>
          )}

          {transaction.alternativeSuggestion && (
            <div className="rounded-lg border-l-2 border-l-green-400 bg-white p-3">
              <p className="text-sm font-medium text-gray-700">Suggestion</p>
              <p className="mt-1 text-sm text-gray-600">{transaction.alternativeSuggestion}</p>
            </div>
          )}

          {transaction.suggestedSaving > 0 && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3">
              <p className="text-sm font-medium text-gray-700">Potential Saving</p>
              <p className="mt-1 text-lg font-bold text-green-600">
                Rs. {transaction.suggestedSaving.toFixed(2)} per month
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default TransactionAIInsight;
