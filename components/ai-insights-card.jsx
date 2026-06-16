"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertCircle,
  CalendarClock,
  Lightbulb,
  ShieldAlert,
  Target,
  Zap,
} from "lucide-react";

function AIInsightsCard({ insights, loading = false }) {
  if (loading) {
    return (
      <Card className="border-2 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500 animate-pulse" />
            AI Financial Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="py-8 text-center text-gray-500">Loading insights...</div>
        </CardContent>
      </Card>
    );
  }

  if (!insights || insights.totalAnalyzed === 0) {
    return (
      <Card className="border-2 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-blue-500" />
            AI Financial Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="py-8 text-center text-gray-500">
            <p className="mb-2">Start adding expenses to get AI-powered insights</p>
            <p className="text-sm text-gray-400">Use the receipt scanner for faster analysis</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-yellow-500" />
          AI Financial Intelligence
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="rounded-lg border border-green-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-green-600" />
              <span className="font-semibold text-gray-900">Potential Monthly Savings</span>
            </div>
            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
              {insights.savingsPercentage}% of income
            </Badge>
          </div>
          <div className="text-3xl font-bold text-green-600">
            Rs. {insights.totalSavingsPotential.toFixed(2)}
          </div>
          <p className="mt-1 text-sm text-gray-600">
            Based on {insights.totalAnalyzed} analyzed transactions
          </p>
        </div>

        <div className="rounded-lg border border-purple-200 bg-white p-4">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
            <Target className="h-4 w-4 text-purple-600" />
            Needs vs Wants Breakdown
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {insights.expenseTypeBreakdown.need}
              </div>
              <div className="text-xs text-gray-600">Needs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {insights.expenseTypeBreakdown.want}
              </div>
              <div className="text-xs text-gray-600">Wants</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {insights.expenseTypeBreakdown.wasteful}
              </div>
              <div className="text-xs text-gray-600">Wasteful</div>
            </div>
          </div>
        </div>

        {insights.topWastefulTransactions.length > 0 && (
          <div className="rounded-lg border border-red-200 bg-white p-4">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
              <AlertCircle className="h-4 w-4 text-red-600" />
              Top Opportunities to Save
            </h3>
            <div className="space-y-3">
              {insights.topWastefulTransactions.slice(0, 3).map((transaction) => (
                <div key={transaction.id} className="rounded-lg border border-red-100 bg-red-50 p-3">
                  <div className="mb-2 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 font-medium capitalize text-gray-900">
                        <span>{transaction.category}</span>
                        {transaction.spendingLabel && (
                          <Badge variant="outline" className="text-[10px]">
                            {transaction.spendingLabel}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">Rs. {transaction.amount.toFixed(2)}</p>
                    </div>
                    <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
                      Save Rs. {transaction.suggestedSaving.toFixed(0)}
                    </Badge>
                  </div>
                  {transaction.intelligenceNote && (
                    <p className="text-xs text-gray-700">{transaction.intelligenceNote}</p>
                  )}
                  {transaction.alternativeSuggestion && (
                    <p className="mt-1 text-xs text-green-700">{transaction.alternativeSuggestion}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {insights.overspendingAlerts?.length > 0 && (
          <div className="rounded-lg border border-amber-200 bg-white p-4">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
              <ShieldAlert className="h-4 w-4 text-amber-600" />
              Overspending Alerts
            </h3>
            <div className="space-y-2">
              {insights.overspendingAlerts.slice(0, 3).map((item, index) => (
                <div key={`${item.title}-${index}`} className="rounded-lg border border-amber-100 bg-amber-50 p-3">
                  <p className="text-sm font-semibold text-amber-900">{item.title}</p>
                  <p className="mt-1 text-xs text-amber-800">{item.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {insights.weeklyHabits?.length > 0 && (
          <div className="rounded-lg border border-blue-200 bg-white p-4">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
              <CalendarClock className="h-4 w-4 text-blue-600" />
              Weekly Habits Detected
            </h3>
            <div className="space-y-2">
              {insights.weeklyHabits.slice(0, 3).map((item, index) => (
                <div key={`${item.title}-${index}`} className="rounded-lg border border-blue-100 bg-blue-50 p-3">
                  <p className="text-sm font-semibold text-blue-900">{item.title}</p>
                  <p className="mt-1 text-xs text-blue-800">{item.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {insights.smartRecommendations?.length > 0 && (
          <div className="rounded-lg border border-purple-200 bg-white p-4">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
              <Lightbulb className="h-4 w-4 text-purple-600" />
              Smart Suggestions
            </h3>
            <div className="space-y-2">
              {insights.smartRecommendations.slice(0, 3).map((item, index) => (
                <div key={`${item.title}-${index}`} className="rounded-lg border border-purple-100 bg-purple-50 p-3">
                  <p className="text-sm font-semibold text-purple-900">{item.title}</p>
                  <p className="mt-1 text-xs text-purple-800">{item.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-lg border border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50 p-4">
          <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
            <Lightbulb className="h-4 w-4 text-blue-600" />
            Smart Tip
          </h3>
          <p className="text-sm text-gray-700">
            {insights.savingsPercentage < 20
              ? "Excellent saving rate. Keep the same discipline and review repeat wants weekly."
              : insights.savingsPercentage < 50
              ? "You have room to improve. Small cuts in repeat wants can create meaningful monthly savings."
              : "Your spend is running high. Focus first on repeated wants and oversized convenience purchases."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default AIInsightsCard;
