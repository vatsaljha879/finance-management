"use client";

import { createSavingsGoal } from "@/actions/planning";
import { savingsGoalSchema } from "@/app/lib/schema";
import UseFetch from "@/hooks/useFetch";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "./ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./ui/drawer";
import { Input } from "./ui/input";

function CreateGoalDrawer({ children }) {
  const [open, setOpen] = useState(false);
  const { data, loading, error, fn } = UseFetch(createSavingsGoal);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(savingsGoalSchema),
    defaultValues: {
      name: "",
      targetAmount: "",
      currentAmount: "0",
      targetDate: "",
      color: "#8b5cf6",
    },
  });

  useEffect(() => {
    if (data?.success && !loading) {
      toast.success("Savings goal created");
      reset();
      setOpen(false);
    }
  }, [data, loading, reset]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Failed to create goal");
    }
  }, [error]);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent className="border-t-4 border-purple-500">
        <DrawerHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-100">
          <DrawerTitle className="text-2xl font-black">Create Savings Goal</DrawerTitle>
        </DrawerHeader>
        <div className="px-4 pb-6">
          <form className="space-y-4 pt-4" onSubmit={handleSubmit((formData) => fn(formData))}>
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-900">Goal Name</label>
              <Input {...register("name")} placeholder="Emergency Fund" />
              {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-900">Target Amount</label>
                <Input {...register("targetAmount")} type="number" step="0.01" placeholder="100000" />
                {errors.targetAmount && <p className="mt-1 text-sm text-red-500">{errors.targetAmount.message}</p>}
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-900">Saved So Far</label>
                <Input {...register("currentAmount")} type="number" step="0.01" placeholder="10000" />
                {errors.currentAmount && <p className="mt-1 text-sm text-red-500">{errors.currentAmount.message}</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-900">Target Date</label>
                <Input {...register("targetDate")} type="date" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-900">Accent Color</label>
                <Input {...register("color")} type="color" className="h-11" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <DrawerClose asChild>
                <Button type="button" variant="outline" className="flex-1">Cancel</Button>
              </DrawerClose>
              <Button type="submit" className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600" disabled={loading}>
                {loading ? "Saving..." : "Create Goal"}
              </Button>
            </div>
          </form>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export default CreateGoalDrawer;
