import React from "react";
import { X } from "lucide-react";
import { Button } from "./Button";

interface ConfirmModalProps {
  eyebrow: string;
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
  confirmLabel: string;
  confirmIcon?: React.ReactNode;
  confirmDisabled?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  eyebrow,
  title,
  description,
  children,
  confirmLabel,
  confirmIcon,
  confirmDisabled = false,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d253d]/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-[12px] border border-[#e3e8ee] bg-white p-6 shadow-level-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="tnum text-[10px] uppercase tracking-[0.06em] text-[#ea2261]">
              {eyebrow}
            </span>
            <h2 className="mt-1 text-[22px] font-light tracking-[-0.22px] text-[#0d253d]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close confirmation dialog"
            onClick={onCancel}
            className="rounded-full p-1.5 text-[#64748d] transition hover:bg-[#f6f9fc] hover:text-[#0d253d]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-[14px] text-[#273951]">{description}</p>

        {children && <div className="mt-4">{children}</div>}

        <div className="mt-6 flex gap-3">
          <Button
            type="button"
            variant="subtle"
            onClick={onCancel}
            disabled={loading}
            className="flex-1"
          >
            Keep it
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={onConfirm}
            disabled={loading || confirmDisabled}
            className="flex-1"
          >
            {confirmIcon}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
