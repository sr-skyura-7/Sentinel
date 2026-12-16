"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Pencil, Plus, RefreshCw, Search, ShieldCheck, Trash2 } from "lucide-react";
import { apiFetch, getStoredUser } from "@/lib/api";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal, StatusBadge } from "@/components/ui/Primitives";
import { useToast } from "@/components/ToastProvider";

interface Officer {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: "KOMANDAN" | "SATPAM";
  squadName: string;
  postName: string;
  status: "AKTIF" | "CUTI";
}

const ROLE_LABEL: Record<string, string> = {
  KOMANDAN: "Komandan Satpam",
  SATPAM: "Petugas Jaga",
};

const SHIFT_OPTIONS = [
  "Shift Pagi (07:00–15:00)",
  "Shift Siang (15:00–23:00)",
  "Shift Malam (23:00–07:00)",
];

const LEGACY_SHIFT_MAP: Record<string, string> = {
  "Regu Alpha": "Shift Pagi (07:00–15:00)",
  "Regu Bravo": "Shift Siang (15:00–23:00)",
  "Regu Charlie": "Shift Malam (23:00–07:00)",
};

const formatShiftLabel = (value: string) => LEGACY_SHIFT_MAP[value] || value;

function getWeeklyShifts(officer: Officer): string[] {
  if (officer.status === "CUTI") {
    return ["Cuti", "Cuti", "Cuti", "Cuti", "Cuti", "Cuti"];
  }
  const shift = formatShiftLabel(officer.squadName);
  if (shift.startsWith("Shift Siang")) {
    return ["Siang (15–23)", "Siang (15–23)", "Malam (23–07)", "Malam (23–07)", "Libur", "Pagi (07–15)"];
  }
  if (shift.startsWith("Shift Malam")) {
    return ["Malam (23–07)", "Libur", "Pagi (07–15)", "Pagi (07–15)", "Siang (15–23)", "Siang (15–23)"];
  }
  return ["Pagi (07–15)", "Pagi (07–15)", "Siang (15–23)", "Siang (15–23)", "Malam (23–07)", "Libur"];
}

export default function PetugasPage() {
  const { toast } = useToast();
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("ALL");
  const [modal, setModal] = useState<{ open: boolean; editing: Officer | null }>({ open: false, editing: null });
  const [deleteOfficer, setDeleteOfficer] = useState<Officer | null>(null);
  const [isKomandan, setIsKomandan] = useState(false);
  const [form, setForm] = useState({
    employeeCode: "",
    fullName: "",
    email: "",
    phone: "",
    role: "SATPAM",
    squadName: "Shift Pagi (07:00–15:00)",
    postName: "Pos Gerbang Utama",
    status: "AKTIF",
    password: "",
  });

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await apiFetch<{ officers: Officer[] }>("/petugas");
      setOfficers(res.officers);
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    const user = getStoredUser<{ role?: string }>();
    setIsKomandan(user?.role === "KOMANDAN");
    loadData();
  }, [loadData]);

  const filtered = officers.filter((o) => {
    const matchRole = filter === "ALL" || o.role === filter;
    const q = search.trim().toLowerCase();
    const matchQuery = !q || `${o.fullName} ${o.employeeCode} ${o.postName} ${o.email}`.toLowerCase().includes(q);
    return matchRole && matchQuery;
  });

  const openCreate = () => {
    setForm({ employeeCode: "", fullName: "", email: "", phone: "", role: "SATPAM", squadName: "Shift Pagi (07:00–15:00)", postName: "Pos Gerbang Utama", status: "AKTIF", password: "" });
    setModal({ open: true, editing: null });
  };

  const openEdit = (o: Officer) => {
    setForm({ employeeCode: o.employeeCode, fullName: o.fullName, email: o.email, phone: o.phone ?? "", role: o.role, squadName: formatShiftLabel(o.squadName), postName: o.postName, status: o.status, password: "" });
    setModal({ open: true, editing: o });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (modal.editing) {
        await apiFetch(`/petugas/${modal.editing.id}`, { method: "PATCH", body: JSON.stringify(form) });
        toast(`Profil ${form.fullName} diperbarui`);
      } else {
        await apiFetch("/petugas", { method: "POST", body: JSON.stringify(form) });
        toast(`Petugas ${form.fullName} ditambahkan`);
      }
      setModal({ open: false, editing: null });
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteOfficer) return;
    try {
      await apiFetch(`/petugas/${deleteOfficer.id}`, { method: "DELETE" });
      toast(`Petugas ${deleteOfficer.fullName} dihapus`, { kind: "info" });
      setDeleteOfficer(null);
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <DashboardShell title="Manajemen petugas & shift">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "ALL", label: `Semua (${officers.length})` },
            { key: "KOMANDAN", label: "Komandan Satpam" },
            { key: "SATPAM", label: "Petugas Jaga" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filter === tab.key ? "bg-blue-600 text-white" : "sentinel-card text-[var(--text-secondary)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau NRP..."
              className="sentinel-input rounded-xl pl-8 pr-3 py-1.5 text-xs w-44"
            />
          </div>
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            aria-label="Muat ulang daftar petugas"
            className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold sentinel-card hover:bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] active:scale-[0.97] transition-all disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-sky-700 dark:text-sky-400 transition-transform duration-300 group-hover:rotate-45 ${refreshing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Segarkan</span>
          </button>
          {isKomandan && (
            <button onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white active:scale-[0.98] transition-all">
              <Plus className="w-4 h-4" /> Tambah Petugas Baru
            </button>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          [0, 1, 2, 3].map((idx) => (
            <div key={idx} className="sentinel-card rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <div className="w-10 h-10 rounded-full sentinel-skeleton" />
                <div className="w-14 h-5 rounded-full sentinel-skeleton" />
              </div>
              <div className="h-4 w-3/4 rounded sentinel-skeleton" />
              <div className="h-3 w-1/2 rounded sentinel-skeleton" />
              <div className="h-3 w-2/3 rounded sentinel-skeleton" />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="sm:col-span-2 xl:col-span-4 sentinel-card rounded-2xl p-8 text-center space-y-1.5">
            <p className="text-sm font-bold text-[var(--text-primary)]">Petugas tidak ditemukan</p>
            <p className="text-xs text-[var(--text-secondary)]">Tidak ada petugas yang cocok dengan filter atau pencarian saat ini.</p>
          </div>
        ) : (
          filtered.map((o, idx) => (
            <div
              key={o.id}
              style={{ animationDelay: `${idx * 60}ms` }}
              className="sentinel-card sentinel-card-interactive sentinel-fade-up rounded-2xl p-4 space-y-4 flex flex-col justify-between"
            >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-xs font-bold text-sky-700 dark:text-sky-400">
                  {initials(o.fullName)}
                </div>
                <StatusBadge label={o.status === "AKTIF" ? "Aktif" : "Cuti"} tone={o.status === "AKTIF" ? "emerald" : "amber"} />
              </div>
              <div>
                <h3 className="text-sm font-bold">{o.fullName}</h3>
                <p className="text-xs font-medium text-sky-700 dark:text-sky-400">{ROLE_LABEL[o.role]} · {o.employeeCode}</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                  {formatShiftLabel(o.squadName)} · {o.postName}
                  <br />
                  {o.email}
                </p>
              </div>
            </div>

            {isKomandan && (
              <div className="flex gap-2">
                <button onClick={() => openEdit(o)} className="flex-1 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] hover:bg-blue-600/20 border border-[var(--border-subtle)] inline-flex items-center justify-center gap-1.5">
                  <Pencil className="w-3.5 h-3.5" /> Edit Profil
                </button>
                <button onClick={() => setDeleteOfficer(o)} className="px-2.5 py-2 rounded-xl text-xs text-rose-700 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/10" aria-label="Hapus petugas">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
          ))
        )}
      </div>

      <div className="sentinel-card rounded-2xl p-5 space-y-4 overflow-x-auto">
        <h2 className="text-base font-bold">Matriks Jadwal Shift Satpam per Pos (Minggu Berjalan)</h2>
        <table className="w-full text-left text-xs min-w-[680px]">
          <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
            <tr>
              <th className="py-2.5 pr-4">POS JAGA & PENANGGUNG JAWAB</th>
              {["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU"].map((d) => (
                <th key={d} className="py-2.5 px-2 text-center">{d}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {officers.map((o) => (
              <tr key={o.id}>
                <td className="py-3 pr-4 font-semibold">{o.postName} (PJ: {o.fullName})</td>
                {getWeeklyShifts(o).map((shift, idx) => (
                  <td key={idx} className="py-3 px-2 text-center">
                    <StatusBadge
                      label={shift}
                      tone={
                        shift.startsWith("Pagi")
                          ? "sky"
                          : shift.startsWith("Siang")
                            ? "emerald"
                            : shift.startsWith("Malam")
                              ? "violet"
                              : shift === "Cuti"
                                ? "amber"
                                : "slate"
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        maxWidth="max-w-[680px]"
        title={modal.editing ? `Edit Petugas & Hak Akses · ${modal.editing.fullName}` : "Tambah / Edit Petugas & Hak Akses"}
        subtitle="Atur profil petugas keamanan, regu shift, dan peran otorisasi (RBAC)."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">NRP / ID *</label>
              <input required disabled={!!modal.editing} value={form.employeeCode} onChange={(e) => setForm({ ...form, employeeCode: e.target.value })} placeholder="NRP 0225" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Lengkap *</label>
              <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Email *</label>
              <input required type="email" disabled={!!modal.editing} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Peran</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option value="KOMANDAN">Komandan Satpam</option>
                <option value="SATPAM">Petugas Jaga</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Shift Jaga</label>
              <select value={form.squadName} onChange={(e) => setForm({ ...form, squadName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                {SHIFT_OPTIONS.map((shift) => (
                  <option key={shift} value={shift}>{shift}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Pos Jaga</label>
              <input value={form.postName} onChange={(e) => setForm({ ...form, postName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Status Petugas</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option value="AKTIF">Aktif</option>
                <option value="CUTI">Cuti</option>
              </select>
            </div>
            {!modal.editing && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Kata Sandi Login *</label>
                <input required type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Minimal 6 karakter" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
              </div>
            )}
          </div>

          <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-sky-700 dark:text-sky-400">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Hak Akses RBAC:</span>{" "}
              {form.role === "KOMANDAN"
                ? "Komandan Satpam — Akses penuh: BAST, Shift, Hapus/Arsip, Manajemen Petugas, & Pengaturan."
                : "Petugas Jaga — Akses operasional pos: Penitipan, QR Tiket, Laporan Barang, & Buku Mutasi."}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModal({ open: false, editing: null })} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white">Simpan Petugas</button>
          </div>
        </form>
      </Modal>

      {/* Modal Konfirmasi Hapus & Arsip */}
      <Modal
        open={!!deleteOfficer}
        onClose={() => setDeleteOfficer(null)}
        maxWidth="max-w-md"
        title="Hapus / Arsipkan Data Terpilih?"
        subtitle="Tindakan ini akan memindahkan entri ke arsip audit dan tidak dapat dibatalkan oleh petugas reguler."
      >
        {deleteOfficer && (
          <div className="space-y-4">
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-rose-700 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              KONFIRMASI AKSI DESTRUKTIF
            </div>
            <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs space-y-1">
              <p className="font-bold text-[var(--text-primary)]">{deleteOfficer.fullName} ({deleteOfficer.employeeCode})</p>
              <p className="text-[var(--text-secondary)]">
                {ROLE_LABEL[deleteOfficer.role]} · {deleteOfficer.postName} · {formatShiftLabel(deleteOfficer.squadName)}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteOfficer(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
              >
                Ya, Hapus Data
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
