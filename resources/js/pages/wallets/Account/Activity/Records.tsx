import type { Account } from "./accountIcons";
import { accountIcons } from "./accountIcons";
import { Wallet } from "lucide-react";

export default function Records({ account }: { account: Account }) {
  const Icon = accountIcons[account.account_type] || Wallet;

  return (
    <div
      className="grid grid-cols-1 items-center gap-6 bg-gray-200 p-4 shadow sm:grid-cols-3 dark:bg-gray-800"
      style={{
        backgroundColor: account.color
          ? `${account.color}3D`
          : "rgba(171, 71, 188, 0.3)",
      }}
    >
      <div className="flex items-center gap-4">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-md border border-gray-300 dark:border-gray-600"
          style={{ backgroundColor: account.color || "#ab47bc" }}
        >
          <Icon className="h-12 w-12 text-gray-700 dark:text-white" />
        </div>
        <div className="space-y-1">
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Name
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {account.name}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Type
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {account.account_type}
            </p>
          </div>
        </div>
      </div>
      <div className="md:text-left sm:text-right">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
          Balance
        </p>
        <p className="text-md font-bold text-gray-900 dark:text-white">
          <span className="mr-1 text-gray-700 dark:text-gray-300">
            {account.currency || "BDT"}
          </span>
          {new Intl.NumberFormat("en-US").format(account.amount)}
        </p>
      </div>
    </div>
  );
}
