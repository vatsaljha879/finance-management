import { NextResponse } from "next/server";
import { getUserTransactions } from "@/lib/finance-api";
import { getCurrentMonthTransactions, getTotalExpenses } from "@/lib/finance-utils";

export async function GET() {
  try {
    const transactions = await getUserTransactions();
    const monthlyTransactions = getCurrentMonthTransactions(transactions);
    const monthlyExpenses = getTotalExpenses(monthlyTransactions);
    return NextResponse.json({ monthlyExpenses });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Unable to calculate monthly expenses." },
      { status: 500 }
    );
  }
}
