"use server";
import aj from "@/lib/arcjet";
import { hasDatabaseConfig } from "@/lib/env";
import { db } from "@/lib/prisma";
import { request } from "@arcjet/next";
import { auth } from "@clerk/nextjs/server";
import { checkUser } from "@/lib/checkUser";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from "next/cache";
import {
  analyzeExpense,
  generateBehavioralInsights,
  generateSavingsRecommendations,
  getUserSpendingStats,
  normalizeExpenseType,
} from "@/lib/aiFinanceAnalyzer";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function callGeminiGenerateWithRetry(genAI, modelName, content, retries = 2, delay = 1000) {
  let attempt = 0;
  while (attempt <= retries) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
      });
      const result = await model.generateContent(content);
      const response = await result.response;
      return response.text();
    } catch (error) {
      attempt++;
      if (attempt > retries) {
        throw error;
      }
      console.warn(`Gemini generateContent to ${modelName} failed (attempt ${attempt}/${retries + 1}): ${error.message}. Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

function calculateNextRecurringDate(startDate, interval) {
  const date = new Date(startDate);

  switch (interval) {
    case "DAILY":
      date.setDate(date.getDate() + 1);
      break;
    case "WEEKLY":
      date.setDate(date.getDate() + 7);
      break;
    case "MONTHLY":
      date.setMonth(date.getMonth() + 1);
      break;
    case "YEARLY":
      date.setFullYear(date.getFullYear() + 1);
      break;
  }

  return date;
}

const serializeAmount = (obj) => {
  const serialized = {...obj};

  if(obj.balance){
    serialized.balance = obj.balance.toNumber();
  }

  if(obj.amount){
    serialized.amount = obj.amount.toNumber();
  }

  // Serialize AI analysis decimal fields
  if(obj.suggestedSaving){
    serialized.suggestedSaving = obj.suggestedSaving.toNumber();
  }

  return serialized;
};

export async function createTransaction(data) {
  try {
    if (!hasDatabaseConfig) {
      return {
        success: true,
        data: {
          id: `demo-transaction-${Date.now()}`,
          ...data,
          description: data.description || "Demo transaction",
          accountId: data.accountId,
        },
      };
    }

    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    // Arcjet to add rate limiting
    // Get request data for ArcJet
    const req = await request();

    // Check rate limit
    const decision = await aj.protect(req, {
      userId,
      requested: 1, // Specify how many tokens to consume
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        const { remaining, reset } = decision.reason;
        console.log({
          code: "RATE_LIMIT_EXCEEDED",
          details: {
            remaining,
            resetInSeconds: reset,
          },
        });
        throw new Error("Too many requests. Please try again later.");
      }
      throw new Error("Request Blocked");
    }

    const user = await checkUser();
    if (!user) {
      throw new Error("User not Found");
    }

    const account = await db.account.findUnique({
      where: {
        id: data.accountId,
        userId: user.id,
      },
    });

    if (!account) {
      throw new Error("Account not found");
    }

    const balanceChange = data.type === "EXPENSE" ? -data.amount : data.amount;
    const newBalance = account.balance.toNumber() + balanceChange;

    // Prepare transaction data with AI analysis for expenses
    let transactionData = {
      ...data,
      userId: user.id,
      nextRecurringDate:
        data.isRecurring && data.recurringInterval
          ? calculateNextRecurringDate(data.date, data.recurringInterval)
          : null,
    };

    // Run AI analysis for EXPENSE transactions
    if (data.type === "EXPENSE") {
      try {
        // Get user's spending statistics for context
        const userStats = await getUserSpendingStats(user.id, data.category);

        // Analyze the expense with AI
        const analysis = await analyzeExpense(
          {
            amount: data.amount,
            category: data.category,
            description: data.description,
            date: data.date,
          },
          userStats
        );

        // Add AI analysis results to transaction data
        if (analysis.success) {
          transactionData = {
            ...transactionData,
            expenseType: analysis.expenseType,
            intelligenceNote: analysis.intelligenceNote,
            suggestedSaving: analysis.suggestedSaving,
            alternativeSuggestion: analysis.alternativeSuggestion,
          };
        }
      } catch (aiError) {
        // Log error but don't block transaction creation if AI analysis fails
        console.error("AI analysis failed, proceeding without it:", aiError);
      }
    }

    const transaction = await db.$transaction(async (tx) => {
      const newTransaction = await tx.transaction.create({
        data: transactionData,
      });

      await tx.account.update({
        where: { id: data.accountId },
        data: { balance: newBalance },
      });

      return newTransaction;
    });

    revalidatePath("/dashboard");
    revalidatePath(`/account/${transaction.accountId}`);

    return { success: true, data: serializeAmount(transaction) };
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function scanReceipt(file) {
  try {
    if (!file.type || !file.type.startsWith("image/")) {
      throw new Error("Only image files are supported");
    }

    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    // Convert ArrayBuffer to Base64
    const base64String = Buffer.from(arrayBuffer).toString("base64");

    const prompt = `Analyze this receipt image and extract the following information in JSON format:
    - Total amount (just the number)
    - Date (in ISO format)
    - Description or items purchased (brief summary)
    - Merchant/store name
    - Suggested category (one of: housing,transportation,groceries,utilities,entertainment,food,shopping,healthcare,education,personal,travel,insurance,gifts,bills,other-expense)
    
    Only respond with valid JSON in this exact format:
    {
      "amount": number,
      "date": "ISO date string",
      "description": "string",
      "merchantName":"string",
      "category":"string"
    }
    
    If its not a receipt, return an empty object
    `;

    let responseText;
    const contentPayload = [
      prompt,
      {
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      },
    ];

    try {
      // Use gemini-2.5-flash-lite for image analysis (primary model) with retry support
      responseText = await callGeminiGenerateWithRetry(genAI, "gemini-2.5-flash-lite", contentPayload);
    } catch (err) {
      console.warn("Failed to scan receipt with gemini-2.5-flash-lite (after retries), trying fallback to gemini-3.1-flash-lite:", err.message);
      try {
        // Use gemini-3.1-flash-lite as fallback model with retry support
        responseText = await callGeminiGenerateWithRetry(genAI, "gemini-3.1-flash-lite", contentPayload);
      } catch (fallbackErr) {
        console.error("Fallback to gemini-3.1-flash-lite also failed:", fallbackErr.message);
        throw new Error(`AI Scanner Service is currently unavailable. Please enter details manually. (Error: ${fallbackErr.message})`);
      }
    }
    // the text is something like that /```JSON data JSON```/ so that remove the /```JSON and JSON```/
    const cleanedText = responseText.replace(/```(?:json)?\n?/g, "").trim();
    try {
      const data = JSON.parse(cleanedText);
      const parsedAmount = parseFloat(data.amount);
      const amount = isNaN(parsedAmount) ? 0 : parsedAmount;
      const parsedDate = data.date ? new Date(data.date) : new Date();
      const date = isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

      return {
        amount: amount,
        date: date.toISOString(),
        description: data.description || "",
        category: data.category || "",
        merchantName: data.merchantName || "",
      };
    } catch (parseError) {
      console.log("Error parsing JSON response: ", parseError);
      console.log("Raw response text: ", cleanedText);
      throw new Error("Invalid response format from Gemini");
    }
  } catch (error) {
    console.log("Error scanning receipt: ", error.message);
    console.log("Full error: ", error);
    throw new Error(`Failed to scan receipt: ${error.message}`);
  }
}

export async function getTransaction(id) {
  if (!hasDatabaseConfig) throw new Error("Database is not configured. Add DATABASE_URL to .env.local.");

  const user = await checkUser();
  if (!user) throw new Error("User not found");

  const transaction = await db.transaction.findUnique({
    where: { id, userId: user.id },
  });

  if(!transaction) throw new Error("Transaction not found");

  return serializeAmount(transaction);
}


export async function updateTransaction(id,data){
  try {
    if (!hasDatabaseConfig) {
      throw new Error("Database is not configured. Add DATABASE_URL to .env.local to update transactions.");
    }

    const user = await checkUser();
    if(!user) throw new Error("User not found");

    const origionalTransaction = await db.transaction.findUnique({
      where:{
        id,
        userId:user.id
      },
      include:{
        account:true
      },
    })

    if(!origionalTransaction) throw new Error("Transaction not found");

    const oldBalanceChange = origionalTransaction.type === "EXPENSE" ? -origionalTransaction.amount.toNumber() : origionalTransaction.amount.toNumber();

    const newBalanceChange = data.type === "EXPENSE" ? -data.amount : data.amount;

    const netBalanceChange = newBalanceChange - oldBalanceChange;

    // Prepare update data with AI analysis for expenses
    let updateData = {
      ...data,
      nextRecurringDate:data.isRecurring && data.recurringInterval ? calculateNextRecurringDate(data.date,data.recurringInterval) : null,
    };

    // Run AI analysis for EXPENSE transactions when category or amount changes
    if (data.type === "EXPENSE" && (data.category !== origionalTransaction.category || data.amount !== origionalTransaction.amount.toNumber())) {
      try {
        // Get user's spending statistics for context
        const userStats = await getUserSpendingStats(user.id, data.category);

        // Analyze the expense with AI
        const analysis = await analyzeExpense(
          {
            amount: data.amount,
            category: data.category,
            description: data.description,
            date: data.date,
          },
          userStats
        );

        // Add AI analysis results to update data
        if (analysis.success) {
          updateData = {
            ...updateData,
            expenseType: analysis.expenseType,
            intelligenceNote: analysis.intelligenceNote,
            suggestedSaving: analysis.suggestedSaving,
            alternativeSuggestion: analysis.alternativeSuggestion,
          };
        }
      } catch (aiError) {
        // Log error but don't block transaction update if AI analysis fails
        console.error("AI analysis failed during update, proceeding without it:", aiError);
      }
    }

    // Update transaction and account balance in a transaction
    const transaction = await db.$transaction(async (tx)=>{
      const updated = await tx.transaction.update({
        where:{
          id,
          userId:user.id
        },
        data:updateData
      })
      // update account balance 
      await tx.account.update({
        where:{id:data.accountId},
        data:{
          balance:{
            increment:netBalanceChange
          }
        }
      })
      return updated;
    })

    revalidatePath("/dashboard");
    revalidatePath(`/account/${data.accountId}`);

    return {success:true,data:serializeAmount(transaction)}

  } catch (error) {
    throw new Error(error.message)
  }
}

/**
 * Get AI insights from analyzed transactions
 * Returns the most valuable insights for the user's dashboard
 */
export async function getAIInsights() {
  try {
    if (!hasDatabaseConfig) {
      return null;
    }

    const user = await checkUser();
    if (!user) throw new Error("User not found");

    const currentDate = new Date();
    const monthStart = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );

    // Get analyzed expense transactions from this month with AI insights
    const analyzedExpenses = await db.transaction.findMany({
      where: {
        userId: user.id,
        type: "EXPENSE",
        date: {
          gte: monthStart,
        },
        intelligenceNote: {
          not: null,
        },
      },
      orderBy: {
        suggestedSaving: "desc",
      },
      take: 10,
    });

    // Get income transactions for context
    const incomeTransactions = await db.transaction.findMany({
      where: {
        userId: user.id,
        type: "INCOME",
        date: {
          gte: monthStart,
        },
      },
    });

    const totalIncome = incomeTransactions.reduce(
      (sum, t) => sum + t.amount.toNumber(),
      0
    );
    const totalExpenses = analyzedExpenses.reduce(
      (sum, t) => sum + t.amount.toNumber(),
      0
    );

    // Calculate highest potential savings
    const totalSavingsPotential = analyzedExpenses.reduce(
      (sum, t) => sum + (t.suggestedSaving?.toNumber() || 0),
      0
    );

    // Get category breakdown for wasteful spending
    const wastefulExpenses = analyzedExpenses
      .filter((t) => t.expenseType === "Wasteful")
      .sort((a, b) => b.amount.toNumber() - a.amount.toNumber())
      .slice(0, 5);

    const behavioralInsights = await generateBehavioralInsights(user.id);
    const savingsRecommendations = await generateSavingsRecommendations(user.id);

    // Prepare insights
    const insights = {
      totalAnalyzed: analyzedExpenses.length,
      totalIncome,
      totalExpenses,
      totalSavingsPotential,
      savingsPercentage: totalIncome > 0 
        ? ((totalSavingsPotential / totalIncome) * 100).toFixed(1)
        : 0,
      topWastefulTransactions: wastefulExpenses.map((t) => ({
        id: t.id,
        category: t.category,
        amount: t.amount.toNumber(),
        description: t.description,
        intelligenceNote: t.intelligenceNote,
        alternativeSuggestion: t.alternativeSuggestion,
        suggestedSaving: t.suggestedSaving?.toNumber() || 0,
        expenseType: t.expenseType,
        spendingLabel: normalizeExpenseType(t.expenseType),
      })),
      expenseTypeBreakdown: {
        need: analyzedExpenses.filter((t) => normalizeExpenseType(t.expenseType) === "Need").length,
        want: analyzedExpenses.filter((t) => normalizeExpenseType(t.expenseType) === "Want").length,
        wasteful: analyzedExpenses.filter((t) => t.expenseType === "Wasteful").length,
      },
      weeklyHabits: behavioralInsights.filter((item) => item.type === "habit"),
      overspendingAlerts: behavioralInsights.filter(
        (item) => item.type === "alert" || item.type === "warning"
      ),
      positiveSignals: behavioralInsights.filter((item) => item.type === "positive"),
      smartRecommendations: savingsRecommendations,
    };

    return insights;
  } catch (error) {
    console.error("Error fetching AI insights:", error);
    throw new Error(error.message);
  }
}

/**
 * Get detailed AI insights for a specific transaction
 */
export async function getTransactionInsight(transactionId) {
  try {
    if (!hasDatabaseConfig) {
      throw new Error("Database is not configured. Add DATABASE_URL to .env.local.");
    }

    const user = await checkUser();
    if (!user) throw new Error("User not found");

    const transaction = await db.transaction.findUnique({
      where: { id: transactionId, userId: user.id },
    });

    if (!transaction) throw new Error("Transaction not found");

    return {
      id: transaction.id,
      category: transaction.category,
      amount: transaction.amount.toNumber(),
      description: transaction.description,
      expenseType: transaction.expenseType,
      spendingLabel: normalizeExpenseType(transaction.expenseType),
      intelligenceNote: transaction.intelligenceNote,
      alternativeSuggestion: transaction.alternativeSuggestion,
      suggestedSaving: transaction.suggestedSaving?.toNumber() || 0,
    };
  } catch (error) {
    console.error("Error fetching transaction insight:", error);
    throw new Error(error.message);
  }
}
