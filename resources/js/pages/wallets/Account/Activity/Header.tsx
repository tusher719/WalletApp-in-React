// resources/js/pages/wallets/Account/Activity/Header.jsx
// VERSION: 2.0 - Added Edit Modal and Delete functionality
// LAST UPDATED: 2025-01-16

import { Link, router } from "@inertiajs/react";
import { ChevronLeft, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import EditAccountModal from "../EditAccountModal";
import Swal from "sweetalert2";

export default function Header({ account }) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleDelete = () => {
    Swal.fire({
      title: "Are you sure?",
      html: `Delete account <strong style="color: #ef4444;">"${account.name}"</strong>?<br><span style="font-size: 14px; color: #6b7280;">This will archive the account and all its data.</span>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        setProcessing(true);
        router.delete(route("account.destroy", account.slug), {
          preserveScroll: true,
          preserveState: false,
          onSuccess: () => {
            Swal.fire({
              icon: "success",
              title: "Deleted!",
              text: "Account has been archived.",
              timer: 2000,
              showConfirmButton: false,
              toast: true,
              position: "top-end",
            });
            // Redirect to accounts index
            router.visit(route("account.index"));
          },
          onError: (errors) => {
            setProcessing(false);
            Swal.fire({
              icon: "error",
              title: "Failed!",
              text: Object.values(errors).join(", "),
              toast: true,
              position: "top-end",
              timer: 3000,
              showConfirmButton: false,
            });
          },
        });
      }
    });
  };

  return (
    <>
      <div className="flex items-center justify-between bg-gradient-to-r from-gray-200 to-gray-300 p-4 dark:from-gray-800 dark:to-gray-900">
        <div className="flex items-center font-bold text-gray-800 dark:text-white">
          <div className="cursor-pointer rounded p-2 transition-colors hover:bg-gray-400/50 dark:hover:bg-gray-700">
            <Link href={route("account.index")} className="block w-full">
              <ChevronLeft className="h-8 w-8 text-gray-800 dark:text-gray-200" />
            </Link>
          </div>
          <span className="ml-2">Account Details</span>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleEdit}
            disabled={processing}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border-2 border-amber-600 bg-white px-4 py-2 text-sm font-semibold text-amber-600 transition-all hover:bg-amber-600 hover:text-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:hover:bg-amber-600"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={processing}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border-2 border-red-600 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition-all hover:bg-red-600 hover:text-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:hover:bg-red-600"
          >
            {processing ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                Delete
              </>
            )}
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      <EditAccountModal
        account={account}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />
    </>
  );
}
