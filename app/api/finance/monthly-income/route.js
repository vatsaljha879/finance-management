import { NextResponse } from "next/server";
import { getUserTransactions } from "@/lib/finance-api";
import { getCurrentMonthTransactions, getTotalIncome } from "@/lib/finance-utils";

export async function GET() {
  try {
    const transactions = await getUserTransactions();
    const monthlyTransactions = getCurrentMonthTransactions(transactions);
    const monthlyIncome = getTotalIncome(monthlyTransactions);
    return NextResponse.json({ monthlyIncome });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Unable to calculate monthly income." },
      { status: 500 }
    );
  }
}
