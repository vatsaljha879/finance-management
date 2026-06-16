"use client";

import { updateDefaultAccount } from "@/actions/accounts";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import UseFetch from "@/hooks/useFetch";
import { ArrowDownRight, ArrowUpRight, Loader2 } from "lucide-react";
import ProgressLink from "@/components/progress-link";
import React, { useEffect } from "react";
import { toast } from "sonner";

function AccountCard({ account }) {
  const { name, type, balance, id, isDefault } = account;

  const {
    loading: updateDefaultLoading,
    fn: updateDefaultFn,
    data: updateAccount,
    error,
  } = UseFetch(updateDefaultAccount);

  const handleDefaultChange = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (isDefault) {
      toast.warning("You need atleast 1 default account");
      return;
    }

    toast.loading("Updating default account...", { id: "default-account" });
    await updateDefaultFn(id);
  };

  useEffect(() => {
    if (updateAccount?.success) {
      toast.success("Default account updated successfully", { id: "default-account" });
    }
  }, [updateAccount]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Failed to update default account", { id: "default-account" });
    }
  }, [error]);

  return (
    <Card className={`relative overflow-hidden border border-gray-200 bg-white shadow-sm transition hover:shadow-md ${updateDefaultLoading ? "opacity-70" : ""}`}>
      {isDefault && (
        <div className="absolute right-3 top-3 z-10 rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white">
          Default
        </div>
      )}

      <ProgressLink href={`/account/${id}`}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-semibold text-gray-900">{name}</CardTitle>
          <div className="flex items-center gap-2" onClick={(e) => e.preventDefault()}>
            {updateDefaultLoading && <Loader2 className="h-4 w-4 animate-spin text-gray-600" />}
            <Switch
              checked={isDefault}
              onClick={handleDefaultChange}
              disabled={updateDefaultLoading}
              className="data-[state=checked]:bg-gray-900"
            />
          </div>
        </CardHeader>

        <CardContent>
          <div className="text-3xl font-bold text-gray-900">Rs. {parseFloat(balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <p className="mt-1 text-sm text-gray-600">
            {type.charAt(0) + type.slice(1).toLowerCase()} Account
          </p>
        </CardContent>

        <CardFooter className="flex justify-between border-t border-gray-100 pt-4 text-sm text-gray-600">
          <div className="flex items-center">
            <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600">
              <ArrowUpRight className="h-4 w-4" />
            </div>
            Income
          </div>
          <div className="flex items-center">
            <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-red-600">
              <ArrowDownRight className="h-4 w-4" />
            </div>
            Expense
          </div>
        </CardFooter>
      </ProgressLink>
    </Card>
  );
}

export default AccountCard;
