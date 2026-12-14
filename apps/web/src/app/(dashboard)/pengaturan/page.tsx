"use client";

import React, { useEffect, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useToast } from "@/components/ToastProvider";

interface SettingsPayload {
  institutionName: string;
  activePostsLabel: string;
  ticketFormat: string;
  autoArchiveOver7Days: boolean;
  cctvModeLabel: string;
  autoDetectOfflineCamera: boolean;
  shiftHours: string;
  autoMatchNotifyThreshold: boolean;
  lastSavedBy?: string;
}

const DEFAULT_SETTINGS: SettingsPayload = {
  institutionName: "UIN Prof. K.H. Saifuddin Zuhri Purwokerto",
  activePostsLabel: "Pos Gerbang Utama · Pos Gerbang Barat · Pos Rektorat",
  ticketFormat: "TKT-YYYY-XXX | BAST-YYYY-XXX",
  autoArchiveOver7Days: true,
  cctvModeLabel: "Simulasi Live 1080P (Siap Integrasi RTSP)",
  autoDetectOfflineCamera: true,
  shiftHours: "Pagi (07–15) · Siang (15–23) · Malam (23–07)",
  autoMatchNotifyThreshold: true,
};

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="rounded-xl p-3.5 bg-[var(--bg-elevated)]/60 border border-[var(--border-subtle)] flex items-center justify-between gap-4">
      <div>
        <p className="text-xs font-bold">{title}</p>
        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${checked ? "bg-blue-600" : "bg-slate-600"}`}
        aria-label={title}
      >
        <div className={`w-5 h-5 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  );
}

export default function PengaturanPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<SettingsPayload>(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<SettingsPayload>("/settings")
      .then((res) => {
        if (res && res.institutionName) setSettings(res);
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await apiFetch<SettingsPayload>("/settings", { method: "PUT", body: JSON.stringify(settings) });
      setSettings(saved);
      toast("Pengaturan sistem disimpan");
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title="Pengaturan sistem">
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="sentinel-card rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold">Identitas Kampus & Aturan Pos</h2>
            <p className="text-xs text-[var(--text-secondary)]">Pengaturan dasar instansi, pos jaga, dan format tiket</p>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Nama Instansi / Kampus</label>
              <input value={settings.institutionName} onChange={(e) => setSettings({ ...settings, institutionName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-xs font-medium" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Pos Jaga Aktif</label>
              <input value={settings.activePostsLabel} onChange={(e) => setSettings({ ...settings, activePostsLabel: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-xs font-medium" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Format Nomor Tiket & BAST</label>
              <input value={settings.ticketFormat} onChange={(e) => setSettings({ ...settings, ticketFormat: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-xs font-medium" />
            </div>
            <ToggleRow
              title="Auto-Arsip Penitipan > 7 Hari"
              description="Tandai barang lewat batas waktu untuk tindak lanjut petugas"
              checked={settings.autoArchiveOver7Days}
              onChange={(v) => setSettings({ ...settings, autoArchiveOver7Days: v })}
            />
          </div>
        </div>

        <div className="sentinel-card rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold">Operasional Shift & CCTV Simulasi</h2>
            <p className="text-xs text-[var(--text-secondary)]">Konfigurasi pembagian jam shift dan mode pemantauan</p>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Pembagian Jam 3 Shift</label>
              <input value={settings.shiftHours} onChange={(e) => setSettings({ ...settings, shiftHours: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-xs font-medium" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Mode Stream CCTV</label>
              <input value={settings.cctvModeLabel} onChange={(e) => setSettings({ ...settings, cctvModeLabel: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-xs font-medium" />
            </div>
            <ToggleRow
              title="Deteksi Kamera Offline Otomatis"
              description="Tampilkan peringatan jika kamera berstatus OFFLINE"
              checked={settings.autoDetectOfflineCamera}
              onChange={(v) => setSettings({ ...settings, autoDetectOfflineCamera: v })}
            />
            <ToggleRow
              title="Notifikasi Auto-Match Barang"
              description="Saran kecocokan otomatis antara laporan hilang dan temuan"
              checked={settings.autoMatchNotifyThreshold}
              onChange={(v) => setSettings({ ...settings, autoMatchNotifyThreshold: v })}
            />
          </div>
        </div>
      </div>

      <div className="sentinel-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[var(--text-secondary)]">
          Terakhir disimpan oleh: <strong>{settings.lastSavedBy || "Budi Santoso"}</strong>
        </p>
        <div className="flex items-center gap-2.5">
          <button onClick={() => setSettings(DEFAULT_SETTINGS)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">
            <RotateCcw className="w-3.5 h-3.5" /> Reset ke Default
          </button>
          <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-60">
            <Check className="w-3.5 h-3.5" /> {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      </div>
    </DashboardShell>
  );
}
