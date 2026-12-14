"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, FileSpreadsheet, Pencil } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal, StatusBadge } from "@/components/ui/Primitives";
import { useToast } from "@/components/ToastProvider";

interface MutationLog {
  id: number;
  shiftName: string;
  badgeLabel: string;
  activityTitle: string;
  notes: string | null;
  officerName: string;
  loggedAt: string;
}

const STATIC_INVENTORY = [
  { name: "HT Motorola CP1660 (4/4 Unit)", status: "Baik", tone: "emerald" as const },
  { name: "Senter Taktis LED (3/3 Unit)", status: "Baik", tone: "emerald" as const },
  { name: "Bodycam Satpam (1/2 Siap)", status: "1 Cas 18%", tone: "amber" as const },
  { name: "Kunci Gerbang & Master (6/6)", status: "Lengkap", tone: "emerald" as const },
  { name: "Buku Tamu & Stempel Pos", status: "Tersedia", tone: "emerald" as const },
];

export default function MutasiPage() {
  const { toast } = useToast();
  const [logs, setLogs] = useState<MutationLog[]>([]);
  const [shiftModal, setShiftModal] = useState(false);
  const [form, setForm] = useState({ shiftName: "Shift 1 Pagi", badgeLabel: "Disahkan", activityTitle: "", notes: "" });

  const loadData = useCallback(async () => {
    try {
      const res = await apiFetch<{ logs: MutationLog[] }>("/mutasi");
      setLogs(res.logs);
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/mutasi", { method: "POST", body: JSON.stringify(form) });
      toast("Catatan mutasi shift disimpan");
      setShiftModal(false);
      setForm({ shiftName: "Shift 1 Pagi", badgeLabel: "Disahkan", activityTitle: "", notes: "" });
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const exportCsv = () => {
    const header = "Waktu,Shift,Status,Judul,Petugas,Catatan\n";
    const rows = logs.map((l) => `"${l.loggedAt}","${l.shiftName}","${l.badgeLabel}","${l.activityTitle}","${l.officerName}","${l.notes ?? ""}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sentinel-buku-mutasi.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Mutasi bulanan diekspor ke CSV");
  };

  return (
    <DashboardShell title="Buku mutasi jaga">
      {/* Shift Aktif Banner */}
      <div className="sentinel-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 border-sky-500/30">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-sky-700 dark:text-sky-400">● SHIFT AKTIF: SHIFT PAGI (07:00 – 15:00 WIB)</p>
          <p className="text-sm font-semibold">Penanggung Jawab: Budi Santoso · 4 Personel Hadir · Pos Gerbang Utama & Barat Kondusif</p>
        </div>
        <button onClick={() => setShiftModal(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white">
          <Pencil className="w-3.5 h-3.5" /> Catat Serah Terima Shift
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Timeline */}
        <div className="lg:col-span-8 sentinel-card rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold">Timeline Jurnal Mutasi Harian</h2>
            <p className="text-xs text-[var(--text-secondary)]">Catatan kronologis kejadian pos, patroli, dan pengesahan serah terima shift</p>
          </div>
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="rounded-xl p-4 bg-[var(--bg-elevated)]/70 border border-[var(--border-subtle)] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                    {new Date(log.loggedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB · {log.shiftName}
                  </span>
                  <StatusBadge label={log.badgeLabel} tone={log.badgeLabel.includes("Patroli") || log.badgeLabel.includes("Disahkan") ? "emerald" : "violet"} />
                </div>
                <p className="text-sm font-bold">{log.activityTitle}</p>
                {log.notes && <p className="text-xs text-[var(--text-secondary)]">{log.notes}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Ringkasan Perlengkapan Pos & Ekspor */}
        <div className="lg:col-span-4 sentinel-card rounded-2xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold">Perlengkapan Pos & Arsip</h2>
              <p className="text-xs text-[var(--text-secondary)]">Ringkasan kesiapan alat & ekspor laporan</p>
            </div>
            <div className="space-y-2.5">
              {STATIC_INVENTORY.map((inv) => (
                <div key={inv.name} className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)]/70 border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium">{inv.name}</span>
                  <StatusBadge label={inv.status} tone={inv.tone} />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button onClick={exportCsv} className="py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white inline-flex items-center justify-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4" /> Ekspor CSV
            </button>
            <button onClick={() => window.print()} className="py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-strong)] inline-flex items-center justify-center gap-1.5">
              <Download className="w-4 h-4" /> Cetak PDF
            </button>
          </div>
        </div>
      </div>

      {/* Modal Serah Terima Shift */}
      <Modal open={shiftModal} onClose={() => setShiftModal(false)} title="Catat Serah Terima Shift Jaga" subtitle="Tambahkan entri baru ke Buku Mutasi Jaga.">
        <form onSubmit={handleAddLog} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Shift / Area</label>
              <input value={form.shiftName} onChange={(e) => setForm({ ...form, shiftName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Status</label>
              <select value={form.badgeLabel} onChange={(e) => setForm({ ...form, badgeLabel: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option value="Disahkan">Disahkan</option>
                <option value="Patroli">Patroli</option>
                <option value="Tercatat">Tercatat</option>
                <option value="Info Shift">Info Shift</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Judul Kejadian / Serah Terima *</label>
            <input required value={form.activityTitle} onChange={(e) => setForm({ ...form, activityTitle: e.target.value })} placeholder="Serah Terima Shift Pagi → Siang" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Catatan</label>
            <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Kondisi pos dan perlengkapan..." className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShiftModal(false)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white">Simpan ke Mutasi</button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
