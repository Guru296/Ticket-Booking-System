import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { GradientMeshHero } from "../components/GradientMeshHero";
import { Button } from "../components/Button";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientMeshHero>
      <div className="mx-auto max-w-md">
        <div className="rounded-[12px] border border-[#e3e8ee] bg-white p-8 shadow-level-2">
          <span className="inline-block rounded-full bg-[#b9b9f9]/45 px-2.5 py-1 text-[10px] font-normal uppercase tracking-[0.06em] text-[#4434d4]">
            Get Started
          </span>
          <h1 className="mt-3 text-[26px] font-light tracking-[-0.26px] text-[#0d253d]">
            Create your account
          </h1>
          <p className="mt-1 text-[14px] text-[#64748d]">
            Book tickets in seconds and manage reservations anytime.
          </p>

          {error && (
            <div className="mt-4 rounded-[8px] border border-[#ea2261]/30 bg-[#ea2261]/10 px-4 py-3 text-[13px] text-[#ea2261]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[13px] font-normal text-[#273951]">
                Full name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alice Johnson"
                className="min-h-[40px] w-full rounded-[6px] border border-[#a8c3de] bg-white px-3 py-2 text-[15px] text-[#0d253d] placeholder-[#64748d]/70 focus:border-[#533afd] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-normal text-[#273951]">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alice@example.com"
                className="min-h-[40px] w-full rounded-[6px] border border-[#a8c3de] bg-white px-3 py-2 text-[15px] text-[#0d253d] placeholder-[#64748d]/70 focus:border-[#533afd] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-normal text-[#273951]">
                Password (min 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-[40px] w-full rounded-[6px] border border-[#a8c3de] bg-white px-3 py-2 text-[15px] text-[#0d253d] placeholder-[#64748d]/70 focus:border-[#533afd] focus:outline-none"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Creating account..." : "Create account"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-[14px] text-[#64748d]">
            Already have an account?{" "}
            <Link to="/login" className="text-[#533afd] hover:text-[#4434d4]">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </GradientMeshHero>
  );
}
