"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Moon, Shield, Sun } from "lucide-react";
import { apiFetch, clearAuthSession, getToken, setAuthSession } from "@/lib/api";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/components/ToastProvider";

export default function LoginPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    apiFetch<Record<string, unknown>>("/auth/me")
      .then((user) => {
        setAuthSession(token, user);
        router.replace("/dashboard");
      })
      .catch(() => {
        clearAuthSession();
      });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier || !password) {
      setErrorMsg("Email/NRP dan kata sandi wajib diisi.");
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string; user: Record<string, unknown> }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier: trimmedIdentifier, password }),
      });
      setAuthSession(res.token, res.user);
      toast("Berhasil masuk ke portal SENTINEL", { description: `Selamat bertugas, ${res.user.fullName}` });
      router.push("/dashboard");
    } catch (err) {
      const message = (err as Error).message;
      setErrorMsg(message);
      toast(message, { kind: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 sentinel-page-bg">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-col justify-center px-16 py-12 sentinel-sidebar-bg text-slate-100 border-r border-slate-800/70">
        <div className="max-w-md space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-lg">
              <Shield className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold tracking-wide">SENTINEL</span>
          </div>

          <h1 className="text-4xl font-bold leading-tight">
            Keamanan Kampus, Lebih Terkoordinasi & Tangguh.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Portal Komando Keamanan & Pelayanan Satpam Terpadu UIN SAIZU Purwokerto.
          </p>

          <div className="rounded-xl p-4 bg-slate-900/70 border border-emerald-500/30 space-y-1.5">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tracking-wide">● SISTEM AKTIF & TERENKRIPSI</p>
            <p className="text-xs text-slate-300">
              Sistem Keamanan dan Pelayanan Satpam v2.4
              <br />
              Penitipan Barang · Laporan Barang · Buku Mutasi
            </p>
          </div>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="relative flex flex-col items-center justify-center p-6 sm:p-10">
        <button
          onClick={toggleTheme}
          className="absolute top-6 right-6 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)]"
        >
          {theme === "dark" ? <Sun className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" /> : <Moon className="w-3.5 h-3.5 text-blue-600" />}
          <span>{theme === "dark" ? "Mode Terang" : "Mode Gelap"}</span>
        </button>

        <div className="w-full max-w-md sentinel-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Selamat datang</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              Masuk untuk mengelola sistem keamanan dan pelayanan satpam.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl px-3.5 py-2.5 text-xs font-medium bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Email / NRP Petugas
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                maxLength={150}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="petugas@uin-saizu.ac.id atau NRP"
                className="sentinel-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Kata sandi
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="sentinel-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-sm transition-all disabled:opacity-60"
            >
              {loading ? "Memverifikasi..." : "Masuk ke dashboard"}
            </button>
          </form>

          <div className="text-center space-y-2 pt-1">
            <p className="inline-flex items-center justify-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
              <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>Akses terbatas hanya untuk petugas keamanan berwenang.</span>
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:text-sky-700 dark:text-sky-400"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda Publik</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
