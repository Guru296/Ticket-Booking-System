import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { GradientMeshHero } from "../components/GradientMeshHero";
import { Button } from "../components/Button";
import { PasswordInput } from "../components/PasswordInput";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = (location.state as { message?: string } | null)?.message;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientMeshHero>
      <div className="mx-auto grid max-w-4xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="inline-block rounded-full bg-[#b9b9f9]/45 px-2.5 py-1 text-[10px] font-normal uppercase tracking-[0.06em] text-[#4434d4]">
            Live Ticketing
          </span>
          <h1 className="display-hero mt-4 text-[36px] text-[#0d253d] sm:text-[48px]">
            Reserve seats for unforgettable experiences.
          </h1>
          <p className="mt-4 text-[16px] text-[#273951]">
            Browse upcoming concerts, conferences, sports, and theatre with real-time seat availability.
          </p>

          <div className="mt-6 rounded-[12px] border border-[#e3e8ee] bg-[#f5e9d4]/80 p-4 text-[13px] text-[#0d253d]">
            <p className="font-normal text-[#9b6829] uppercase tracking-[0.05em] text-[10px]">
              Seeded Demo Accounts
            </p>
            <p className="tnum mt-1.5">User: user@eventbook.com / User@123</p>
            <p className="tnum mt-0.5">Admin: admin@eventbook.com / Admin@123</p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-[12px] border border-[#e3e8ee] bg-white p-8 shadow-level-2">
            <h2 className="text-[26px] font-light tracking-[-0.26px] text-[#0d253d]">
              Sign in to EventPulse
            </h2>
            <p className="mt-1 text-[14px] text-[#64748d]">
              Enter your credentials to access events and bookings.
            </p>

            {successMessage && (
              <div className="mt-4 rounded-[8px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800">
                {successMessage}
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-[8px] border border-[#ea2261]/30 bg-[#ea2261]/10 px-4 py-3 text-[13px] text-[#ea2261]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                  className="min-h-[40px] w-full rounded-[6px] border border-[#a8c3de] bg-white px-3 py-2 text-[15px] text-[#0d253d] placeholder-[#64748d]/70 focus:border-[#533afd] focus:outline-none"
                />
              </div>

              <div>
                <PasswordInput
                  label="Password"
                  value={password}
                  onChange={setPassword}
                />
                <div className="mt-1.5 flex justify-end">
                  <Link
                    to="/forgot-password"
                    className="text-[12px] text-[#533afd] hover:text-[#4434d4]"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Signing in..." : "Sign in"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="mt-6 text-center text-[14px] text-[#64748d]">
              New to EventPulse?{" "}
              <Link to="/register" className="text-[#533afd] hover:text-[#4434d4]">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </GradientMeshHero>
  );
}
