import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  showComplexity?: boolean;
}

export function getMissingPasswordRules(password: string): string[] {
  const missing: string[] = [];
  if (password.length < 8) missing.push("8+ characters");
  if (!/[A-Z]/.test(password)) missing.push("uppercase letter");
  if (!/[a-z]/.test(password)) missing.push("lowercase letter");
  if (!/\d/.test(password)) missing.push("number");
  if (!/[^A-Za-z0-9]/.test(password)) missing.push("symbol");
  return missing;
}

export function PasswordInput({
  label,
  value,
  onChange,
  placeholder = "••••••••",
  required = true,
  showComplexity = false,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  const missing = showComplexity ? getMissingPasswordRules(value) : [];
  const hasTyped = value.length > 0;

  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-normal text-[#273951]">
        {label}
      </label>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-[40px] w-full rounded-[6px] border border-[#a8c3de] bg-white px-3 py-2 pr-10 text-[15px] text-[#0d253d] placeholder-[#64748d]/70 focus:border-[#533afd] focus:outline-none"
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((prev) => !prev)}
          className="absolute inset-y-0 right-2.5 flex items-center text-[#64748d] transition hover:text-[#0d253d]"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {showComplexity && (
        <div className="mt-1.5 text-[12px]">
          {missing.length > 0 ? (
            <p className="text-[#ea2261]">
              {hasTyped
                ? `Missing: ${missing.join(", ")}.`
                : "Must include: at least 8 characters, uppercase, lowercase, number, and symbol."}
            </p>
          ) : (
            <p className="text-emerald-700">Password meets all requirements.</p>
          )}
        </div>
      )}
    </div>
  );
}
