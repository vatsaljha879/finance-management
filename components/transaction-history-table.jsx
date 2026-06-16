"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { categoryColors, defaultCategories } from "@/data/categories";
import { format } from "date-fns";
import { Search, MoreHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import UseFetch from "@/hooks/useFetch";
import { bulkDeleteTransactions } from "@/actions/accounts";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

const expenseCategories = defaultCategories.filter((category) => category.type === "EXPENSE");
const DEMO_TRANSACTIONS_STORAGE_KEY = "welth-demo-transactions";
const HIDE_SEED_DEMO_TRANSACTIONS_KEY = "welth-hide-seed-demo-transactions";

function TransactionHistoryTable({ transactions }) {
  const [allTransactions, setAllTransactions] = useState(transactions);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [accountFilter, setAccountFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const [resetKey, setResetKey] = useState(0);
  const { loading: deleteLoading, fn: deleteFn, data: deleted } = UseFetch(bulkDeleteTransactions);
  const [lastDeletedIds, setLastDeletedIds] = useState([]);

  useEffect(() => {
    const savedDemoTransactions = JSON.parse(
      window.localStorage.getItem(DEMO_TRANSACTIONS_STORAGE_KEY) || "[]"
    );
    const hideSeedDemoTransactions =
      window.localStorage.getItem(HIDE_SEED_DEMO_TRANSACTIONS_KEY) === "true";

    const visibleTransactions = hideSeedDemoTransactions
      ? transactions.filter((transaction) => !transaction.id?.startsWith("demo-txn-"))
      : transactions;

    const mergedTransactions = [...savedDemoTransactions, ...visibleTransactions].filter(
      (transaction, index, list) =>
        index === list.findIndex((item) => item.id === transaction.id)
    );

    setAllTransactions(mergedTransactions);
  }, [transactions]);

  const accountOptions = useMemo(
    () => Array.from(new Set(allTransactions.map((transaction) => transaction.account?.name).filter(Boolean))),
    [allTransactions]
  );

  const months = useMemo(
    () => Array.from(new Set(allTransactions.map((transaction) => format(new Date(transaction.date), "yyyy-MM")))),
    [allTransactions]
  );

  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((transaction) => {
      const matchesSearch = !searchTerm || [transaction.description, transaction.category, transaction.account?.name]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = typeFilter === "all" || transaction.type === typeFilter;
      const matchesCategory = categoryFilter === "all" || transaction.category === categoryFilter;
      const matchesAccount = accountFilter === "all" || transaction.account?.name === accountFilter;
      const transactionMonth = format(new Date(transaction.date), "yyyy-MM");
      const matchesMonth = monthFilter === "all" || transactionMonth === monthFilter;

      return matchesSearch && matchesType && matchesCategory && matchesAccount && matchesMonth;
    });
  }, [allTransactions, searchTerm, typeFilter, categoryFilter, accountFilter, monthFilter]);

  const summary = useMemo(
    () =>
      filteredTransactions.reduce(
        (acc, transaction) => {
          if (transaction.type === "INCOME") acc.income += transaction.amount;
          if (transaction.type === "EXPENSE") acc.expenses += transaction.amount;
          return acc;
        },
        { income: 0, expenses: 0 }
      ),
    [filteredTransactions]
  );

  useEffect(() => {
    if (deleted && !deleteLoading) {
      if (deleted.success) {
        toast.error("Transaction deleted successfully");
        setAllTransactions((prev) => prev.filter((t) => !lastDeletedIds.includes(t.id)));
      } else if (deleted.error) {
        toast.error(deleted.error);
      }
      setLastDeletedIds([]);
    }
  }, [deleted, deleteLoading]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border-2 border-green-100 bg-white p-5 shadow-lg">
          <div className="text-sm font-semibold text-gray-600">Filtered Income</div>
          <div className="mt-2 text-3xl font-black text-green-600">Rs. {summary.income.toLocaleString()}</div>
        </div>
        <div className="rounded-xl border-2 border-red-100 bg-white p-5 shadow-lg">
          <div className="text-sm font-semibold text-gray-600">Filtered Expenses</div>
          <div className="mt-2 text-3xl font-black text-red-600">Rs. {summary.expenses.toLocaleString()}</div>
        </div>
        <div className="rounded-xl border-2 border-purple-100 bg-white p-5 shadow-lg">
          <div className="text-sm font-semibold text-gray-600">Transactions Found</div>
          <div className="mt-2 text-3xl font-black text-purple-600">{filteredTransactions.length}</div>
        </div>
      </div>

      <div className="rounded-xl border-2 border-purple-100 bg-white p-6 shadow-lg space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-purple-400" />
            <Input
              key={`search-${resetKey}`}
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by description, account or category"
              className="pl-10 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Select key={`type-${resetKey}`} value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px] border-purple-300">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="INCOME">Income</SelectItem>
                <SelectItem value="EXPENSE">Expense</SelectItem>
              </SelectContent>
            </Select>

            <Select key={`category-${resetKey}`} value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[170px] border-purple-300">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {expenseCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select key={`account-${resetKey}`} value={accountFilter} onValueChange={setAccountFilter}>
              <SelectTrigger className="w-[170px] border-purple-300">
                <SelectValue placeholder="Account" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Accounts</SelectItem>
                {accountOptions.map((accountName) => (
                  <SelectItem key={accountName} value={accountName}>
                    {accountName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select key={`month-${resetKey}`} value={monthFilter} onValueChange={setMonthFilter}>
              <SelectTrigger className="w-[150px] border-purple-300">
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Months</SelectItem>
                {months.map((month) => (
                  <SelectItem key={month} value={month}>
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border-2 border-purple-100 bg-white shadow-lg">
        <Table>
          <TableHeader>
            <TableRow className="bg-gradient-to-r from-purple-50 to-pink-50">
                <TableHead className="font-bold text-gray-900">Date</TableHead>
                <TableHead className="font-bold text-gray-900">Description</TableHead>
                <TableHead className="font-bold text-gray-900">Account</TableHead>
                <TableHead className="font-bold text-gray-900">Category</TableHead>
                <TableHead className="font-bold text-gray-900">Type</TableHead>
                <TableHead className="text-right font-bold text-gray-900">Amount</TableHead>
                <TableHead className="w-[80px] font-bold text-gray-900 text-center">Actions</TableHead>
              </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-16 text-center text-gray-500">
                  No transactions match these filters yet.
                </TableCell>
              </TableRow>
            ) : (
              filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{format(new Date(transaction.date), "dd MMM yyyy")}</TableCell>
                  <TableCell className="font-medium text-gray-900">{transaction.description || "Untitled transaction"}</TableCell>
                  <TableCell>{transaction.account?.name || "Unknown account"}</TableCell>
                  <TableCell>
                    <Badge
                      className="border border-gray-200 text-black"
                      style={{ backgroundColor: categoryColors[transaction.category] || "#6b7280" }}
                    >
                      {transaction.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={transaction.type === "INCOME" ? "border-green-200 text-green-700" : "border-red-200 text-red-700"}>
                      {transaction.type}
                    </Badge>
                  </TableCell>
                  <TableCell className={`text-right font-bold ${transaction.type === "INCOME" ? "text-green-600" : "text-red-600"}`}>
                    {transaction.type === "INCOME" ? "+" : "-"}Rs. {transaction.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="pr-4 py-2 text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-purple-100">
                          <MoreHorizontal className="w-4 h-4 text-gray-600" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="border-purple-200">
                        <DropdownMenuItem
                          className="text-red-600 cursor-pointer font-medium"
                          onClick={() => {
                            if (!window.confirm("Are you sure you want to delete this transaction?")) return;
                            setLastDeletedIds([transaction.id]);
                            deleteFn([transaction.id]);
                          }}
                        >
                          <span className="mr-2">🗑️</span> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default TransactionHistoryTable;
