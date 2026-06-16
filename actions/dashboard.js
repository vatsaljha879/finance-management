"use server";

import { db } from "@/lib/prisma";
import { hasDatabaseConfig } from "@/lib/env";
import { checkUser } from "@/lib/checkUser";
import { revalidatePath } from "next/cache";

const serializeTransaction = (obj) => {
    const serialized = {...obj};

    if(obj.balance){
        serialized.balance = obj.balance.toNumber();
    }

    if(obj.amount){
        serialized.amount = obj.amount.toNumber();
    }

    return serialized;
}

export async function createAccount(data){
    try {
        if (!hasDatabaseConfig) {
            throw new Error("Database is not configured. Add DATABASE_URL to .env.local to create accounts.");
        }

        const user = await checkUser();
        if(!user){
            throw new Error("User not Found")
        }

        // Convert balance to float before saving
        const balanceFloat = parseFloat(data.balance);
        if(isNaN(balanceFloat)){
            throw new Error("Invalid balance amount");
        }

        const existingAccounts = await db.account.findMany({
            where:{
                userId:user.id,
            },
        });

        const shouldBeDefault = existingAccounts.length === 0 ? true : data.isDefault;

        // If this account should be default , unset other default accounts
        if(shouldBeDefault){
            await db.account.updateMany({
                where:{userId:user.id,isDefault:true},
                data:{isDefault:false}
            })
        };

        const account = await db.account.create({
            data:{
                ...data,
                balance:balanceFloat,
                userId:user.id,
                isDefault:shouldBeDefault
            }
        })

        const serializedAccount = serializeTransaction(account)
        revalidatePath("/dashboard")
        return {success:true,data:serializedAccount}
    } catch (error) {
        throw new Error(error.message)
    }
}


export async function getUserAccounts(){
    try {
        if (!hasDatabaseConfig) {
            return [];
        }

        const user = await checkUser();
        if(!user){
            throw new Error("User not Found")
        }

        const accounts = await db.account.findMany({
            where:{userId:user.id},
            orderBy:{createdAt:'desc'},
            include:{
                _count:{
                    select:{
                        transactions:true
                    }
                }
            }
        })

        const serializedAccount = accounts.map((acc)=>serializeTransaction(acc))
        // console.log(serializedAccount)
        return serializedAccount;
    } catch (error) {
        throw new Error(error.message)
    }
}

export async function getDashboardData(){
    if (!hasDatabaseConfig) {
        return [];
    }

    const user = await checkUser();
    if(!user){
        throw new Error("User not Found")
    }

    // Get all user transactions
    const transactions = await db.transaction.findMany({
        where:{userId:user.id},
        orderBy:{date:"desc"},
    });

    return transactions.map(serializeTransaction);
}
