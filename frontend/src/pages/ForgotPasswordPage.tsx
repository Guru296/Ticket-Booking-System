import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, KeyRound, MailCheck, ShieldCheck } from "lucide-react";
import { authApi } from "../lib/api";
import { GradientMeshHero } from "../components/GradientMeshHero";
import { Button } from "../components/Button";
import { PasswordInput, getMissingPasswordRules } from "../components/PasswordInput";

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"request" | "verify" | "reset">("request");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email);
      setInfo(res.message);
      setStep("verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await authApi.verifyOtp({ email, otp });
      setInfo(res.message);
      setStep("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing = getMissingPasswordRules(newPassword);
    if (missing.length > 0) {
      setError(`New password is missing: ${missing.join(", ")}.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await authApi.resetPassword({ email, otp, newPassword });
      navigate("/login", {
        state: { message: "Password updated. You can now sign in." },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  const passwordsMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const inputClass =
    "min-h-[40px] w-full rounded-[6px] border border-[#a8c3de] bg-white px-3 py-2 text-[15px] text-[#0d253d] placeholder-[#64748d]/70 focus:border-[#533afd] focus:outline-none";

  const stepTitle =
    step === "request"
      ? "Reset your password"
      : step === "verify"
      ? "Verify your OTP"
      : "Set a new password";

  const stepSubtitle =
    step === "request"
      ? "We'll send a 6-digit verification code to your registered email."
      : step === "verify"
      ? "Enter the 6-digit OTP from your email (or backend terminal in dev)."
      : "Choose a strong password and retype it to confirm.";

  return (
    <GradientMeshHero>
      <div className="mx-auto max-w-md">
        <div className="rounded-[12px] border border-[#e3e8ee] bg-white p-8 shadow-level-2">
          <span className="inline-block rounded-full bg-[#b9b9f9]/45 px-2.5 py-1 text-[10px] font-normal uppercase tracking-[0.06em] text-[#4434d4]">
            Account Recovery · Step {step === "request" ? "1" : step === "verify" ? "2" : "3"} of 3
          </span>
          <h1 className="mt-3 text-[26px] font-light tracking-[-0.26px] text-[#0d253d]">
            {stepTitle}
          </h1>
          <p className="mt-1 text-[14px] text-[#64748d]">{stepSubtitle}</p>

          {info && (
            <div className="mt-4 flex items-start gap-2 rounded-[8px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800">
              <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-[8px] border border-[#ea2261]/30 bg-[#ea2261]/10 px-4 py-3 text-[13px] text-[#ea2261]">
              {error}
            </div>
          )}

          {step === "request" && (
            <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-[13px] font-normal text-[#273951]">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Sending OTP..." : "Send reset OTP"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          )}

          {step === "verify" && (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-[13px] font-normal text-[#273951]">
                  6-digit OTP
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className={`tnum tracking-widest ${inputClass}`}
                />
              </div>

              <Button type="submit" disabled={loading || otp.length !== 6} className="w-full">
                <ShieldCheck className="h-4 w-4" />
                {loading ? "Verifying..." : "Verify OTP"}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setInfo(null);
                  setStep("request");
                }}
                className="w-full text-center text-[13px] text-[#533afd] hover:text-[#4434d4]"
              >
                Use a different email
              </button>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
              <PasswordInput
                label="New password"
                value={newPassword}
                onChange={setNewPassword}
                showComplexity
              />

              <div>
                <PasswordInput
                  label="Retype new password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                />
                {passwordsMismatch && (
                  <p className="mt-1.5 text-[12px] text-[#ea2261]">
                    Passwords do not match.
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={loading || passwordsMismatch}
                className="w-full"
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Resetting..." : "Reset password"}
              </Button>
            </form>
          )}

          <p className="mt-6 text-center text-[14px] text-[#64748d]">
            Remembered your password?{" "}
            <Link to="/login" className="text-[#533afd] hover:text-[#4434d4]">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </GradientMeshHero>
  );
}
