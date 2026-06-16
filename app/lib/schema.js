import { z } from "zod";

export const accountSchema = z.object({
    name:z.string().min(1,"Name is required"),
    type:z.enum(["CURRENT","SAVINGS"]),
    balance:z.string().min(1,"Initial balance is required"),
    isDefault:z.boolean().default(false)
})
export const transactionSchema = z.object({
    type:z.enum(["INCOME","EXPENSE"]),
    amount:z.string().min(1,"Amount is required"),
    description:z.string().optional(),
    date:z.date({required_error:"Date is required"}),
    accountId:z.string().min(1,"Account is required"),
    category:z.string().min(1,"Category is required"),
    isRecurring:z.boolean().default(false),
    recurringInterval:z.enum(["DAILY","WEEKLY","MONTHLY","YEARLY"]).optional(),
}).superRefine((data,ctx)=>{
    if(data.isRecurring && !data.recurringInterval){
        ctx.addIssue({
            code:z.ZodIssueCode.custom,
            message:"Recurring interval is required for recurring transaction",
            path:["recurringInterval"]
        })
    }
})

export const savingsGoalSchema = z.object({
    name: z.string().min(1, "Goal name is required"),
    targetAmount: z.string().min(1, "Target amount is required"),
    currentAmount: z.string().min(1, "Current amount is required"),
    targetDate: z.string().optional(),
    color: z.string().optional(),
})

export const categoryBudgetSchema = z.object({
    category: z.string().min(1, "Category is required"),
    monthlyLimit: z.string().min(1, "Monthly limit is required"),
})
