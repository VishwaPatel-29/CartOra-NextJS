"use client";

import { useState } from "react";

type ConfirmModalProps = {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "primary";
  requireReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  loading?: boolean;
  onConfirm: (reason?: string) => void;
  onCancel: () => void;
};

export default function ConfirmModal({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  requireReason = false,
  reasonLabel = "Reason",
  reasonPlaceholder = "Please provide a brief reason...",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  if (!open) return null;

  function handleConfirm() {
    if (requireReason && !reason.trim()) {
      setReasonError("Please enter a reason before continuing.");
      return;
    }
    const submittedReason = reason.trim();
    setReason("");
    setReasonError("");
    onConfirm(submittedReason);
  }

  function handleClose() {
    setReason("");
    setReasonError("");
    onCancel();
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-2xl">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold ${
            variant === "danger"
              ? "bg-red-50 text-red-600"
              : "bg-[#e8f0e9] text-[#173f35]"
          }`}
        >
          {variant === "danger" ? "!" : "?"}
        </div>

        <h2
          id="confirm-modal-title"
          className="mt-5 text-2xl font-bold text-[#173f35]"
        >
          {title}
        </h2>

        <p className="mt-2.5 text-sm leading-6 text-[#64748b]">{message}</p>

        {requireReason && (
          <div className="mt-5">
            <label
              htmlFor="confirm-reason-input"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#173f35]"
            >
              {reasonLabel} <span className="text-red-600">*</span>
            </label>
            <textarea
              id="confirm-reason-input"
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (reasonError) setReasonError("");
              }}
              placeholder={reasonPlaceholder}
              className="w-full resize-none rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm text-[#17251c] outline-none focus:border-[#173f35]"
            />
            {reasonError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {reasonError}
              </p>
            )}
          </div>
        )}

        <div className="mt-7 flex gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="flex-1 rounded-xl border border-[#e7e5dc] py-3 text-sm font-semibold text-[#17251c] transition hover:bg-[#faf9f5] disabled:opacity-50"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-50 ${
              variant === "danger"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-[#173f35] hover:bg-[#103b2c]"
            }`}
          >
            {loading ? "Please wait..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
