"use client";

import { SignedIn } from "@clerk/nextjs";
import { LayoutDashboard, PiggyBank, TrendingUp, Wallet, Target, PenBox, ListFilter } from "lucide-react";
import ProgressLink from "./progress-link";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Add Transaction", href: "/transaction/create", icon: PenBox },
  { name: "Transactions", href: "/transactions", icon: ListFilter },
  { name: "Budget", href: "/budget", icon: Target },
  { name: "Income", href: "/income", icon: TrendingUp },
  { name: "Saving", href: "/saving", icon: PiggyBank },
  { name: "Accounts", href: "/dashboard", icon: Wallet },
];

function Sidebar() {
  return (
    <SignedIn>
      <div className="fixed left-0 top-20 h-full w-64 bg-white/95 backdrop-blur-md border-r border-purple-100 shadow-lg z-40">
        <nav className="flex flex-col gap-2 p-4">
          {navigation.map((item) => (
            <ProgressLink
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all duration-200 group"
              )}
            >
              <item.icon size={20} className="group-hover:scale-110 transition-transform" />
              <span className="font-medium">{item.name}</span>
            </ProgressLink>
          ))}
        </nav>
      </div>
    </SignedIn>
  );
}

export default Sidebar;
