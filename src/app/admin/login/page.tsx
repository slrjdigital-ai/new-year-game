"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }
      router.push("/admin");
    } catch {
      setError("Network error");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 rounded-2xl border border-yellow-400/35 bg-[#080D1C]/85 px-5 py-3 shadow-[0_0_24px_rgba(255,215,0,0.2)]">
        <img
          src="/slrj-logo.png"
          alt="SLRJ Digital"
          className="h-14 w-auto object-contain drop-shadow-[0_0_12px_rgba(192,132,252,0.4)]"
        />
      </div>

      <div className="glass-luxury w-full max-w-md rounded-3xl p-8">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[#8b92a0] uppercase">
            <ShieldCheck className="h-4 w-4 text-white" />
            RESTRICTED JUDGE &amp; ADMIN PORTAL
          </div>
          <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-bold text-metallic">
            COMMAND AUTHENTICATION
          </h1>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#b8bfc9] mb-1.5">
              Admin / Judge Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@slrjdigital.com"
              className="w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-4 py-3 text-sm text-white placeholder-[#5b6270] focus:border-white/45 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#b8bfc9] mb-1.5">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-4 py-3 text-sm text-white placeholder-[#5b6270] focus:border-white/45 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-gold-shine inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-xs font-bold uppercase tracking-[0.2em]"
          >
            {loading ? "VERIFYING..." : "ACCESS COMMAND CENTER"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link href="/" className="text-xs font-mono text-[#8b92a0] hover:text-white">
            ← Return to Public Arena
          </Link>
        </div>
      </div>
    </div>
  );
}
