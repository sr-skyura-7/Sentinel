"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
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
  Printer,
  RefreshCw,
  Save,
  Search,
  Smartphone,
  Sparkles,
  Target,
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
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [formModal, setFormModal] = useState<{ open: boolean; editing: ReportItem | null }>({ open: false, editing: null });
  const [detailItem, setDetailItem] = useState<ReportItem | null>(null);
  const [matchResult, setMatchResult] = useState<{
    source: ReportItem;
    matches: Array<{ candidate: ReportItem; score: number; reasons?: string[] }>;
  } | null>(null);
  const [selectedMatchIdx, setSelectedMatchIdx] = useState(0);
  const [bastItem, setBastItem] = useState<ReportItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<ReportItem | null>(null);
  const [bastForm, setBastForm] = useState({ recipientName: "", recipientIdNo: "" });
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isKomandan, setIsKomandan] = useState(false);
  const [officerName, setOfficerName] = useState("Petugas Satpam");

  useEffect(() => {
    const user = getStoredUser<{ role?: string; fullName?: string }>();
    setIsKomandan(user?.role === "KOMANDAN");
    if (user?.fullName) setOfficerName(user.fullName);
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

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await apiFetch<{ items: ReportItem[]; stats: typeof stats }>(
        `/laporan?type=${typeFilter}&q=${encodeURIComponent(search)}`
      );
      setItems(res.items);
      setStats(res.stats);
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, toast, typeFilter]);

  const copyText = async (value: string, key: string, label: string) => {
    if (!value || value === "-") return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast(`${label} tersalin`, { description: value });
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
    } catch {
      toast("Gagal menyalin ke clipboard", { kind: "error" });
    }
  };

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
      const res = await apiFetch<{
        source: ReportItem;
        matches: Array<{ candidate: ReportItem; score: number; reasons?: string[] }>;
      }>(`/laporan/${item.id}/auto-match`);
      setSelectedMatchIdx(0);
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

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await apiFetch(`/laporan/${deleteItem.id}`, { method: "DELETE" });
      toast(`Laporan ${deleteItem.reportCode} dihapus`, { kind: "info" });
      setDeleteItem(null);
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
        <MetricCard label="Laporan terbuka" value={String(stats.open).padStart(2, "0")} sublabel="Perlu tindak lanjut" accentColor="bg-amber-500" loading={loading} />
        <MetricCard label="Barang ditemukan" value={String(stats.found).padStart(2, "0")} sublabel="Bulan ini" accentColor="bg-sky-500" loading={loading} />
        <MetricCard label="Barang diklaim" value={String(stats.claimed).padStart(2, "0")} sublabel="Bulan ini" accentColor="bg-emerald-500" loading={loading} />
        <MetricCard label="Waktu respons" value={`${stats.avgResponseMinutes} mnt`} sublabel="Rata-rata" accentColor="bg-violet-500" loading={loading} />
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
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            aria-label="Muat ulang laporan"
            className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold sentinel-card hover:bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] active:scale-[0.97] transition-all disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-sky-700 dark:text-sky-400 transition-transform duration-300 group-hover:rotate-45 ${refreshing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Segarkan</span>
          </button>
          <div className="inline-flex rounded-xl p-1 sentinel-card">
            <button onClick={() => setViewMode("card")} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] ${viewMode === "card" ? "bg-blue-600 text-white" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}>
              <LayoutGrid className="w-3.5 h-3.5" /> Tampilan Kartu
            </button>
            <button onClick={() => setViewMode("list")} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] ${viewMode === "list" ? "bg-blue-600 text-white" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}>
              <List className="w-3.5 h-3.5" /> Tampilan List
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="sentinel-card rounded-2xl overflow-hidden p-4 space-y-3">
              <div className="h-24 w-full rounded-xl sentinel-skeleton" />
              <div className="h-4 w-3/4 rounded-md sentinel-skeleton" />
              <div className="h-3 w-1/2 rounded-md sentinel-skeleton" />
              <div className="h-3 w-2/3 rounded-md sentinel-skeleton" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="sentinel-card rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-bold text-[var(--text-primary)]">Belum ada laporan barang</p>
          <p className="text-xs text-[var(--text-secondary)]">Tidak ditemukan laporan yang cocok dengan filter atau pencarian saat ini.</p>
        </div>
      ) : viewMode === "card" ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              style={{ animationDelay: `${idx * 60}ms` }}
              onClick={() => setDetailItem(item)}
              className="sentinel-card sentinel-card-interactive sentinel-fade-up cursor-pointer rounded-2xl overflow-hidden flex flex-col justify-between"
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
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyText(item.reportCode, `card-${item.reportCode}`, "Kode laporan");
                    }}
                    title="Salin kode laporan"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[var(--bg-card)]/90 border border-[var(--border-subtle)] hover:border-sky-500/50 active:scale-95 transition-all"
                  >
                    <span>{item.reportCode}</span>
                    {copiedKey === `card-${item.reportCode}` ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-2.5 h-2.5 text-[var(--text-secondary)]" />
                    )}
                  </button>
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
                    {item.status !== "SELESAI" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(item);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-sky-500/40 text-sky-700 dark:text-sky-400 hover:bg-sky-500/10"
                      >
                        <Pencil className="w-3 h-3" /> Status
                      </button>
                    )}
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
                    {item.status !== "SELESAI" && (
                      <button onClick={() => openEdit(item)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-500/40 text-sky-700 dark:text-sky-400 font-semibold">
                        <Pencil className="w-3 h-3" /> Status
                      </button>
                    )}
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
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium flex items-center justify-between gap-2">
                  <span className="truncate">{detailItem.phone || "-"}</span>
                  {detailItem.phone && (
                    <button
                      type="button"
                      onClick={() => copyText(detailItem.phone!, "phone", "Nomor WhatsApp")}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-sky-500/40 text-sky-700 dark:text-sky-400 shrink-0"
                    >
                      {copiedKey === "phone" ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === "phone" ? "Tersalin" : "Salin"}
                    </button>
                  )}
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
                {detailItem.status !== "SELESAI" && (
                  <>
                    {isKomandan && (
                      <button
                        onClick={() => {
                          setDeleteItem(detailItem);
                          setDetailItem(null);
                        }}
                        className="px-3 py-2 rounded-xl text-rose-700 dark:text-rose-400 border border-rose-500/30 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    )}
                    <button onClick={() => { runAutoMatch(detailItem); setDetailItem(null); }} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl font-semibold bg-violet-500/15 text-violet-700 dark:text-violet-400 border border-violet-500/30">
                      <Sparkles className="w-3.5 h-3.5" /> Auto-Match
                    </button>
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
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Auto-Match */}
      <Modal
        open={!!matchResult}
        onClose={() => setMatchResult(null)}
        maxWidth="max-w-[680px]"
        title="Pencocokan Cerdas Barang Hilang & Temuan"
        subtitle="Algoritma mencocokkan kemiripan objek, ciri spesifik, lokasi penemuan, dan waktu."
      >
        {matchResult && (() => {
          const matches = matchResult.matches;
          const activeMatch = matches[selectedMatchIdx] ?? matches[0];

          if (!activeMatch) {
            return (
              <div className="rounded-xl p-6 text-center bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                <p className="text-sm font-semibold text-[var(--text-primary)]">Belum ada kandidat yang cocok</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tidak ditemukan laporan pembanding yang sesuai untuk {matchResult.source.reportCode} ({matchResult.source.itemName}).
                </p>
              </div>
            );
          }

          const lostItem = matchResult.source.type === "HILANG" ? matchResult.source : activeMatch.candidate;
          const foundItem = matchResult.source.type === "TEMUAN" ? matchResult.source : activeMatch.candidate;

          const score = activeMatch.score;
          const matchTier = score >= 75 ? "TINGGI" : score >= 50 ? "SEDANG" : "RENDAH";
          const bannerTone =
            score >= 75
              ? "bg-emerald-500/10 dark:bg-[#0a3824] border-emerald-500 text-emerald-700 dark:text-emerald-400"
              : score >= 50
              ? "bg-amber-500/10 border-amber-500/70 text-amber-700 dark:text-amber-400"
              : "bg-sky-500/10 border-sky-500/70 text-sky-700 dark:text-sky-400";

          const reasons = activeMatch.reasons && activeMatch.reasons.length > 0
            ? activeMatch.reasons
            : [
                ...(lostItem.category === foundItem.category ? ["Kategori"] : []),
                `Lokasi: ${foundItem.locationNote.split(" ")[0] || "-"}`,
              ];

          const formatWib = (iso: string) => {
            const d = new Date(iso);
            const dateStr = d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
            const timeStr = d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
            return `${dateStr} · ${timeStr} WIB`;
          };

          const contactPhone = lostItem.phone || foundItem.phone;
          const handleContact = () => {
            if (!contactPhone) {
              toast("Nomor telepon pelapor belum tersedia.", { kind: "info" });
              return;
            }
            const digits = contactPhone.replace(/\D/g, "");
            const waNumber = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
            const msg = encodeURIComponent(
              `Halo ${lostItem.reporterName}, terkait laporan ${lostItem.reportCode} (${lostItem.itemName}), kami menemukan barang yang mirip (${foundItem.reportCode}) di ${foundItem.locationNote}.`
            );
            window.open(`https://wa.me/${waNumber}?text=${msg}`, "_blank", "noopener,noreferrer");
          };

          const handleDismissCandidate = () => {
            const remaining = matches.filter((_, idx) => idx !== selectedMatchIdx);
            if (remaining.length === 0) {
              toast("Semua kandidat ditandai bukan barang yang sama.", { kind: "info" });
              setMatchResult(null);
            } else {
              setMatchResult({ ...matchResult, matches: remaining });
              setSelectedMatchIdx((prev) => Math.min(prev, remaining.length - 1));
              toast("Kandidat dilewati, menampilkan kandidat berikutnya.", { kind: "info" });
            }
          };

          const handleLinkBast = () => {
            const targetItem = matchResult.source.status !== "SELESAI" ? matchResult.source : activeMatch.candidate;
            setBastForm({ recipientName: lostItem.reporterName || "", recipientIdNo: "" });
            setSignatureData(null);
            setBastItem(targetItem);
            setMatchResult(null);
          };

          const renderCompareCard = (item: ReportItem, kind: "HILANG" | "TEMUAN") => {
            const isLost = kind === "HILANG";
            const imgUrl = getUploadUrl(item.photoLabel);
            return (
              <div className="rounded-lg p-3.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex flex-col gap-1.5">
                <div
                  className={`relative h-24 rounded-md overflow-hidden mb-1 p-2 ${
                    isLost ? "bg-amber-500/15" : "bg-emerald-500/15"
                  }`}
                >
                  {imgUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imgUrl} alt={item.itemName} className="absolute inset-0 w-full h-full object-cover opacity-85" />
                  )}
                  <span
                    className={`relative z-10 inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold tracking-wide uppercase ${
                      isLost
                        ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 backdrop-blur-sm"
                        : "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 backdrop-blur-sm"
                    }`}
                  >
                    {isLost ? `LAPORAN HILANG #${item.reportCode}` : `BARANG TEMUAN DI POS #${item.reportCode}`}
                  </span>
                </div>

                <p className="text-[13px] font-bold text-[var(--text-primary)] leading-snug">{item.itemName}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {isLost ? "Pelapor" : "Penemu"}: {item.reporterName}
                  {item.phone ? ` (${item.phone})` : ""}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">{item.locationNote}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">{formatWib(item.createdAt)}</p>
                <p className="text-[10px] font-medium text-cyan-600 dark:text-cyan-400 pt-0.5">
                  Ciri: {item.description || "-"}
                </p>
              </div>
            );
          };

          return (
            <div className="space-y-3">
              {/* Match score banner */}
              <div className={`rounded-md border px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${bannerTone}`}>
                <div className="flex items-center gap-2">
                  <Target className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[11px] font-bold tracking-wide uppercase">
                    KECOCOKAN {matchTier}: {score}% MATCH
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-[var(--text-primary)]">
                  {reasons.map((r, i) => (
                    <span key={i}>[✓ {r}]</span>
                  ))}
                </div>
              </div>

              {/* Candidate switcher when multiple matches exist */}
              {matches.length > 1 && (
                <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span>
                    Menampilkan kandidat <strong className="text-[var(--text-primary)]">{selectedMatchIdx + 1}</strong> dari {matches.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedMatchIdx((i) => Math.max(0, i - 1))}
                      disabled={selectedMatchIdx === 0}
                      className="p-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-40 hover:border-[var(--border-strong)]"
                      aria-label="Kandidat sebelumnya"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMatchIdx((i) => Math.min(matches.length - 1, i + 1))}
                      disabled={selectedMatchIdx === matches.length - 1}
                      className="p-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-40 hover:border-[var(--border-strong)]"
                      aria-label="Kandidat berikutnya"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Side-by-side comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {renderCompareCard(lostItem, "HILANG")}
                {renderCompareCard(foundItem, "TEMUAN")}
              </div>

              {/* Action footer */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleDismissCandidate}
                  className="px-3.5 py-2 rounded-md text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                >
                  Bukan Barang Sama
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleContact}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-[#1fa661] hover:bg-[#198f53] text-white transition-colors"
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Hubungi Pelapor
                  </button>
                  <button
                    type="button"
                    onClick={handleLinkBast}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" /> Tautkan & Buat BAST
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Modal BAST */}
      <Modal
        open={!!bastItem}
        onClose={() => setBastItem(null)}
        maxWidth="max-w-[680px]"
        title="Berita Acara Serah Terima Barang (BAST)"
        subtitle="Dokumen resmi serah terima barang temuan bernilai tinggi kepada pemilik sah."
      >
        {bastItem && (() => {
          const year = new Date().getFullYear();
          const bastDocNo = `BAST/SAT-UIN/${year}/${bastItem.reportCode}`;

          const handlePrintBast = () => {
            const w = window.open("", "_blank", "width=800,height=900");
            if (!w) {
              window.print();
              return;
            }
            w.document.write(`
              <!doctype html>
              <html>
              <head>
                <title>${bastDocNo}</title>
                <style>
                  body { font-family: Arial, sans-serif; padding: 40px; color: #0f172a; line-height: 1.5; }
                  .kop { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 20px; font-size: 12px; font-weight: bold; }
                  h2 { margin: 0 0 16px; font-size: 18px; text-align: center; }
                  table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
                  td { padding: 8px 10px; border: 1px solid #cbd5e1; }
                  td.label { width: 220px; color: #475569; background: #f8fafc; }
                  .sigs { display: flex; justify-content: space-between; margin-top: 40px; text-align: center; font-size: 13px; }
                  .sig-box { width: 45%; }
                  .sig-img { max-height: 80px; margin: 10px auto; display: block; }
                </style>
              </head>
              <body>
                <div class="kop">
                  <span>UIN SAIZU PURWOKERTO</span>
                  <span>NO: ${bastDocNo}</span>
                </div>
                <h2>BERITA ACARA SERAH TERIMA BARANG (BAST)</h2>
                <p style="font-size:13px;">Telah dilaksanakan serah terima kembali barang temuan kepada pemilik sah setelah melalui verifikasi identitas fisik &amp; bukti kepemilikan:</p>
                <table>
                  <tr><td class="label">Nama &amp; Objek Barang</td><td><strong>${bastItem.itemName}</strong></td></tr>
                  <tr><td class="label">Lokasi Ditemukan</td><td>${bastItem.locationNote}</td></tr>
                  <tr><td class="label">Pihak I (Satpam Penyerah)</td><td>${officerName} (Pos Keamanan Utama)</td></tr>
                  <tr><td class="label">Pihak II (Penerima / Pemilik)</td><td>${bastForm.recipientName || "-"} (NIM/KTP: ${bastForm.recipientIdNo || "-"})</td></tr>
                </table>
                <div class="sigs">
                  <div class="sig-box">
                    <p><strong>Pihak I (Petugas Satpam)</strong></p>
                    <p style="margin-top:48px;"><u>${officerName}</u><br/><small>VALID SOP KEAMANAN KAMPUS</small></p>
                  </div>
                  <div class="sig-box">
                    <p><strong>Pihak II (Pemilik Barang Sah)</strong></p>
                    ${signatureData ? `<img class="sig-img" src="${signatureData}" alt="TTD" />` : `<div style="height:60px;"></div>`}
                    <p><u>${bastForm.recipientName || "...................."}</u><br/><small>NIM/KTP: ${bastForm.recipientIdNo || "-"}</small></p>
                  </div>
                </div>
              </body>
              </html>
            `);
            w.document.close();
            w.focus();
            w.print();
          };

          return (
            <form onSubmit={handleCreateBast} className="space-y-3.5">
              {/* Dokumen BAST resmi */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-[11px] font-bold tracking-wide uppercase text-cyan-600 dark:text-cyan-400">
                    UIN SAIZU PURWOKERTO
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    NO: {bastDocNo}
                  </span>
                </div>

                <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                  Telah dilaksanakan serah terima kembali barang temuan kepada pemilik sah setelah melalui verifikasi identitas fisik &amp; bukti kepemilikan:
                </p>

                <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 space-y-2 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-3">
                    <span className="text-[var(--text-secondary)]">Nama &amp; Objek Barang</span>
                    <span className="font-semibold text-[var(--text-primary)]">{bastItem.itemName}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-3">
                    <span className="text-[var(--text-secondary)]">Lokasi Ditemukan</span>
                    <span className="text-[var(--text-primary)]">{bastItem.locationNote}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-3">
                    <span className="text-[var(--text-secondary)]">Pihak I (Satpam Penyerah)</span>
                    <span className="text-[var(--text-primary)]">{officerName} (Pos Keamanan Utama)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-3">
                    <span className="text-[var(--text-secondary)]">Pihak II (Penerima / Pemilik)</span>
                    <span className="text-[var(--text-primary)]">
                      {bastForm.recipientName || "—"}
                      {bastForm.recipientIdNo ? ` (NIM/KTP: ${bastForm.recipientIdNo} · Terverifikasi)` : ""}
                    </span>
                  </div>
                </div>

                {/* Form input Pihak II & TTD Digital */}
                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Nama Penerima Sah *</label>
                    <input
                      required
                      value={bastForm.recipientName}
                      onChange={(e) => setBastForm({ ...bastForm, recipientName: e.target.value })}
                      placeholder="Nama pemilik barang"
                      className="sentinel-input w-full rounded-lg px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">NIM / No. KTP Penerima *</label>
                    <input
                      required
                      value={bastForm.recipientIdNo}
                      onChange={(e) => setBastForm({ ...bastForm, recipientIdNo: e.target.value })}
                      placeholder="22410100xx"
                      className="sentinel-input w-full rounded-lg px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <SignaturePad onChange={setSignatureData} />

                {/* Status TTD Digital 2 Pihak */}
                <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)] text-[11px]">
                  <div className="space-y-0.5">
                    <p className="text-[var(--text-secondary)]">Pihak I (Petugas Satpam)</p>
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400">[✓ TTD Digital: {officerName}]</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                      STATUS: VALID SOP KEAMANAN KAMPUS
                    </p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[var(--text-secondary)]">Pihak II (Pemilik Barang Sah)</p>
                    <p className={`font-semibold ${signatureData ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                      {signatureData ? `[✓ TTD Digital: ${bastForm.recipientName || "Penerima"}]` : "[Menunggu Goresan TTD Digital]"}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                      {bastForm.recipientIdNo ? `NIM/KTP: ${bastForm.recipientIdNo} · COCOK` : "ISIKAN NIM / NO. KTP PENERIMA"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setBastItem(null)}
                  className="px-3.5 py-2 rounded-md text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                >
                  Tutup
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrintBast}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" /> Cetak PDF Resmi
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-[#1fa661] hover:bg-[#198f53] text-white transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" /> Simpan Database Arsip
                  </button>
                </div>
              </div>
            </form>
          );
        })()}
      </Modal>
      {/* Modal Konfirmasi Hapus Laporan */}
      <Modal
        open={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        title="Konfirmasi Hapus Laporan"
        subtitle={`Tindakan ini tidak dapat dibatalkan. Hapus laporan ${deleteItem?.reportCode ?? ""}?`}
        maxWidth="max-w-md"
      >
        {deleteItem && (
          <div className="space-y-4">
            <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs space-y-1">
              <p className="font-bold text-[var(--text-primary)]">{deleteItem.reportCode} · {deleteItem.itemName}</p>
              <p className="text-[var(--text-secondary)]">Pelapor: {deleteItem.reporterName} · {deleteItem.locationNote}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
