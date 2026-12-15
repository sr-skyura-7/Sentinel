"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Camera,
  Clock,
  Eye,
  FileCheck2,
  Key,
  LayoutGrid,
  List,
  Lock,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { apiFetch, getStoredUser, getUploadUrl } from "@/lib/api";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { MetricCard, Modal, StatusBadge } from "@/components/ui/Primitives";
import { SignaturePad } from "@/components/shared/SignaturePad";
import { useToast } from "@/components/ToastProvider";

interface ReportItem {
  id: number;
  reportCode: string;
  type: "HILANG" | "TEMUAN";
  reporterName: string;
  phone: string | null;
  category: string;
  itemName: string;
  locationNote: string;
  description: string | null;
  photoLabel: string;
  status: "MENUNGGU" | "DITEMUKAN" | "DIPROSES" | "SELESAI";
  createdAt: string;
}

const TONE: Record<string, "sky" | "amber" | "violet" | "emerald"> = {
  DITEMUKAN: "sky",
  DIPROSES: "violet",
  MENUNGGU: "amber",
  SELESAI: "emerald",
};

export default function LaporanPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<ReportItem[]>([]);
  const [stats, setStats] = useState({ open: 0, found: 0, claimed: 0, avgResponseMinutes: 18 });
  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [formModal, setFormModal] = useState<{ open: boolean; editing: ReportItem | null }>({ open: false, editing: null });
  const [detailItem, setDetailItem] = useState<ReportItem | null>(null);
  const [matchResult, setMatchResult] = useState<{ source: ReportItem; matches: Array<{ candidate: ReportItem; score: number }> } | null>(null);
  const [bastItem, setBastItem] = useState<ReportItem | null>(null);
  const [bastForm, setBastForm] = useState({ recipientName: "", recipientIdNo: "" });
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isKomandan, setIsKomandan] = useState(false);

  useEffect(() => {
    setIsKomandan(getStoredUser<{ role?: string }>()?.role === "KOMANDAN");
  }, []);

  const [form, setForm] = useState({
    type: "TEMUAN",
    reporterName: "",
    phone: "",
    category: "Kunci Kendaraan",
    itemName: "",
    locationNote: "",
    description: "",
    status: "DITEMUKAN",
  });

  const loadData = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: ReportItem[]; stats: typeof stats }>(
        `/laporan?type=${typeFilter}&q=${encodeURIComponent(search)}`
      );
      setItems(res.items);
      setStats(res.stats);
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  }, [search, toast, typeFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setForm({ type: "TEMUAN", reporterName: "", phone: "", category: "Kunci Kendaraan", itemName: "", locationNote: "", description: "", status: "DITEMUKAN" });
    setPhotoFile(null);
    setFormModal({ open: true, editing: null });
  };

  const openEdit = (item: ReportItem) => {
    setForm({
      type: item.type,
      reporterName: item.reporterName,
      phone: item.phone ?? "",
      category: item.category,
      itemName: item.itemName,
      locationNote: item.locationNote,
      description: item.description ?? "",
      status: item.status,
    });
    setPhotoFile(null);
    setFormModal({ open: true, editing: item });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (formModal.editing) {
        await apiFetch(`/laporan/${formModal.editing.id}`, {
          method: "PATCH",
          body: JSON.stringify({ status: form.status }),
        });
        toast(`Status laporan ${formModal.editing.reportCode} diperbarui`);
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        if (photoFile) fd.append("photo", photoFile);
        const created = await apiFetch<ReportItem>("/laporan", { method: "POST", body: fd });
        toast(`Laporan ${created.reportCode} berhasil dibuat`);
      }
      setFormModal({ open: false, editing: null });
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const runAutoMatch = async (item: ReportItem) => {
    try {
      const res = await apiFetch<{ source: ReportItem; matches: Array<{ candidate: ReportItem; score: number }> }>(
        `/laporan/${item.id}/auto-match`
      );
      setMatchResult(res);
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const handleCreateBast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bastItem || !signatureData) {
      toast("Tanda tangan penerima wajib diisi", { kind: "error" });
      return;
    }
    try {
      const bast = await apiFetch<{ bastNumber: string }>(`/laporan/${bastItem.id}/bast`, {
        method: "POST",
        body: JSON.stringify({ ...bastForm, signatureUrl: signatureData }),
      });
      toast(`BAST ${bast.bastNumber} disahkan`);
      setBastItem(null);
      setSignatureData(null);
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const handleDelete = async (item: ReportItem) => {
    try {
      await apiFetch(`/laporan/${item.id}`, { method: "DELETE" });
      toast(`Laporan ${item.reportCode} dihapus`, { kind: "info" });
      setDetailItem(null);
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  return (
    <DashboardShell
      title="Barang hilang & ditemukan"
      headerRight={
        <button onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-sm">
          <Plus className="w-4 h-4" /> Buat laporan
        </button>
      }
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Laporan terbuka" value={String(stats.open).padStart(2, "0")} sublabel="Perlu tindak lanjut" accentColor="bg-amber-500" />
        <MetricCard label="Barang ditemukan" value={String(stats.found).padStart(2, "0")} sublabel="Bulan ini" accentColor="bg-sky-500" />
        <MetricCard label="Barang diklaim" value={String(stats.claimed).padStart(2, "0")} sublabel="Bulan ini" accentColor="bg-emerald-500" />
        <MetricCard label="Waktu respons" value={`${stats.avgResponseMinutes} mnt`} sublabel="Rata-rata" accentColor="bg-violet-500" />
      </div>

      {/* Header & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold">Daftar Laporan Barang (Hilang & Ditemukan)</h2>
          <p className="text-xs text-[var(--text-secondary)]">Data kasus kehilangan dan penemuan barang di area kampus</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari kode atau barang..." className="sentinel-input rounded-xl pl-8 pr-3 py-1.5 text-xs w-48" />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="sentinel-input rounded-xl px-2.5 py-1.5 text-xs">
            <option value="ALL">Semua</option>
            <option value="TEMUAN">Temuan</option>
            <option value="HILANG">Hilang</option>
          </select>
          <div className="inline-flex rounded-xl p-1 sentinel-card">
            <button onClick={() => setViewMode("card")} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${viewMode === "card" ? "bg-blue-600 text-white" : "text-[var(--text-secondary)]"}`}>
              <LayoutGrid className="w-3.5 h-3.5" /> Tampilan Kartu
            </button>
            <button onClick={() => setViewMode("list")} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${viewMode === "list" ? "bg-blue-600 text-white" : "text-[var(--text-secondary)]"}`}>
              <List className="w-3.5 h-3.5" /> Tampilan List
            </button>
          </div>
        </div>
      </div>

      {viewMode === "card" ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => setDetailItem(item)}
              className="sentinel-card sentinel-card-interactive cursor-pointer rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div className="relative h-28 bg-[var(--bg-thumb)] border-b border-[var(--border-subtle)] p-3 flex flex-col justify-between overflow-hidden">
                {getUploadUrl(item.photoLabel) && (
                  <img
                    src={getUploadUrl(item.photoLabel)!}
                    alt={item.itemName}
                    className="absolute inset-0 w-full h-full object-cover opacity-85"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[var(--bg-card)]/90 border border-[var(--border-subtle)]">{item.reportCode}</span>
                  <StatusBadge label={item.status} tone={TONE[item.status]} />
                </div>
                {!getUploadUrl(item.photoLabel) && (
                  <div className="relative z-10 flex flex-col items-center gap-1">
                    <div className="w-10 h-10 rounded-full bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-700 dark:text-sky-400">
                      <Key className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] text-[var(--text-secondary)] font-mono">{item.photoLabel}</span>
                  </div>
                )}
              </div>

              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold">{item.itemName}</h3>
                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{item.reporterName}</span>
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 shrink-0" /> <span>{item.phone || "-"}</span>
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-sky-700 dark:text-sky-400" /> <span className="truncate">{item.locationNote}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--text-secondary)] inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(item.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEdit(item);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-sky-500/40 text-sky-700 dark:text-sky-400 hover:bg-sky-500/10"
                    >
                      <Pencil className="w-3 h-3" /> Status
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailItem(item);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--bg-elevated)] hover:bg-blue-600/20"
                    >
                      <Eye className="w-3 h-3 text-sky-700 dark:text-sky-400" /> Detail
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="sentinel-card rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="py-3 px-4">Kode</th>
                <th className="py-3 px-4">Jenis</th>
                <th className="py-3 px-4">Barang</th>
                <th className="py-3 px-4">Pelapor</th>
                <th className="py-3 px-4">Lokasi</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--bg-elevated)]/40">
                  <td className="py-3 px-4 font-bold">{item.reportCode}</td>
                  <td className="py-3 px-4">{item.type}</td>
                  <td className="py-3 px-4">{item.itemName}</td>
                  <td className="py-3 px-4">{item.reporterName}</td>
                  <td className="py-3 px-4">{item.locationNote}</td>
                  <td className="py-3 px-4"><StatusBadge label={item.status} tone={TONE[item.status]} /></td>
                  <td className="py-3 px-4 text-right space-x-1.5">
                    <button onClick={() => setDetailItem(item)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] font-semibold">
                      <Eye className="w-3 h-3 text-sky-700 dark:text-sky-400" /> Detail
                    </button>
                    <button onClick={() => openEdit(item)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-500/40 text-sky-700 dark:text-sky-400 font-semibold">
                      <Pencil className="w-3 h-3" /> Status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Buat Laporan / Perbarui Status */}
      <Modal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, editing: null })}
        title={
          formModal.editing
            ? `Perbarui Status · ${formModal.editing.reportCode}`
            : "Buat Laporan Barang Baru"
        }
        subtitle={
          formModal.editing
            ? "Isi laporan asli bersifat permanen dan tidak dapat diubah."
            : "Catat laporan barang hilang atau temuan kampus."
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formModal.editing && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              Detail laporan asli dikunci demi integritas data. Anda hanya dapat memperbarui status penanganan laporan.
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Jenis Laporan</label>
              <select disabled={Boolean(formModal.editing)} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60">
                <option value="TEMUAN">Barang Temuan</option>
                <option value="HILANG">Barang Hilang</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Kategori</label>
              <select disabled={Boolean(formModal.editing)} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60">
                <option>Kunci Kendaraan</option>
                <option>Dompet & Identitas</option>
                <option>Kartu Identitas</option>
                <option>Elektronik / Laptop</option>
                <option>Aksesoris Pribadi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Pelapor / Penemu *</label>
              <input required disabled={Boolean(formModal.editing)} value={form.reporterName} onChange={(e) => setForm({ ...form, reporterName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">No. HP / WhatsApp</label>
              <input disabled={Boolean(formModal.editing)} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Barang *</label>
              <input required disabled={Boolean(formModal.editing)} value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Lokasi Temu / Hilang *</label>
              <input required disabled={Boolean(formModal.editing)} value={form.locationNote} onChange={(e) => setForm({ ...form, locationNote: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Kronologi / Keterangan</label>
            <textarea
              rows={2}
              disabled={Boolean(formModal.editing)}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Ciri khusus barang atau kronologi singkat kejadian..."
              className="sentinel-input w-full rounded-xl px-3 py-2 text-sm disabled:opacity-60"
            />
          </div>
          {!formModal.editing && (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Foto Barang (Opsional · JPG/PNG/WEBP, maks. 5 MB)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
                className="sentinel-input w-full rounded-xl px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-sky-700 dark:file:text-sky-400"
              />
            </div>
          )}
          {formModal.editing && (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option value="MENUNGGU">Menunggu</option>
                <option value="DITEMUKAN">Ditemukan</option>
                <option value="DIPROSES">Diproses</option>
                <option value="SELESAI">Selesai</option>
              </select>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormModal({ open: false, editing: null })} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white">Simpan Laporan</button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail (sesuai desain Figma) */}
      <Modal
        open={!!detailItem}
        onClose={() => setDetailItem(null)}
        title={`Detail Laporan Barang ${detailItem?.type === "HILANG" ? "Hilang" : "Temuan"} (${detailItem?.reportCode ?? ""})`}
        subtitle="Informasi investigasi, identitas pelapor, lokasi kejadian, dan tindakan satpam."
      >
        {detailItem && (
          <div className="space-y-4 text-xs">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Nama Pelapor / Penemu</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailItem.reporterName}
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Jenis & Kategori Laporan</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailItem.type === "HILANG" ? "Barang Hilang" : "Barang Temuan"} • {detailItem.category}
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Nomor Kontak / WhatsApp</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailItem.phone || "-"}
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Status Penanganan Laporan</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center gap-2">
                  <StatusBadge label={detailItem.status} tone={TONE[detailItem.status]} />
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Nama Barang & Spesifikasi</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailItem.itemName}
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Lokasi Temuan / Hilang</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailItem.locationNote}
                </div>
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Foto Bukti Fisik Barang (Tersimpan di Pos)</span>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden">
                <div className="flex items-center justify-between gap-3 p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-lg border border-sky-500/30 bg-sky-500/10 flex flex-col items-center justify-center shrink-0 text-sky-700 dark:text-sky-400">
                      <Camera className="w-4 h-4" />
                      <span className="text-[9px] font-bold">FOTO</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{detailItem.photoLabel}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">Dokumentasi bukti barang saat laporan dicatat.</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    ✓ Bukti Valid
                  </span>
                </div>
                {getUploadUrl(detailItem.photoLabel) && (
                  <img
                    src={getUploadUrl(detailItem.photoLabel)!}
                    alt={detailItem.itemName}
                    className="w-full max-h-48 object-cover border-t border-[var(--border-subtle)]"
                  />
                )}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Kronologi / Keterangan</span>
              <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                {detailItem.description || "-"}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <Lock className="w-3.5 h-3.5" />
                No Laporan: {detailItem.reportCode} • Waktu:{" "}
                {new Date(detailItem.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB
              </span>
              <div className="flex flex-wrap gap-2">
                {isKomandan && (
                  <button onClick={() => handleDelete(detailItem)} className="px-3 py-2 rounded-xl text-rose-700 dark:text-rose-400 border border-rose-500/30 inline-flex items-center gap-1">
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                )}
                <button onClick={() => { runAutoMatch(detailItem); setDetailItem(null); }} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl font-semibold bg-violet-500/15 text-violet-700 dark:text-violet-400 border border-violet-500/30">
                  <Sparkles className="w-3.5 h-3.5" /> Auto-Match
                </button>
                {detailItem.status !== "SELESAI" && (
                  <button
                    onClick={() => {
                      setBastForm({ recipientName: "", recipientIdNo: "" });
                      setSignatureData(null);
                      setBastItem(detailItem);
                      setDetailItem(null);
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl font-semibold bg-emerald-600 text-white"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" /> Terbitkan BAST
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Auto-Match */}
      <Modal open={!!matchResult} onClose={() => setMatchResult(null)} title={`Auto-Match · ${matchResult?.source.reportCode ?? ""}`} subtitle={`Kandidat kecocokan untuk "${matchResult?.source.itemName ?? ""}"`}>
        {matchResult && (
          <div className="space-y-3">
            {matchResult.matches.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">Belum ada laporan pembanding yang cocok.</p>
            ) : (
              matchResult.matches.map((m) => (
                <div key={m.candidate.id} className="rounded-xl p-3.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold">{m.candidate.reportCode} · {m.candidate.itemName}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{m.candidate.reporterName} · {m.candidate.locationNote}</p>
                  </div>
                  <StatusBadge label={`Match ${m.score}%`} tone="emerald" />
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      {/* Modal BAST */}
      <Modal open={!!bastItem} onClose={() => setBastItem(null)} title={`Berita Acara Serah Terima (BAST) · ${bastItem?.reportCode ?? ""}`} subtitle="Pengesahan penyerahan barang kepada pemilik sah.">
        {bastItem && (
          <form onSubmit={handleCreateBast} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Penerima Sah *</label>
                <input required value={bastForm.recipientName} onChange={(e) => setBastForm({ ...bastForm, recipientName: e.target.value })} placeholder="Nama pemilik barang" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">NIM / No. KTP Penerima *</label>
                <input required value={bastForm.recipientIdNo} onChange={(e) => setBastForm({ ...bastForm, recipientIdNo: e.target.value })} placeholder="22410100xx" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
              </div>
            </div>
            <SignaturePad onChange={setSignatureData} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setBastItem(null)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
              <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white">Sahkan BAST</button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardShell>
  );
}
