"use client";

import { useEffect } from "react";

type ToastProps = {
  message: string;
  type?: "success" | "error" | "info";
  onClose: () => void;
};

export default function Toast({
  message,
  type = "success",
  onClose,
}: ToastProps) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(onClose, 3000);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const styles = {
    success: "bg-[#173f35]",
    error: "bg-red-600",
    info: "bg-blue-600",
  };

  const icons = {
    success: "✓",
    error: "!",
    info: "i",
  };

  return (
    <div className="fixed right-5 top-5 z-[120] flex max-w-sm items-center gap-3 rounded-2xl bg-white p-4 shadow-2xl">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white ${styles[type]}`}
      >
        {icons[type]}
      </div>

      <p className="flex-1 text-sm font-semibold text-[#173f35]">
        {message}
      </p>

      <button
        onClick={onClose}
        className="text-xl text-gray-400 hover:text-gray-700"
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}