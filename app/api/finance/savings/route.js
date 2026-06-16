import { NextResponse } from "next/server";
import { getUserTransactions } from "@/lib/finance-api";
import { calculateMonthlySavings } from "@/lib/finance-utils";

export async function GET() {
  try {
    const transactions = await getUserTransactions();
    const savings = calculateMonthlySavings(transactions);
    return NextResponse.json({ savings });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Unable to calculate savings." },
      { status: 500 }
    );
  }
}
