import { NextResponse } from "next/server";
import { getUserTransactions } from "@/lib/finance-api";
import { getHighestSpendingCategory } from "@/lib/finance-utils";

export async function GET() {
  try {
    const transactions = await getUserTransactions();
    const highestSpendingCategory = getHighestSpendingCategory(transactions);
    return NextResponse.json({ highestSpendingCategory });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Unable to identify the highest spending category." },
      { status: 500 }
    );
  }
}
