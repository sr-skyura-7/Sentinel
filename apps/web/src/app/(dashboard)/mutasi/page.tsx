"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Check, Download, FileSpreadsheet, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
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

interface PosInventoryItem {
  id: number;
  name: string;
  readyUnits?: number;
  totalUnits?: number;
  status: string;
  tone: "emerald" | "amber" | "rose" | "sky";
}

export default function MutasiPage() {
  const { toast } = useToast();
  const [logs, setLogs] = useState<MutationLog[]>([]);
  const [inventory, setInventory] = useState<PosInventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [logSearch, setLogSearch] = useState("");
  const [shiftModal, setShiftModal] = useState(false);
  const [exportModal, setExportModal] = useState(false);
  const [deleteInv, setDeleteInv] = useState<PosInventoryItem | null>(null);
  const [form, setForm] = useState({ shiftName: "Shift 1 Pagi", badgeLabel: "Disahkan", activityTitle: "", notes: "" });

  const [invModal, setInvModal] = useState<{ open: boolean; editing: PosInventoryItem | null }>({ open: false, editing: null });
  const [detailInv, setDetailInv] = useState<PosInventoryItem | null>(null);
  const [invForm, setInvForm] = useState<{ name: string; readyUnits: number; totalUnits: number; status: string; tone: PosInventoryItem["tone"] }>({
    name: "",
    readyUnits: 1,
    totalUnits: 1,
    status: "Baik",
    tone: "emerald",
  });

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await apiFetch<{ logs: MutationLog[]; inventory?: PosInventoryItem[] }>("/mutasi");
      setLogs(res.logs);
      if (res.inventory) setInventory(res.inventory);
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    } finally {
      setLoading(false);
      setRefreshing(false);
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

  const openCreateInventory = () => {
    setInvForm({ name: "", readyUnits: 1, totalUnits: 1, status: "Baik", tone: "emerald" });
    setInvModal({ open: true, editing: null });
  };

  const openEditInventory = (item: PosInventoryItem) => {
    setInvForm({
      name: item.name,
      readyUnits: item.readyUnits ?? 1,
      totalUnits: item.totalUnits ?? 1,
      status: item.status,
      tone: item.tone,
    });
    setInvModal({ open: true, editing: item });
  };

  const handleSaveInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (invModal.editing) {
        await apiFetch(`/mutasi/inventory/${invModal.editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(invForm),
        });
        toast("Perlengkapan pos diperbarui");
      } else {
        await apiFetch("/mutasi/inventory", {
          method: "POST",
          body: JSON.stringify(invForm),
        });
        toast("Perlengkapan pos ditambahkan");
      }
      setInvModal({ open: false, editing: null });
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const handleDeleteInventory = async () => {
    if (!deleteInv) return;
    try {
      await apiFetch(`/mutasi/inventory/${deleteInv.id}`, { method: "DELETE" });
      toast("Perlengkapan pos dihapus");
      setDeleteInv(null);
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
          <p className="text-sm font-semibold">Pos Utama UIN SAIZU · Situasi Terpantau Kondusif</p>
        </div>
        <button onClick={() => setShiftModal(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white">
          <Pencil className="w-3.5 h-3.5" /> Catat Serah Terima Shift
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Timeline */}
        <div className="lg:col-span-8 sentinel-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">Timeline Jurnal Mutasi Harian</h2>
              <p className="text-xs text-[var(--text-secondary)]">Catatan kronologis kejadian pos, patroli, dan pengesahan serah terima shift</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Cari mutasi..."
                  className="sentinel-input rounded-xl pl-8 pr-3 py-1.5 text-xs w-40 sm:w-48"
                />
              </div>
              <button
                type="button"
                onClick={() => loadData(true)}
                disabled={refreshing}
                aria-label="Muat ulang buku mutasi"
                className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold sentinel-card hover:bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] active:scale-[0.97] transition-all disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-sky-700 dark:text-sky-400 transition-transform duration-300 group-hover:rotate-45 ${refreshing ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Segarkan</span>
              </button>
            </div>
          </div>
          <div className="space-y-3">
            {loading ? (
              [0, 1, 2].map((idx) => (
                <div key={idx} className="rounded-xl p-4 bg-[var(--bg-elevated)]/70 border border-[var(--border-subtle)] space-y-2">
                  <div className="h-3 w-1/3 rounded sentinel-skeleton" />
                  <div className="h-4 w-2/3 rounded sentinel-skeleton" />
                  <div className="h-3 w-1/2 rounded sentinel-skeleton" />
                </div>
              ))
            ) : logs.filter((l) => !logSearch.trim() || `${l.shiftName} ${l.activityTitle} ${l.notes ?? ""}`.toLowerCase().includes(logSearch.toLowerCase())).length === 0 ? (
              <div className="rounded-xl p-6 text-center bg-[var(--bg-elevated)]/50 border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                Belum ada entri mutasi yang sesuai.
              </div>
            ) : (
              logs
                .filter((l) => !logSearch.trim() || `${l.shiftName} ${l.activityTitle} ${l.notes ?? ""}`.toLowerCase().includes(logSearch.toLowerCase()))
                .map((log, idx) => (
                  <div
                    key={log.id}
                    style={{ animationDelay: `${idx * 60}ms` }}
                    className="sentinel-card-interactive sentinel-fade-up rounded-xl p-4 bg-[var(--bg-elevated)]/70 border border-[var(--border-subtle)] hover:border-sky-500/40 transition-all space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                        {new Date(log.loggedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB · {log.shiftName}
                      </span>
                      <StatusBadge label={log.badgeLabel} tone={log.badgeLabel.includes("Patroli") || log.badgeLabel.includes("Disahkan") ? "emerald" : "violet"} />
                    </div>
                    <p className="text-sm font-bold">{log.activityTitle}</p>
                    {log.notes && <p className="text-xs text-[var(--text-secondary)]">{log.notes}</p>}
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Ringkasan Perlengkapan Pos & Ekspor */}
        <div className="lg:col-span-4 sentinel-card rounded-2xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">Perlengkapan Pos & Arsip</h2>
                <p className="text-xs text-[var(--text-secondary)]">Ringkasan kesiapan alat & ekspor laporan</p>
              </div>
              <button
                onClick={openCreateInventory}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-blue-600 hover:bg-blue-500 text-white"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah
              </button>
            </div>
            <div className="space-y-2.5">
              {inventory.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)] py-3 text-center">Belum ada data perlengkapan pos.</p>
              ) : (
                inventory.map((inv) => (
                  <div
                    key={inv.id}
                    onClick={() => setDetailInv(inv)}
                    className="cursor-pointer rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)]/70 border border-[var(--border-subtle)] hover:border-sky-500/40 transition-colors flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-medium block truncate">{inv.name}</span>
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        {inv.readyUnits ?? 1}/{inv.totalUnits ?? 1} Unit
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <StatusBadge label={inv.status} tone={inv.tone} />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditInventory(inv);
                        }}
                        title="Edit perlengkapan"
                        className="p-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-sky-500/10 text-sky-700 dark:text-sky-400"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteInv(inv);
                        }}
                        title="Hapus perlengkapan"
                        className="p-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-rose-500/10 text-rose-700 dark:text-rose-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button onClick={exportCsv} className="py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white inline-flex items-center justify-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4" /> Ekspor CSV
            </button>
            <button onClick={() => setExportModal(true)} className="py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-strong)] inline-flex items-center justify-center gap-1.5">
              <Download className="w-4 h-4" /> Cetak PDF
            </button>
          </div>
        </div>
      </div>

      {/* Modal Serah Terima Shift */}
      <Modal
        open={shiftModal}
        onClose={() => setShiftModal(false)}
        maxWidth="max-w-[680px]"
        title="Catat Serah Terima Shift Jaga (Buku Mutasi)"
        subtitle="Pergantian regu satpam, verifikasi inventaris pos dinas, dan catatan situasi keamanan."
      >
        <form onSubmit={handleAddLog} className="space-y-4">
          {/* Shift transition banner */}
          <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <span className="text-[var(--text-primary)]">Shift Sebelumnya</span>
            <span className="text-cyan-600 dark:text-cyan-400 font-bold tracking-wide">➔ SERAH TERIMA DINAS ➔</span>
            <span className="text-emerald-600 dark:text-emerald-400">{form.shiftName || "Shift Penerima"}</span>
          </div>

          {/* Operational summary */}
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">Inventaris Pos Jaga</p>
              <p className="font-semibold text-[var(--text-primary)]">
                {inventory.length} Jenis Perlengkapan ({inventory.filter((i) => i.tone === "emerald").length} Siap ✓)
              </p>
            </div>
            <div className="rounded-lg p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">Total Jurnal Mutasi</p>
              <p className="font-semibold text-[var(--text-primary)]">{logs.length} Entri Tercatat di Pos</p>
            </div>
          </div>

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
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Situasi Keamanan / Catatan Khusus Danru</label>
            <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Kondisi pos, kelengkapan HT & kunci, serta catatan situasi keamanan..." className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button type="button" onClick={() => setShiftModal(false)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
            <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-[#1fa661] hover:bg-[#198f53] text-white">
              <Check className="w-3.5 h-3.5" /> Sahkan Serah Terima Shift
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Tambah / Edit Perlengkapan Pos */}
      <Modal
        open={invModal.open}
        onClose={() => setInvModal({ open: false, editing: null })}
        title={invModal.editing ? "Edit Perlengkapan Pos" : "Tambah Perlengkapan Pos"}
        subtitle="Kelola daftar inventaris dan kesiapan alat di pos satpam."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveInventory} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Perlengkapan *</label>
            <input
              required
              value={invForm.name}
              onChange={(e) => setInvForm({ ...invForm, name: e.target.value })}
              placeholder="Contoh: Monitor CCTV & NVR Pos"
              className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Unit Siap *</label>
              <input
                type="number"
                required
                min={0}
                max={invForm.totalUnits}
                value={invForm.readyUnits}
                onChange={(e) => setInvForm({ ...invForm, readyUnits: Number(e.target.value) })}
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Total Unit *</label>
              <input
                type="number"
                required
                min={1}
                value={invForm.totalUnits}
                onChange={(e) => {
                  const nextTotal = Math.max(1, Number(e.target.value));
                  setInvForm({
                    ...invForm,
                    totalUnits: nextTotal,
                    readyUnits: Math.min(invForm.readyUnits, nextTotal),
                  });
                }}
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Status / Keterangan *</label>
              <input
                required
                value={invForm.status}
                onChange={(e) => setInvForm({ ...invForm, status: e.target.value })}
                placeholder="Contoh: Baik, Online, Perlu Cek"
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Indikator Warna</label>
              <select
                value={invForm.tone}
                onChange={(e) => setInvForm({ ...invForm, tone: e.target.value as PosInventoryItem["tone"] })}
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="emerald">Hijau (Baik / Siap)</option>
                <option value="amber">Kuning (Perlu Perhatian)</option>
                <option value="rose">Merah (Rusak / Kurang)</option>
                <option value="sky">Biru (Info)</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setInvModal({ open: false, editing: null })} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white">Simpan Perlengkapan</button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail Perlengkapan Pos */}
      <Modal
        open={!!detailInv}
        onClose={() => setDetailInv(null)}
        title="Detail Perlengkapan Pos"
        subtitle={detailInv?.name}
        maxWidth="max-w-md"
      >
        {detailInv && (
          <div className="space-y-4 text-xs">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Nama Perlengkapan</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailInv.name}
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Unit Siap / Total Unit</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailInv.readyUnits ?? 1} / {detailInv.totalUnits ?? 1} Unit
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Status Kesiapan</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <StatusBadge label={detailInv.status} tone={detailInv.tone} />
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
              <button
                onClick={() => {
                  const target = detailInv;
                  setDetailInv(null);
                  setDeleteInv(target);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-rose-700 dark:text-rose-400 border border-rose-500/30"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus
              </button>
              <button
                onClick={() => {
                  const target = detailInv;
                  setDetailInv(null);
                  openEditInventory(target);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl font-semibold bg-blue-600 text-white"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit Perlengkapan
              </button>
            </div>
          </div>
        )}
      </Modal>
      {/* Modal Ekspor Mutasi Bulanan */}
      <Modal
        open={exportModal}
        onClose={() => setExportModal(false)}
        maxWidth="max-w-[600px]"
        title="Ekspor Laporan Mutasi Bulanan"
        subtitle="Unduh arsip resmi jurnal mutasi shift, penitipan barang, dan BAST untuk pimpinan."
      >
        <div className="space-y-4 text-xs">
          <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-2.5">
            <div className="grid grid-cols-[130px_1fr] gap-2">
              <span className="text-[var(--text-secondary)]">Periode Laporan</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" })}
              </span>
            </div>
            <div className="grid grid-cols-[130px_1fr] gap-2">
              <span className="text-[var(--text-secondary)]">Format Berkas</span>
              <span className="font-medium text-[var(--text-primary)]">PDF Resmi (Cetak Jurnal Mutasi &amp; Inventaris Pos)</span>
            </div>
            <div className="grid grid-cols-[130px_1fr] gap-2">
              <span className="text-[var(--text-secondary)]">Cakupan Data</span>
              <span className="text-[var(--text-primary)]">Semua Shift (Pagi, Siang, Malam) · Pos Utama &amp; Gerbang</span>
            </div>
          </div>

          <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2.5 text-[11px] font-semibold text-sky-700 dark:text-sky-400">
            Total data siap ekspor: {logs.length} Entri Mutasi · {inventory.length} Perlengkapan Pos
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setExportModal(false)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                setExportModal(false);
                setTimeout(() => window.print(), 150);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
            >
              <Download className="w-3.5 h-3.5" /> Unduh Laporan (.PDF)
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal Konfirmasi Hapus Perlengkapan */}
      <Modal
        open={!!deleteInv}
        onClose={() => setDeleteInv(null)}
        maxWidth="max-w-md"
        title="Hapus Perlengkapan Pos?"
        subtitle="Tindakan ini akan menghapus entri perlengkapan dari daftar inventaris pos."
      >
        {deleteInv && (
          <div className="space-y-4">
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-rose-700 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              KONFIRMASI AKSI DESTRUKTIF
            </div>
            <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs">
              <p className="font-bold text-[var(--text-primary)]">{deleteInv.name}</p>
              <p className="text-[var(--text-secondary)]">
                Unit Siap: {deleteInv.readyUnits ?? 1} / {deleteInv.totalUnits ?? 1} · Status: {deleteInv.status}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteInv(null)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">
                Batal
              </button>
              <button type="button" onClick={handleDeleteInventory} className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white">
                Ya, Hapus Data
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
