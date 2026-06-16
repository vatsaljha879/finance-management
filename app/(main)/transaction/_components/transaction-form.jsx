"use client";
import { createTransaction, updateTransaction } from "@/actions/transaction";
import { transactionSchema } from "@/app/lib/schema";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import UseFetch from "@/hooks/useFetch";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import ReceiptScanner from "./receipt-scanner";

const DEMO_TRANSACTIONS_STORAGE_KEY = "welth-demo-transactions";

function AddTransactionForm({ accounts, categories, editMode = false, initialData = null }) {
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const presetType = searchParams.get("type");

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors },
    watch,
    getValues,
    reset,
  } = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues: editMode && initialData
      ? {
          type: initialData.type,
          amount: initialData.amount.toString(),
          description: initialData.description,
          accountId: initialData.accountId,
          category: initialData.category,
          date: new Date(initialData.date),
          isRecurring: false,
        }
      : {
          type: presetType === "INCOME" ? "INCOME" : "EXPENSE",
          amount: "",
          description: "",
          accountId: accounts.find((account) => account.isDefault)?.id,
          date: new Date(),
          isRecurring: false,
        },
  });

  const {
    loading: transactionLoading,
    fn: transactionFn,
    data: transactionResult,
  } = UseFetch(editMode ? updateTransaction : createTransaction);

  const router = useRouter();
  const type = watch("type");
  const selectedAccountId = watch("accountId");
  const selectedCategory = watch("category");
  const date = watch("date");

  const onSubmit = async (data) => {
    const formData = {
      ...data,
      amount: parseFloat(data.amount),
      isRecurring: false,
    };

    if (editMode) {
      transactionFn(editId, formData);
    } else {
      transactionFn(formData);
    }
  };

  const filteredCategories = categories.filter((category) => category.type === type);

  useEffect(() => {
    if (!editMode && (presetType === "INCOME" || presetType === "EXPENSE")) {
      setValue("type", presetType);
      setValue("category", "");
    }
  }, [editMode, presetType, setValue]);

  useEffect(() => {
    const hasSelectedCategory = filteredCategories.some(
      (category) => category.id === selectedCategory
    );

    if (!hasSelectedCategory) {
      setValue("category", filteredCategories[0]?.id || "");
    }
  }, [filteredCategories, selectedCategory, setValue]);

  useEffect(() => {
    if (transactionResult?.success && !transactionLoading) {
      const nextAccountId = transactionResult.data.accountId;

      if (!editMode && nextAccountId?.startsWith("demo-")) {
        const selectedAccount = accounts.find((account) => account.id === nextAccountId);
        const savedTransactions = JSON.parse(
          window.localStorage.getItem(DEMO_TRANSACTIONS_STORAGE_KEY) || "[]"
        );

        const newDemoTransaction = {
          ...transactionResult.data,
          account: selectedAccount
            ? {
                id: selectedAccount.id,
                name: selectedAccount.name,
                type: selectedAccount.type,
              }
            : { name: "Demo Wallet" },
        };

        window.localStorage.setItem(
          DEMO_TRANSACTIONS_STORAGE_KEY,
          JSON.stringify([newDemoTransaction, ...savedTransactions])
        );
      }

      toast.success(editMode ? "Transaction updated successfully" : "Transaction created successfully");
      reset();

      if (nextAccountId?.startsWith("demo-")) {
        router.push("/transactions");
      } else {
        router.push(`/account/${nextAccountId}`);
      }
    }
  }, [accounts, editMode, reset, router, transactionLoading, transactionResult]);

  const handleScanComplete = async (scannedData) => {
    if (scannedData) {
      if (scannedData.amount !== undefined && scannedData.amount !== null && !isNaN(scannedData.amount)) {
        setValue("amount", scannedData.amount.toString());
      }
      
      const parsedDate = new Date(scannedData.date);
      if (scannedData.date && !isNaN(parsedDate.getTime())) {
        setValue("date", parsedDate);
      }

      if (scannedData.description) {
        setValue("description", scannedData.description);
      }

      if (scannedData.category) {
        setValue("category", scannedData.category);
      }
    }
  };

  return (
    <form className="space-y-6 rounded-2xl border-2 border-purple-100 bg-white p-8 shadow-xl" onSubmit={handleSubmit(onSubmit)}>
      {!editMode && <ReceiptScanner onScanComplete={handleScanComplete} />}

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-900">Transaction Type</label>
        <Select onValueChange={(value) => setValue("type", value)} value={type}>
          <SelectTrigger className="border-purple-300 focus:border-purple-500 focus:ring-purple-500">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="EXPENSE">Expense</SelectItem>
            <SelectItem value="INCOME">Income</SelectItem>
          </SelectContent>
        </Select>
        {errors.type && <p className="text-sm font-medium text-red-500">{errors.type.message}</p>}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-900">Amount</label>
          <Input
            type="number"
            step="0.01"
            placeholder="0.00"
            className="border-purple-300 text-lg font-semibold focus:border-purple-500 focus:ring-purple-500"
            {...register("amount")}
          />
          {errors.amount && <p className="text-sm font-medium text-red-500">{errors.amount.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-900">Account</label>
          <Select onValueChange={(value) => setValue("accountId", value)} value={selectedAccountId}>
            <SelectTrigger className="border-purple-300 focus:border-purple-500 focus:ring-purple-500">
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name} ({account.type === "SAVINGS" ? "Savings" : "Current"}) (Rs. {parseFloat(account.balance).toFixed(2)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.accountId && <p className="text-sm font-medium text-red-500">{errors.accountId.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-900">Category</label>
        <Select
          onValueChange={(value) => setValue("category", value)}
          value={selectedCategory}
        >
          <SelectTrigger className="border-purple-300 focus:border-purple-500 focus:ring-purple-500">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {filteredCategories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category && <p className="text-sm font-medium text-red-500">{errors.category.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-900">Date</label>
        <Popover>
          <PopoverTrigger asChild>
            <Button className="w-full border-purple-300 pl-3 text-left font-medium hover:border-purple-500" variant="outline">
              {date ? format(date, "PPP") : <span>Pick a date</span>}
              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto border-2 border-purple-200 p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(value) => setValue("date", value)}
              disabled={(value) => value > new Date() || value < new Date("1900-01-01")}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        {errors.date && <p className="text-sm font-medium text-red-500">{errors.date.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-900">Description</label>
        <Input
          placeholder="Enter description"
          className="border-purple-300 focus:border-purple-500 focus:ring-purple-500"
          {...register("description")}
        />
        {errors.description && <p className="text-sm font-medium text-red-500">{errors.description.message}</p>}
      </div>

      <div className="flex gap-4 pt-4">
        <Button
          type="button"
          variant="outline"
          className="w-full border-2 border-purple-300 font-semibold text-purple-600 hover:bg-purple-50"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 font-semibold text-white shadow-lg hover:from-purple-700 hover:to-pink-700"
          disabled={transactionLoading}
        >
          {transactionLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {editMode ? "Updating..." : "Creating..."}
            </>
          ) : editMode ? (
            "Update Transaction"
          ) : (
            "Create Transaction"
          )}
        </Button>
      </div>
    </form>
  );
}

export default AddTransactionForm;
