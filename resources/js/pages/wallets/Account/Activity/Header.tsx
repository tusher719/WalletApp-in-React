import { Link } from "@inertiajs/react";
import { ChevronLeft } from "lucide-react";
import type { Account } from "./accountIcons";

interface HeaderProps {
  account: Account;
  onDelete: () => void;
  onUpdate: () => void;
  processing: boolean;
}

export default function Header({

  onDelete,
  onUpdate,
  processing,
}: HeaderProps) {
  return (
    <div className="flex items-center justify-between bg-gray-300 p-4">
      <div className="flex items-center font-bold text-gray-800">
        <div className="cursor-pointer rounded p-2 hover:bg-gray-400/50">
          <Link href={route("account.index")} className="block w-full">
            <ChevronLeft className="h-8 w-8 text-gray-800 dark:text-gray-700" />
          </Link>
        </div>
        <span className="ml-2">Account Detail</span>
      </div>
      <div>
    <button
      type="button"
      onClick={onUpdate}
      disabled={processing}
      className="mr-2 inline-block rounded border-2 border-primary-600 px-6 pt-2.5 pb-2 text-xs font-bold uppercase leading-normal text-primary-600 transition duration-150 ease-in-out hover:bg-primary-600/50 hover:text-white focus:outline-none"
    >
      {processing ? "Saving..." : "Edit"}
    </button>

    <button
      type="button"
      onClick={onDelete}
      disabled={processing}
      className="inline-block rounded border-2 border-red-600 px-6 pt-2.5 pb-2 text-xs font-bold uppercase leading-normal text-red-600 transition duration-150 ease-in-out hover:bg-red-600/50 hover:text-white focus:outline-none"
    >
      Delete
    </button>
  </div>
    </div>
  );
}

