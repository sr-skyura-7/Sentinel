"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

export function MetricCard({
  label,
  value,
  sublabel,
  accentColor = "bg-sky-500",
  loading = false,
}: {
  label: string;
  value: string | number;
  sublabel: string;
  accentColor?: string;
  loading?: boolean;
}) {
  return (
    <div className="sentinel-card sentinel-card-interactive rounded-xl p-4 flex flex-col justify-between gap-3">
      <div>
        <p className="text-xs font-medium text-[var(--text-secondary)]">{label}</p>
        {loading ? (
          <div className="space-y-2 mt-2">
            <div className="h-8 w-16 rounded-lg sentinel-skeleton" />
            <div className="h-3.5 w-28 rounded-md sentinel-skeleton" />
          </div>
        ) : (
          <>
            <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-1 tabular-nums">
              {value}
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">{sublabel}</p>
          </>
        )}
      </div>
      <div className={`h-1 w-full rounded-full ${accentColor} opacity-90`} />
    </div>
  );
}

export function StatusBadge({
  label,
  tone = "sky",
}: {
  label: string;
  tone?: "sky" | "emerald" | "amber" | "violet" | "rose" | "slate";
}) {
  const tones: Record<string, string> = {
    sky: "bg-[var(--badge-sky-bg)] text-[var(--badge-sky-text)] border border-sky-500/30",
    emerald: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30",
    amber: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30",
    violet: "bg-violet-500/15 text-violet-800 dark:text-violet-300 border border-violet-500/30",
    rose: "bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30",
    slate: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/30",
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${tones[tone]}`}>
      {label}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-2xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="sentinel-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className={`sentinel-card sentinel-modal-in rounded-2xl w-full ${maxWidth} overflow-hidden my-auto`}>
        <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400" />
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">{title}</h3>
              {subtitle && (
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] hover:rotate-90 active:scale-90 transition-all duration-200"
              aria-label="Tutup modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
