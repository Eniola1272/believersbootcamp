"use client";

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/Modal";

type ConfirmModalProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: "danger" | "success";
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  variant = "danger",
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const Icon = variant === "danger" ? AlertTriangle : CheckCircle2;

  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-11 rounded-full px-5 text-sm font-semibold text-white transition ${
              variant === "danger" ? "bg-red-600 hover:bg-red-700" : "bg-[#7C3AED] hover:bg-[#6D28D9]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      }
    >
      <div className="flex gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
            variant === "danger" ? "bg-red-50 text-red-600" : "bg-[#F3F0FF] text-[#7C3AED]"
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <p className="text-sm leading-6 text-gray-600">{message}</p>
      </div>
    </Modal>
  );
}
