/**
 * AI Finance Analyzer
 * Enhances expense intelligence with need vs want classification,
 * smart alternatives, weekly habit detection, and overspending alerts.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "@/lib/prisma";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const NEED_CATEGORIES = [
  "housing",
  "utilities",
  "groceries",
  "healthcare",
  "education",
  "insurance",
  "transportation",
  "bills",
];

const WANT_CATEGORIES = [
  "entertainment",
  "shopping",
  "travel",
  "gifts",
  "food",
  "personal",
  "other-expense",
];

const CATEGORY_BENCHMARKS = {
  food: { base: 300, multiplier: 0.45, alt: "home meal or budget cafe" },
  entertainment: { base: 500, multiplier: 0.5, alt: "shared plan or low-cost outing" },
  shopping: { base: 1000, multiplier: 0.55, alt: "discounted or delayed purchase" },
  travel: { base: 1500, multiplier: 0.35, alt: "public transport or advance booking" },
  transportation: { base: 400, multiplier: 0.25, alt: "public transport or route optimization" },
  groceries: { base: 1200, multiplier: 0.12, alt: "bulk buying or store-brand swap" },
  utilities: { base: 800, multiplier: 0.1, alt: "lower consumption and smarter plans" },
  personal: { base: 500, multiplier: 0.3, alt: "budget-friendly alternative" },
};

const NEED_LABELS = {
  Need: "Need",
  Want: "Want",
  Wasteful: "Want",
  Essential: "Need",
  Optional: "Want",
};

function getExpenseSubject(transaction) {
  const description = transaction.description?.trim();
  if (description) {
    return description;
  }
  return transaction.category;
}

function getSuggestedTargetSpend(category, amount, saving, userStats = {}) {
  const benchmark = CATEGORY_BENCHMARKS[category.toLowerCase()];
  if (benchmark?.base) {
    return benchmark.base;
  }

  const avg = userStats.avgCategorySpending || 0;
  if (avg > 0) {
    return Math.max(100, Math.round(avg * 0.7));
  }

  return Math.max(100, Math.round(amount - saving));
}

function formatInsightMessage(transaction, expenseType, userStats = {}) {
  const subject = getExpenseSubject(transaction);
  const label = expenseType === "Need" ? "Need" : "Want";
  let message = `Tumne Rs. ${Math.round(transaction.amount)} ${subject} pe kharch kiya. Ye ${label} category hai.`;

  if (expenseType === "Wasteful") {
    message = `Tumne Rs. ${Math.round(transaction.amount)} ${subject} pe kharch kiya. Ye Want category me overspending lag raha hai.`;
  }

  if (userStats.weeklyFrequencyInCategory >= 3) {
    message += ` Is week tumne is category me ${userStats.weeklyFrequencyInCategory} baar spend kiya hai.`;
  }

  return message;
}

function formatSuggestionMessage(transaction, saving, userStats = {}) {
  const benchmark = CATEGORY_BENCHMARKS[transaction.category.toLowerCase()];
  const targetSpend = getSuggestedTargetSpend(
    transaction.category,
    transaction.amount,
    saving,
    userStats
  );

  if (benchmark?.alt) {
    return `Same quality lagbhag Rs. ${Math.round(targetSpend)} me mil sakti thi via ${benchmark.alt}. Agar tum ye habit reduce karo to mahine me Rs. ${Math.round(saving)} save ho sakta hai.`;
  }

  return `Is spend ko around Rs. ${Math.round(targetSpend)} tak laaya ja sakta tha. Agar tum ye habit reduce karo to mahine me Rs. ${Math.round(saving)} save ho sakta hai.`;
}

export function normalizeExpenseType(type) {
  return NEED_LABELS[type] || type || "Want";
}

function classifyExpense(category, amount = 0, userStats = {}) {
  const lowercaseCategory = category.toLowerCase();

  if (NEED_CATEGORIES.includes(lowercaseCategory)) {
    if (
      userStats.avgCategorySpending > 0 &&
      amount > userStats.avgCategorySpending * 1.8
    ) {
      return "Wasteful";
    }
    return "Need";
  }

  if (WANT_CATEGORIES.includes(lowercaseCategory)) {
    if (
      userStats.frequencyInCategory >= 6 ||
      (userStats.avgCategorySpending > 0 && amount > userStats.avgCategorySpending * 1.5)
    ) {
      return "Wasteful";
    }
    return "Want";
  }

  return amount > (userStats.avgCategorySpending || 0) * 1.5 ? "Wasteful" : "Want";
}

function calculateSmartSaving(category, amount, userStats = {}) {
  const benchmark = CATEGORY_BENCHMARKS[category.toLowerCase()];
  const avgSpend = userStats.avgCategorySpending || amount;

  if (!benchmark) {
    return Math.max(0, Math.round(amount * 0.2));
  }

  const excess = Math.max(0, amount - benchmark.base);
  const behavioral = Math.max(0, avgSpend * benchmark.multiplier);
  return Math.round(Math.max(excess, behavioral));
}

function buildFallbackSuggestion(category, amount, type, userStats = {}) {
  const benchmark = CATEGORY_BENCHMARKS[category.toLowerCase()];
  const saving = calculateSmartSaving(category, amount, userStats);
  const mockTransaction = {
    category,
    amount,
    description: category,
  };

  if (type === "Need") {
    return {
      success: true,
      expenseType: "Need",
      intelligenceNote: formatInsightMessage(mockTransaction, "Need", userStats),
      suggestedSaving: Math.round(saving * 0.5),
      alternativeSuggestion: formatSuggestionMessage(
        mockTransaction,
        Math.round(saving * 0.5),
        userStats
      ),
      severity: "low",
      reasoning: "Essential category with optimization opportunity.",
    };
  }

  return {
    success: true,
    expenseType: type,
    intelligenceNote: formatInsightMessage(mockTransaction, type, userStats),
    suggestedSaving: saving,
    alternativeSuggestion: formatSuggestionMessage(mockTransaction, saving, userStats),
    severity: type === "Wasteful" ? "high" : "medium",
    reasoning: "Rule-based fallback using category and amount benchmarks.",
  };
}

export async function analyzeExpense(transaction, userStats = {}) {
  const initialType = classifyExpense(transaction.category, transaction.amount, userStats);

  try {
    const analysisPrompt = `You are a strict but helpful personal finance coach.

Analyze this expense and respond in valid JSON only.

Expense:
- Amount: Rs. ${transaction.amount}
- Category: ${transaction.category}
- Description: ${transaction.description || "Not provided"}
- Date: ${new Date(transaction.date).toLocaleDateString()}
- Initial rule-based label: ${initialType}

User context:
- Monthly income: Rs. ${userStats.monthlyIncome || 0}
- Total monthly spending: Rs. ${userStats.totalMonthlySpending || 0}
- Average spend in this category: Rs. ${userStats.avgCategorySpending || 0}
- Category frequency this month: ${userStats.frequencyInCategory || 0}
- Weekly category frequency: ${userStats.weeklyFrequencyInCategory || 0}
- Category total this month: Rs. ${userStats.categoryTotal || 0}

Return JSON with exactly:
{
  "expenseType": "Need" or "Want" or "Wasteful",
  "insight": "Short insight under 120 chars",
  "suggestion": "Specific cheaper alternative under 180 chars",
  "estimatedSaving": number,
  "severity": "low" or "medium" or "high",
  "reasoning": "One short sentence",
  "habitSummary": "One short sentence about repeat behavior or empty string"
}

Rules:
- Use "Need" for core essentials.
- Use "Want" for discretionary spending.
- Use "Wasteful" for excessive or repeated want spending.
- Mention if this is a repeated weekly habit when frequency is high.
- Suggest a realistic lower-cost alternative with estimated savings.
- Return JSON only.`;

    let responseText;
    try {
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash-lite",
      });
      const result = await model.generateContent(analysisPrompt);
      const response = await result.response;
      responseText = response.text();
    } catch (err) {
      console.warn("Failed to analyze expense with gemini-2.5-flash-lite, trying fallback to gemini-3.1-flash-lite:", err.message);
      const modelFallback = genAI.getGenerativeModel({
        model: "gemini-3.1-flash-lite",
      });
      const resultFallback = await modelFallback.generateContent(analysisPrompt);
      const responseFallback = await resultFallback.response;
      responseText = responseFallback.text();
    }

    let analysisText = responseText.replace(/```(?:json)?\n?/g, "").trim();

    const analysis = JSON.parse(analysisText);
    if (!analysis.expenseType || !analysis.insight || !analysis.suggestion) {
      throw new Error("Invalid analysis format from AI");
    }

    const normalizedType = normalizeExpenseType(analysis.expenseType) === "Want" &&
      (analysis.expenseType === "Wasteful" || initialType === "Wasteful")
      ? "Wasteful"
      : normalizeExpenseType(analysis.expenseType);

    const estimatedSaving = Math.max(
      0,
      analysis.estimatedSaving || calculateSmartSaving(transaction.category, transaction.amount, userStats)
    );

    return {
      success: true,
      expenseType: normalizedType,
      intelligenceNote: formatInsightMessage(transaction, normalizedType, userStats),
      suggestedSaving: estimatedSaving,
      alternativeSuggestion: formatSuggestionMessage(transaction, estimatedSaving, userStats),
      severity: analysis.severity || "low",
      reasoning: analysis.reasoning || "",
    };
  } catch (error) {
    console.error("Error in analyzeExpense:", error);
    return buildFallbackSuggestion(
      transaction.category,
      transaction.amount,
      initialType,
      userStats
    );
  }
}

export async function getUserSpendingStats(userId, category) {
  try {
    const currentDate = new Date();
    const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const nextMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    const weekStart = new Date(currentDate);
    weekStart.setDate(currentDate.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const [monthlyExpenseTransactions, incomeTransactions, weeklyCategoryTransactions] =
      await Promise.all([
        db.transaction.findMany({
          where: {
            userId,
            type: "EXPENSE",
            date: {
              gte: monthStart,
              lt: nextMonthStart,
            },
          },
        }),
        db.transaction.findMany({
          where: {
            userId,
            type: "INCOME",
            date: {
              gte: monthStart,
              lt: nextMonthStart,
            },
          },
        }),
        db.transaction.findMany({
          where: {
            userId,
            type: "EXPENSE",
            category,
            date: {
              gte: weekStart,
            },
          },
        }),
      ]);

    const totalMonthlySpending = monthlyExpenseTransactions.reduce(
      (sum, t) => sum + t.amount.toNumber(),
      0
    );

    const categoryTransactions = monthlyExpenseTransactions.filter(
      (t) => t.category.toLowerCase() === category.toLowerCase()
    );

    const categorySpending = categoryTransactions.reduce(
      (sum, t) => sum + t.amount.toNumber(),
      0
    );

    const monthlyIncome = incomeTransactions.reduce(
      (sum, t) => sum + t.amount.toNumber(),
      0
    );

    return {
      monthlyIncome,
      totalMonthlySpending,
      avgCategorySpending:
        categoryTransactions.length > 0
          ? categorySpending / categoryTransactions.length
          : 0,
      frequencyInCategory: categoryTransactions.length,
      weeklyFrequencyInCategory: weeklyCategoryTransactions.length,
      categoryTotal: categorySpending,
    };
  } catch (error) {
    console.error("Error fetching user spending stats:", error);
    return {
      monthlyIncome: 0,
      totalMonthlySpending: 0,
      avgCategorySpending: 0,
      frequencyInCategory: 0,
      weeklyFrequencyInCategory: 0,
      categoryTotal: 0,
    };
  }
}

export async function generateBehavioralInsights(userId) {
  try {
    const currentDate = new Date();
    const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const weekStart = new Date(currentDate);
    weekStart.setDate(currentDate.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const [monthlyExpenses, monthlyIncomeTransactions, weeklyExpenses] = await Promise.all([
      db.transaction.findMany({
        where: {
          userId,
          type: "EXPENSE",
          date: { gte: monthStart },
        },
      }),
      db.transaction.findMany({
        where: {
          userId,
          type: "INCOME",
          date: { gte: monthStart },
        },
      }),
      db.transaction.findMany({
        where: {
          userId,
          type: "EXPENSE",
          date: { gte: weekStart },
        },
        orderBy: { date: "desc" },
      }),
    ]);

    const totalIncome = monthlyIncomeTransactions.reduce(
      (sum, t) => sum + t.amount.toNumber(),
      0
    );
    const totalExpenses = monthlyExpenses.reduce(
      (sum, t) => sum + t.amount.toNumber(),
      0
    );

    const insights = [];

    if (totalIncome > 0) {
      const spendingRatio = (totalExpenses / totalIncome) * 100;
      if (spendingRatio >= 85) {
        insights.push({
          type: "alert",
          title: "Overspending alert",
          message: `You have already spent ${spendingRatio.toFixed(1)}% of this month's income.`,
        });
      } else if (spendingRatio <= 60) {
        insights.push({
          type: "positive",
          title: "Healthy saving pace",
          message: `You still have ${(100 - spendingRatio).toFixed(1)}% of income available this month.`,
        });
      }
    }

    const weeklyCategoryStats = weeklyExpenses.reduce((acc, transaction) => {
      const key = transaction.category.toLowerCase();
      if (!acc[key]) {
        acc[key] = { count: 0, amount: 0 };
      }
      acc[key].count += 1;
      acc[key].amount += transaction.amount.toNumber();
      return acc;
    }, {});

    Object.entries(weeklyCategoryStats).forEach(([category, stats]) => {
      if (stats.count >= 3) {
        insights.push({
          type: "habit",
          title: `Weekly ${category} habit`,
          message: `You spent Rs. ${stats.amount.toFixed(0)} across ${stats.count} ${category} transactions this week.`,
        });
      }
    });

    const monthlyCategoryStats = monthlyExpenses.reduce((acc, transaction) => {
      const key = transaction.category.toLowerCase();
      if (!acc[key]) {
        acc[key] = { count: 0, amount: 0 };
      }
      acc[key].count += 1;
      acc[key].amount += transaction.amount.toNumber();
      return acc;
    }, {});

    Object.entries(monthlyCategoryStats).forEach(([category, stats]) => {
      const averagePerTxn = stats.amount / stats.count;
      if (stats.amount > averagePerTxn * Math.max(stats.count, 2) && stats.count >= 4) {
        insights.push({
          type: "warning",
          title: `${category} is running hot`,
          message: `Rs. ${stats.amount.toFixed(0)} spent in ${category} this month. Consider reducing the frequency.`,
        });
      }
    });

    return insights.slice(0, 6);
  } catch (error) {
    console.error("Error generating behavioral insights:", error);
    return [];
  }
}

export async function generateSavingsRecommendations(userId) {
  try {
    const currentDate = new Date();
    const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

    const analyzedTransactions = await db.transaction.findMany({
      where: {
        userId,
        type: "EXPENSE",
        date: {
          gte: monthStart,
        },
        suggestedSaving: {
          gt: 0,
        },
      },
      orderBy: {
        suggestedSaving: "desc",
      },
      take: 5,
    });

    const recommendations = [];
    const totalPotentialSavings = analyzedTransactions.reduce(
      (sum, t) => sum + t.suggestedSaving.toNumber(),
      0
    );

    if (totalPotentialSavings > 0) {
      recommendations.push({
        type: "savings",
        title: "Potential monthly savings",
        message: `You could save about Rs. ${totalPotentialSavings.toFixed(0)} by trimming repeat want spending.`,
        amount: totalPotentialSavings,
      });
    }

    analyzedTransactions.slice(0, 3).forEach((transaction) => {
      if (transaction.alternativeSuggestion) {
        recommendations.push({
          type: "suggestion",
          title: `Reduce ${transaction.category} spending`,
          message: transaction.alternativeSuggestion,
          amount: transaction.suggestedSaving.toNumber(),
        });
      }
    });

    return recommendations;
  } catch (error) {
    console.error("Error generating savings recommendations:", error);
    return [];
  }
}
