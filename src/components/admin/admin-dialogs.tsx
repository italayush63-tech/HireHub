import type { ReactNode } from "react";
import { AlertTriangle, X } from "lucide-react";

type AdminDialogProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function AdminDialog({ title, onClose, children }: AdminDialogProps) {
  const titleId = "admin-dialog-title";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-bold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

type ConfirmDeleteDialogProps = {
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  error?: string;
};

export function ConfirmDeleteDialog({
  title,
  description,
  onCancel,
  onConfirm,
  isLoading = false,
  error = "",
}: ConfirmDeleteDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-description"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start gap-4">
          <span className="rounded-xl bg-rose-50 p-3 text-rose-600">
            <AlertTriangle size={20} />
          </span>
          <div>
            <h2
              id="confirm-delete-title"
              className="text-lg font-bold text-slate-900"
            >
              {title}
            </h2>
            <p
              id="confirm-delete-description"
              className="mt-2 text-sm leading-6 text-slate-600"
            >
              {description}
            </p>
          </div>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Deleting…" : "Delete job"}
          </button>
        </div>
      </div>
    </div>
  );
}
