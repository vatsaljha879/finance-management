import { NextResponse } from "next/server";
import { getUserTransactions } from "@/lib/finance-api";

export async function GET() {
  try {
    const transactions = await getUserTransactions();
    return NextResponse.json({ transactions });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Unable to fetch user transactions." },
      { status: 500 }
    );
  }
}
