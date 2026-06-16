export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getUserTransactions, getUserAccounts } from "@/lib/finance-api";
import { GoogleGenerativeAI } from "@google/generative-ai";

async function callGeminiWithRetry(genAI, modelName, systemInstruction, chatHistory, message, retries = 2, delay = 1000) {
  let attempt = 0;
  while (attempt <= retries) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: systemInstruction,
      });

      const chat = model.startChat({
        history: chatHistory,
      });

      const result = await chat.sendMessage(message);
      const response = await result.response;
      return response.text();
    } catch (error) {
      attempt++;
      if (attempt > retries) {
        throw error;
      }
      console.warn(`Gemini call to ${modelName} failed (attempt ${attempt}/${retries + 1}): ${error.message}. Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
import {
  getCurrentMonthTransactions,
  getTotalExpenses,
  getTotalIncome,
  calculateMonthlySavings,
  getCurrentBalance,
  getHighestSpendingCategory,
} from "@/lib/finance-utils";

export async function POST(request) {
  try {
    const { message, history } = await request.json();
    const cleanMessage = String(message || "").trim();

    if (!cleanMessage) {
      return NextResponse.json(
        { error: "Please enter a finance question." },
        { status: 400 }
      );
    }

    const transactions = await getUserTransactions();
    const accounts = await getUserAccounts();

    const monthlyTransactions = getCurrentMonthTransactions(transactions);
    const monthlyExpenses = getTotalExpenses(monthlyTransactions);
    const monthlyIncome = getTotalIncome(monthlyTransactions);
    const savings = calculateMonthlySavings(transactions);
    const currentBalance = getCurrentBalance(accounts);
    const highestCategory = getHighestSpendingCategory(transactions);

    const recentTxList = transactions.slice(0, 15).map(t => {
      const formattedDate = t.date ? new Date(t.date).toLocaleDateString() : "N/A";
      return `- Description: ${t.description || "N/A"}, Amount: Rs. ${t.amount}, Type: ${t.type}, Date: ${formattedDate}, Category: ${t.category}`;
    }).join("\n");

    const accountList = accounts.map(a => {
      return `- Name: ${a.name}, Balance: Rs. ${a.balance}, Type: ${a.type}`;
    }).join("\n");

    const systemPrompt = `You are FinAi, a friendly and professional personal finance assistant.
You help the user track, analyze, and optimize their spending.

Here is the user's financial data for the current month:
- Total Balance: Rs. ${currentBalance}
- Monthly Income: Rs. ${monthlyIncome}
- Monthly Expenses: Rs. ${monthlyExpenses}
- Monthly Savings: Rs. ${savings}
- Highest Expense Category: ${highestCategory ? `${highestCategory.category} (Rs. ${highestCategory.amount})` : "None"}

Accounts:
${accountList}

Recent Transactions:
${recentTxList}

Guidelines:
1. Provide accurate financial analysis based ONLY on the provided financial data and recent transactions.
2. If the user asks a question that cannot be answered using the provided data, state that you don't have access to that information.
3. Keep answers concise, conversational, and under 250 characters if possible.
4. You can answer in a combination of English and casual conversational style (Hinglish is supported if the user initiates it).
5. Suggest positive habits or cheaper alternatives when appropriate.`;

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Format history for Gemini SDK (model instead of assistant)
    // The history MUST start with a 'user' role message. We find the first 'user' message
    // and slice from there to ignore any leading assistant/model greeting messages.
    let firstUserIdx = -1;
    const historyArray = history || [];
    for (let i = 0; i < historyArray.length; i++) {
      if (historyArray[i].role === "user") {
        firstUserIdx = i;
        break;
      }
    }

    const formattedHistory = firstUserIdx !== -1
      ? historyArray
          .slice(firstUserIdx, -1) // exclude current user message and any preceding assistant intro messages
          .filter(h => h.role === "user" || h.role === "assistant")
          .map(h => ({
            role: h.role === "assistant" ? "model" : "user",
            parts: [{ text: h.content }]
          }))
      : [];

    let reply;
    try {
      // Use gemini-2.5-flash-lite (primary model) with retry support
      reply = await callGeminiWithRetry(genAI, "gemini-2.5-flash-lite", systemPrompt, formattedHistory, cleanMessage);
    } catch (err) {
      console.warn("Failed with gemini-2.5-flash-lite (after retries), falling back to gemini-3.1-flash-lite for chatbot:", err.message);
      try {
        // Use gemini-3.1-flash-lite (fallback model) with retry support
        reply = await callGeminiWithRetry(genAI, "gemini-3.1-flash-lite", systemPrompt, formattedHistory, cleanMessage);
      } catch (fallbackErr) {
        console.error("Fallback to gemini-3.1-flash-lite also failed for chatbot:", fallbackErr.message);
        throw new Error(`Chatbot is currently offline. (Error: ${fallbackErr.message})`);
      }
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Error in chatbot api:", error);
    return NextResponse.json(
      {
        error:
          error?.message ||
          "Unable to answer your finance question right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
