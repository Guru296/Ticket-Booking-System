import React from "react";

type ButtonVariant = "primary" | "secondary" | "dark" | "subtle" | "danger";
type ButtonSize = "md" | "sm";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#533afd] text-white hover:bg-[#4434d4] active:bg-[#2e2b8c] disabled:bg-[#e3e8ee] disabled:text-[#64748d]",
  secondary:
    "bg-white text-[#533afd] border border-[#533afd] hover:bg-[#f6f9fc] active:bg-[#b9b9f9]/25 disabled:border-[#e3e8ee] disabled:text-[#64748d]",
  dark: "bg-[#1c1e54] text-white hover:bg-[#0d253d] disabled:bg-[#e3e8ee] disabled:text-[#64748d]",
  subtle:
    "bg-white text-[#273951] border border-[#e3e8ee] hover:bg-[#f6f9fc] hover:border-[#a8c3de] disabled:text-[#64748d]",
  danger:
    "bg-white text-[#ea2261] border border-[#ea2261]/40 hover:bg-[#ea2261]/10 disabled:opacity-50",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-[40px] px-4 py-2 text-[15px]",
  sm: "min-h-[36px] px-3.5 py-1.5 text-[14px]",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-normal leading-none transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
