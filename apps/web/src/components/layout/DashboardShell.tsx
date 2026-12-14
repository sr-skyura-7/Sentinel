"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import { apiFetch, clearAuthSession, getStoredUser, getToken, setAuthSession } from "@/lib/api";
import { useTheme } from "@/components/ThemeProvider";

type NavIconName = "dashboard" | "penitipan" | "laporan" | "cctv" | "mutasi" | "petugas" | "pengaturan" | "home";

function SidebarIcon({ name, active, className = "w-4 h-4" }: { name: NavIconName; active: boolean; className?: string }) {
  const baseProps = {
    viewBox: "0 0 24 24",
    className,
    "aria-hidden": true as const,
  };

  if (!active) {
    const outline = {
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };
    switch (name) {
      case "dashboard":
        return (
          <svg {...baseProps} {...outline}>
            <rect width="7" height="7" x="3" y="3" rx="1.5" />
            <rect width="7" height="7" x="14" y="3" rx="1.5" />
            <rect width="7" height="7" x="14" y="14" rx="1.5" />
            <rect width="7" height="7" x="3" y="14" rx="1.5" />
          </svg>
        );
      case "home":
        return (
          <svg {...baseProps} {...outline}>
            <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
            <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </svg>
        );
      case "penitipan":
        return (
          <svg {...baseProps} {...outline}>
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5" />
            <path d="M12 22V12" />
          </svg>
        );
      case "laporan":
        return (
          <svg {...baseProps} {...outline}>
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
            <path d="M10 9H8" />
            <path d="M16 13H8" />
            <path d="M16 17H8" />
          </svg>
        );
      case "cctv":
        return (
          <svg {...baseProps} {...outline}>
            <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
            <rect x="2" y="6" width="14" height="12" rx="2" />
          </svg>
        );
      case "mutasi":
        return (
          <svg {...baseProps} {...outline}>
            <path d="M12 7v14" />
            <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
          </svg>
        );
      case "petugas":
        return (
          <svg {...baseProps} {...outline}>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        );
      case "pengaturan":
        return (
          <svg {...baseProps} {...outline}>
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        );
    }
  }

  // Active state: separated filled parts with clean gaps
  switch (name) {
    case "dashboard":
      return (
        <svg {...baseProps} fill="currentColor">
          <rect width="8" height="8" x="2.5" y="2.5" rx="2" />
          <rect width="8" height="8" x="13.5" y="2.5" rx="2" />
          <rect width="8" height="8" x="13.5" y="13.5" rx="2" />
          <rect width="8" height="8" x="2.5" y="13.5" rx="2" />
        </svg>
      );
    case "home":
      return (
        <svg {...baseProps} fill="currentColor">
          <path d="M12 2.5a1.5 1.5 0 0 1 .98.36l8.2 7.02a1 1 0 0 1-.65 1.76H3.47a1 1 0 0 1-.65-1.76l8.2-7.02A1.5 1.5 0 0 1 12 2.5Z" />
          <path fillRule="evenodd" clipRule="evenodd" d="M4.5 13h15v6.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V13Zm5 2.5a1 1 0 0 0-1 1V20h7v-3.5a1 1 0 0 0-1-1h-5Z" />
        </svg>
      );
    case "penitipan":
      return (
        <svg {...baseProps} fill="currentColor">
          {/* Top face */}
          <path d="M12 2.2 20.2 6.7 12 11.1 3.8 6.7 12 2.2Z" />
          {/* Bottom-left face */}
          <path d="M3 8.1 11.2 12.6v9.1L3.7 17.5A1.5 1.5 0 0 1 3 16.2V8.1Z" />
          {/* Bottom-right face */}
          <path d="M21 8.1v8.1a1.5 1.5 0 0 1-.7 1.3l-7.5 4.2v-9.1L21 8.1Z" />
        </svg>
      );
    case "laporan":
      return (
        <svg {...baseProps} fill="currentColor">
          {/* Folded corner */}
          <path d="M14.5 2.2 20 7.7h-4a1.5 1.5 0 0 1-1.5-1.5v-4Z" />
          {/* Document body with cutout lines */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M6 2h7v4.5A2.5 2.5 0 0 0 15.5 9H20v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm2 6.5a.9.9 0 0 1 .9-.9h2.2a.9.9 0 1 1 0 1.8H8.9a.9.9 0 0 1-.9-.9Zm0 4a.9.9 0 0 1 .9-.9h6.2a.9.9 0 1 1 0 1.8H8.9a.9.9 0 0 1-.9-.9Zm0 4a.9.9 0 0 1 .9-.9h6.2a.9.9 0 1 1 0 1.8H8.9a.9.9 0 0 1-.9-.9Z"
          />
        </svg>
      );
    case "cctv":
      return (
        <svg {...baseProps} fill="currentColor">
          {/* Camera body */}
          <rect x="2" y="6" width="13.2" height="12" rx="2.5" />
          {/* Separated lens */}
          <path d="M16.8 10.4 21.1 7.5a.8.8 0 0 1 1.25.66v7.68a.8.8 0 0 1-1.25.66l-4.3-2.9v-3.2Z" />
        </svg>
      );
    case "mutasi":
      return (
        <svg {...baseProps} fill="currentColor">
          {/* Left page */}
          <path d="M2.5 4.2A1.2 1.2 0 0 1 3.7 3H8a3.2 3.2 0 0 1 3.2 3.2V20a2.5 2.5 0 0 0-2.5-2H3.7a1.2 1.2 0 0 1-1.2-1.2V4.2Z" />
          {/* Right page */}
          <path d="M21.5 4.2A1.2 1.2 0 0 0 20.3 3H16a3.2 3.2 0 0 0-3.2 3.2V20a2.5 2.5 0 0 1 2.5-2h5a1.2 1.2 0 0 0 1.2-1.2V4.2Z" />
        </svg>
      );
    case "petugas":
      return (
        <svg {...baseProps} fill="currentColor">
          {/* Primary person head & body */}
          <circle cx="9" cy="7" r="3.6" />
          <path d="M2.2 19.5c0-3.2 3-5.3 6.8-5.3s6.8 2.1 6.8 5.3v1a.8.8 0 0 1-.8.8H3a.8.8 0 0 1-.8-.8v-1Z" />
          {/* Secondary person head & body */}
          <circle cx="16.5" cy="7.5" r="2.8" />
          <path d="M17.2 14.3c2.7.5 4.6 2.3 4.6 5.1v1.1a.8.8 0 0 1-.8.8h-3.6v-1.8c0-2-.7-3.7-2-4.9.6-.2 1.2-.3 1.8-.3Z" />
        </svg>
      );
    case "pengaturan":
      return (
        <svg {...baseProps} fill="currentColor">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M11.6 2h.8a2 2 0 0 1 2 1.7l.1.7a1.8 1.8 0 0 0 2.5 1.1l.6-.3a2 2 0 0 1 2.6.8l.4.7a2 2 0 0 1-.6 2.6l-.5.4a1.8 1.8 0 0 0 0 2.6l.5.4a2 2 0 0 1 .6 2.6l-.4.7a2 2 0 0 1-2.6.8l-.6-.3a1.8 1.8 0 0 0-2.5 1.1l-.1.7a2 2 0 0 1-2 1.7h-.8a2 2 0 0 1-2-1.7l-.1-.7a1.8 1.8 0 0 0-2.5-1.1l-.6.3a2 2 0 0 1-2.6-.8l-.4-.7a2 2 0 0 1 .6-2.6l.5-.4a1.8 1.8 0 0 0 0-2.6l-.5-.4a2 2 0 0 1-.6-2.6l.4-.7a2 2 0 0 1 2.6-.8l.6.3a1.8 1.8 0 0 0 2.5-1.1l.1-.7a2 2 0 0 1 2-1.7ZM12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Z"
          />
        </svg>
      );
  }
}

const NAV_ITEMS: Array<{ href: string; label: string; mobileLabel?: string; icon: NavIconName; mobileIcon?: NavIconName }> = [
  { href: "/dashboard", label: "Dashboard", mobileLabel: "Beranda", icon: "dashboard", mobileIcon: "home" },
  { href: "/penitipan", label: "Penitipan", mobileLabel: "Titipan", icon: "penitipan", mobileIcon: "penitipan" },
  { href: "/laporan", label: "Laporan Barang", mobileLabel: "Laporan", icon: "laporan", mobileIcon: "laporan" },
  { href: "/cctv", label: "CCTV", mobileLabel: "CCTV", icon: "cctv", mobileIcon: "cctv" },
  { href: "/mutasi", label: "Buku Mutasi", mobileLabel: "Mutasi", icon: "mutasi", mobileIcon: "mutasi" },
  { href: "/petugas", label: "Petugas & Shift", icon: "petugas" },
  { href: "/pengaturan", label: "Pengaturan", icon: "pengaturan" },
];

export function DashboardShell({
  title,
  subtitle = "UIN SAIZU Purwokerto · Rabu, 19 November 2026",
  headerRight,
  children,
}: {
  title: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<{ fullName?: string; postName?: string } | null>(null);

  useEffect(() => {
    setCollapsed(localStorage.getItem("sentinel_sidebar_collapsed") === "true");
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setUser(getStoredUser());
    apiFetch<Record<string, unknown>>("/auth/me")
      .then((verifiedUser) => {
        setAuthSession(token, verifiedUser);
        setUser(verifiedUser as { fullName?: string; postName?: string });
        setAuthReady(true);
      })
      .catch(() => {
        clearAuthSession();
        router.replace("/login");
      });
  }, [router]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sentinel_sidebar_collapsed", String(next));
      return next;
    });
  };

  const handleLogout = async () => {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    clearAuthSession();
    router.push("/login");
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center sentinel-page-bg text-[var(--text-secondary)] text-sm">
        Memverifikasi sesi petugas...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex sentinel-page-bg text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col justify-between shrink-0 z-30 sentinel-sidebar-bg text-slate-100 border-r border-slate-800/70 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          collapsed ? "w-20" : "w-60"
        }`}
      >
        <div className="p-4 space-y-6">
          {/* Brand */}
          <div className={`flex items-start gap-2 ${collapsed ? "justify-center" : "justify-between"}`}>
            {!collapsed && (
              <div>
                <p className="text-lg font-bold tracking-wide text-slate-100 leading-none">SENTINEL</p>
                <p className="text-[10px] font-semibold text-sky-400 tracking-wider mt-1">
                  UIN SAIZU · PELAYANAN SATPAM
                </p>
              </div>
            )}
            <button
              onClick={toggleCollapsed}
              className="relative group p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-sky-400 transition-colors"
              aria-label={collapsed ? "Buka Menu Sidebar" : "Ciutkan Menu Sidebar"}
              title={collapsed ? "Buka Menu Sidebar" : "Ciutkan Menu Sidebar"}
            >
              <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? "rotate-180" : ""}`} />
              {collapsed && (
                <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-medium whitespace-nowrap border border-slate-700/80 shadow-lg opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50">
                  Buka Menu
                </span>
              )}
            </button>
          </div>

          {/* Menu */}
          <div className="space-y-1.5">
            {!collapsed && (
              <p className="px-2.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase mb-2">
                Menu Utama
              </p>
            )}
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={`relative group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                    collapsed ? "justify-center" : ""
                  } ${
                    active
                      ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-600/25"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white hover:translate-x-0.5"
                  }`}
                >
                  <SidebarIcon
                    name={item.icon}
                    active={active}
                    className={`w-4 h-4 shrink-0 transition-all ${
                      active ? "text-white" : "text-slate-300 group-hover:text-sky-300"
                    }`}
                  />
                  {!collapsed && <span>{item.label}</span>}
                  {collapsed && (
                    <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-medium whitespace-nowrap border border-slate-700/80 shadow-lg opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bottom Profile & Logout */}
        <div className="p-4 space-y-3 border-t border-slate-800/80">
          {!collapsed && (
            <div className="px-1">
              <p className="text-xs font-semibold text-slate-100">{user?.fullName || "Petugas jaga"}</p>
              <p className="text-[11px] text-slate-400 truncate">{user?.postName || "Pos keamanan utama"}</p>
            </div>
          )}

          <button
            onClick={handleLogout}
            title={collapsed ? "Keluar akun" : undefined}
            className="relative group w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            {!collapsed && <span>Keluar akun</span>}
            {collapsed && (
              <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-medium whitespace-nowrap border border-slate-700/80 shadow-lg opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 z-50">
                Keluar akun
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 md:pb-6">
        {/* Top Header */}
        <header className="px-4 sm:px-7 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)]/60">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">{title}</h1>
            <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{subtitle}</p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {headerRight ?? (
              <div className="hidden sm:block text-right mr-1">
                <p className="text-xs font-semibold text-[var(--text-primary)]">{user?.postName || "Pos keamanan utama"}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">{user?.fullName || "Petugas jaga"}</p>
              </div>
            )}
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium sentinel-card hover:bg-[var(--bg-elevated)] transition-colors"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-sky-400" />
                  <span>Mode Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-600" />
                  <span>Mode Gelap</span>
                </>
              )}
            </button>
          </div>
        </header>

        <main key={pathname} className="sentinel-fade-up flex-1 px-4 sm:px-7 py-5 space-y-5">{children}</main>
      </div>

      {/* Mobile Bottom Navigation (matches 04 Mobile) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur-md px-2 py-1.5 flex items-center justify-around">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium ${
                active ? "bg-blue-600/15 text-blue-500 font-semibold" : "text-[var(--text-secondary)]"
              }`}
            >
              <SidebarIcon
                name={item.mobileIcon || item.icon}
                active={active}
                className="w-4 h-4 transition-all"
              />
              <span>{item.mobileLabel || item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
