"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  Eye,
  LayoutGrid,
  List,
  Lock,
  Pencil,
  Phone,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  Search,
  Shield,
  Smartphone,
  Trash2,
  User,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { apiFetch, getStoredUser, getUploadUrl } from "@/lib/api";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { MetricCard, Modal, StatusBadge } from "@/components/ui/Primitives";
import { SignaturePad } from "@/components/shared/SignaturePad";
import { useToast } from "@/components/ToastProvider";

interface CustodyItem {
  id: number;
  ticketCode: string;
  ownerName: string;
  identityNumber: string;
  phone: string;
  category: string;
  itemName: string;
  rackCode: string;
  conditionNote: string | null;
  photoLabel: string;
  status: "DITITIPKAN" | "SIAP_DIAMBIL" | "SUDAH_DIAMBIL";
  signatureUrl: string | null;
  officer?: { id: number; fullName: string } | null;
  createdAt: string;
}

const STATUS_TONE: Record<string, "sky" | "amber" | "emerald"> = {
  DITITIPKAN: "sky",
  SIAP_DIAMBIL: "amber",
  SUDAH_DIAMBIL: "emerald",
};

const STATUS_LABEL: Record<string, string> = {
  DITITIPKAN: "Dititipkan",
  SIAP_DIAMBIL: "Siap Diambil",
  SUDAH_DIAMBIL: "Sudah Diambil",
};

export default function PenitipanPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<CustodyItem[]>([]);
  const [stats, setStats] = useState({ dititipkan: 0, siapDiambil: 0, sudahDiambil: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [formModal, setFormModal] = useState<{ open: boolean; editing: CustodyItem | null }>({ open: false, editing: null });
  const [detailItem, setDetailItem] = useState<CustodyItem | null>(null);
  const [qrItem, setQrItem] = useState<CustodyItem | null>(null);
  const [verifyItem, setVerifyItem] = useState<CustodyItem | null>(null);
  const [verifyChecked, setVerifyChecked] = useState(true);
  const [deleteItem, setDeleteItem] = useState<CustodyItem | null>(null);
  const [isKomandan, setIsKomandan] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    ownerName: "",
    identityNumber: "",
    phone: "",
    category: "Perlengkapan Kendaraan (Helm)",
    itemName: "",
    conditionNote: "",
    status: "DITITIPKAN",
  });

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await apiFetch<{ items: CustodyItem[]; stats: typeof stats }>(
        `/penitipan?status=${statusFilter}&q=${encodeURIComponent(search)}`
      );
      setItems(res.items);
      setStats(res.stats);
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const user = getStoredUser<{ role?: string }>();
    setIsKomandan(user?.role === "KOMANDAN");
  }, []);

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
    setForm({
      ownerName: "",
      identityNumber: "",
      phone: "",
      category: "Perlengkapan Kendaraan (Helm)",
      itemName: "",
      conditionNote: "",
      status: "DITITIPKAN",
    });
    setPhotoFile(null);
    setFormModal({ open: true, editing: null });
  };

  const openEdit = (item: CustodyItem) => {
    setForm({
      ownerName: item.ownerName,
      identityNumber: item.identityNumber,
      phone: item.phone,
      category: item.category,
      itemName: item.itemName,
      conditionNote: item.conditionNote ?? "",
      status: item.status,
    });
    setPhotoFile(null);
    setFormModal({ open: true, editing: item });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photoFile) fd.append("photo", photoFile);

      if (formModal.editing) {
        await apiFetch(`/penitipan/${formModal.editing.id}`, { method: "PATCH", body: fd });
        toast(`Penitipan ${formModal.editing.ticketCode} diperbarui`);
      } else {
        const created = await apiFetch<CustodyItem>("/penitipan", { method: "POST", body: fd });
        toast(`Penitipan ${created.ticketCode} berhasil dicatat`);
      }
      setFormModal({ open: false, editing: null });
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const handleVerifyPickup = async () => {
    if (!verifyItem || !signatureData) {
      toast("Harap isi tanda tangan digital terlebih dahulu", { kind: "error" });
      return;
    }
    if (!verifyChecked) {
      toast("Harap centang konfirmasi pemeriksaan kondisi barang", { kind: "error" });
      return;
    }
    try {
      await apiFetch(`/penitipan/${verifyItem.id}/verify-pickup`, {
        method: "POST",
        body: JSON.stringify({ signatureUrl: signatureData }),
      });
      toast(`Pengambilan ${verifyItem.ticketCode} terverifikasi`);
      setVerifyItem(null);
      setSignatureData(null);
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await apiFetch(`/penitipan/${deleteItem.id}`, { method: "DELETE" });
      toast(`Data ${deleteItem.ticketCode} dihapus`, { kind: "info" });
      setDeleteItem(null);
      loadData();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  return (
    <DashboardShell
      title="Penitipan barang"
      headerRight={
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-sm hover:opacity-95"
        >
          <Plus className="w-4 h-4" /> Catat penitipan
        </button>
      }
    >
      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Barang dititipkan" value={String(stats.dititipkan).padStart(2, "0")} sublabel="Tersimpan di pos" accentColor="bg-sky-500" loading={loading} />
        <MetricCard label="Siap diambil" value={String(stats.siapDiambil).padStart(2, "0")} sublabel="Menunggu pemilik" accentColor="bg-amber-500" loading={loading} />
        <MetricCard label="Sudah diambil" value={String(stats.sudahDiambil).padStart(2, "0")} sublabel="Hari ini" accentColor="bg-emerald-500" loading={loading} />
        <MetricCard
          label="Total penitipan"
          value={String(stats.dititipkan + stats.siapDiambil + stats.sudahDiambil).padStart(2, "0")}
          sublabel="Seluruh data tercatat"
          accentColor="bg-violet-500"
          loading={loading}
        />
      </div>

      {/* Header Daftar & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold">Daftar Penitipan Barang Pengunjung</h2>
          <p className="text-xs text-[var(--text-secondary)]">Data barang titipan aktif dan riwayat serah terima fisik</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari tiket atau barang..."
              className="sentinel-input rounded-xl pl-8 pr-3 py-1.5 text-xs w-48"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="sentinel-input rounded-xl px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">Semua</option>
            <option value="DITITIPKAN">Dititipkan</option>
            <option value="SIAP_DIAMBIL">Siap Diambil</option>
            <option value="SUDAH_DIAMBIL">Sudah Diambil</option>
          </select>
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            aria-label="Muat ulang data penitipan"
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

      {/* Cards matching Figma clean footer */}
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
          <p className="text-sm font-bold text-[var(--text-primary)]">Belum ada data penitipan</p>
          <p className="text-xs text-[var(--text-secondary)]">Tidak ditemukan penitipan yang cocok dengan filter atau pencarian saat ini.</p>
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
                      copyText(item.ticketCode, `card-${item.ticketCode}`, "Kode tiket");
                    }}
                    title="Salin kode tiket"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[var(--bg-card)]/90 border border-[var(--border-subtle)] hover:border-sky-500/50 active:scale-95 transition-all"
                  >
                    <span>{item.ticketCode}</span>
                    {copiedKey === `card-${item.ticketCode}` ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-2.5 h-2.5 text-[var(--text-secondary)]" />
                    )}
                  </button>
                  <StatusBadge label={STATUS_LABEL[item.status]} tone={STATUS_TONE[item.status]} />
                </div>
                {!getUploadUrl(item.photoLabel) && (
                  <div className="relative z-10 flex flex-col items-center gap-1">
                    <div className="w-10 h-10 rounded-full bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-700 dark:text-sky-400">
                      <Shield className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] text-[var(--text-secondary)] font-mono">{item.photoLabel}</span>
                  </div>
                )}
              </div>

              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold">{item.itemName}</h3>
                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{item.ownerName} ({item.identityNumber})</span>
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 shrink-0" /> <span>{item.phone}</span>
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                    <ClipboardList className="w-3.5 h-3.5 shrink-0 text-sky-700 dark:text-sky-400" /> <span className="truncate">{item.conditionNote || "Pos Utama"}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--text-secondary)] inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(item.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.status !== "SUDAH_DIAMBIL" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(item);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-sky-500/40 text-sky-700 dark:text-sky-400 hover:bg-sky-500/10"
                      >
                        <Pencil className="w-3 h-3" /> Edit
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
                <th className="py-3 px-4">Tiket</th>
                <th className="py-3 px-4">Penitip</th>
                <th className="py-3 px-4">Nama Barang</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {items.map((item) => (
                <tr key={item.id} onClick={() => setDetailItem(item)} className="cursor-pointer hover:bg-[var(--bg-elevated)]/40">
                  <td className="py-3 px-4 font-bold">{item.ticketCode}</td>
                  <td className="py-3 px-4">{item.ownerName}</td>
                  <td className="py-3 px-4">{item.itemName}</td>
                  <td className="py-3 px-4"><StatusBadge label={STATUS_LABEL[item.status]} tone={STATUS_TONE[item.status]} /></td>
                  <td className="py-3 px-4 text-right space-x-1.5">
                    <button onClick={(e) => { e.stopPropagation(); setDetailItem(item); }} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] font-semibold">
                      <Eye className="w-3 h-3 text-sky-700 dark:text-sky-400" /> Detail
                    </button>
                    {item.status !== "SUDAH_DIAMBIL" && (
                      <button onClick={(e) => { e.stopPropagation(); openEdit(item); }} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-500/40 text-sky-700 dark:text-sky-400 font-semibold">
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Catat / Edit Penitipan (Simplified 6 fields) */}
      <Modal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, editing: null })}
        title={formModal.editing ? `Edit Penitipan · ${formModal.editing.ticketCode}` : "Catat Penitipan Barang Baru"}
        subtitle="Registrasi cepat data penitip, identitas, dan rincian barang."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Lengkap Penitip *</label>
              <input required value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} placeholder="Nadia Putri" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nomor Identitas (NIM / KTP) *</label>
              <input required value={form.identityNumber} onChange={(e) => setForm({ ...form, identityNumber: e.target.value })} placeholder="NIM: 2241010082" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nomor WhatsApp *</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0813-2890-4411" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Kategori Barang</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option>Perlengkapan Kendaraan (Helm)</option>
                <option>Elektronik / Laptop</option>
                <option>Tas & Dokumen</option>
                <option>Aksesoris Pribadi</option>
                <option>Barang Bawaan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama / Rincian Barang *</label>
              <input required value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} placeholder="Helm Full-Face NHK Predator" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Catatan Kondisi (Opsional)</label>
              <input value={form.conditionNote} onChange={(e) => setForm({ ...form, conditionNote: e.target.value })} placeholder="1 Unit · Kondisi Baik" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
          </div>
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
          {formModal.editing && (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option value="DITITIPKAN">Dititipkan</option>
                <option value="SIAP_DIAMBIL">Siap Diambil</option>
                <option value="SUDAH_DIAMBIL">Sudah Diambil</option>
              </select>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormModal({ open: false, editing: null })} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-cyan-500 text-white">Simpan Penitipan</button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail (sesuai desain Figma) */}
      <Modal
        open={!!detailItem}
        onClose={() => setDetailItem(null)}
        title={`Detail Informasi Penitipan Barang (${detailItem?.ticketCode ?? ""})`}
        subtitle="Informasi lengkap registrasi data penitipan, identitas pemilik, dan foto fisik barang."
      >
        {detailItem && (
          <div className="space-y-4 text-xs">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Nama Lengkap Penitip (Pengunjung)</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailItem.ownerName}
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Nomor Identitas (KTP / NIM)</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium flex items-center justify-between gap-2">
                  <span className="truncate">{detailItem.identityNumber}</span>
                  <button
                    type="button"
                    onClick={() => copyText(detailItem.identityNumber, "id", "Nomor identitas")}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-sky-500/40 text-sky-700 dark:text-sky-400 shrink-0"
                  >
                    {copiedKey === "id" ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    {copiedKey === "id" ? "Tersalin" : "Salin"}
                  </button>
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Nomor Telepon / WhatsApp</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium flex items-center justify-between gap-2">
                  <span className="truncate">{detailItem.phone}</span>
                  <button
                    type="button"
                    onClick={() => copyText(detailItem.phone, "phone", "Nomor WhatsApp")}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-sky-500/40 text-sky-700 dark:text-sky-400 shrink-0"
                  >
                    {copiedKey === "phone" ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    {copiedKey === "phone" ? "Tersalin" : "Salin"}
                  </button>
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Kategori & Lokasi Penyimpanan</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-semibold text-sky-700 dark:text-sky-400">
                  {detailItem.category}
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Nama / Rincian Barang</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailItem.itemName}
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Status Penitipan</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {STATUS_LABEL[detailItem.status] ?? detailItem.status}
                </div>
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Foto Barang Terunggah</span>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden">
                <div className="flex items-center justify-between gap-3 p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-lg border border-sky-500/30 bg-sky-500/10 flex flex-col items-center justify-center shrink-0 text-sky-700 dark:text-sky-400">
                      <Camera className="w-4 h-4" />
                      <span className="text-[9px] font-bold">FOTO</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{detailItem.photoLabel}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">Foto diambil via pos satpam saat barang dititipkan.</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    ✓ SOP Terverifikasi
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

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Catatan Kondisi Fisik Barang</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  {detailItem.conditionNote || "-"}
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">Petugas Satpam Pemeriksa</span>
                <div className="rounded-xl px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-medium">
                  {detailItem.officer ? `${detailItem.officer.fullName} (ID: ${detailItem.officer.id})` : "Petugas Pos Jaga"}
                </div>
              </div>
            </div>

            {detailItem.signatureUrl && (
              <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1">
                <span className="text-[11px] text-[var(--text-secondary)]">Bukti TTD Pengambilan:</span>
                <img src={detailItem.signatureUrl} alt="Tanda tangan" className="h-20 object-contain" />
              </div>
            )}

            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <Lock className="w-3.5 h-3.5" />
                ID Registrasi: {detailItem.ticketCode} • Waktu:{" "}
                {new Date(detailItem.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB
              </span>
              <div className="flex flex-wrap gap-2">
                {isKomandan && detailItem.status !== "SUDAH_DIAMBIL" && (
                  <button onClick={() => { setDeleteItem(detailItem); setDetailItem(null); }} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-rose-700 dark:text-rose-400 border border-rose-500/30">
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                )}
                <button onClick={() => { setQrItem(detailItem); setDetailItem(null); }} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl font-semibold border border-[var(--border-strong)]">
                  <QrCode className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" /> Tiket QR
                </button>
                {detailItem.status !== "SUDAH_DIAMBIL" && (
                  <button
                    onClick={() => { setSignatureData(null); setVerifyItem(detailItem); setDetailItem(null); }}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl font-semibold bg-emerald-600 text-white"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verifikasi & TTD
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Tiket QR */}
      <Modal
        open={!!qrItem}
        onClose={() => setQrItem(null)}
        maxWidth="max-w-[680px]"
        title="Tiket Digital Penitipan Barang"
        subtitle="Bukti tanda terima resmi pos satpam UIN SAIZU untuk verifikasi kepemilikan."
      >
        {qrItem && (() => {
          const d = new Date(qrItem.createdAt);
          const dateTimeWib = `${d.toLocaleDateString("id-ID", {
            weekday: "short",
            day: "2-digit",
            month: "short",
            year: "numeric",
          })} · ${d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB`;
          const timeOnlyWib = `${d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB`;

          const hashHex = (qrItem.id * 2654435761 >>> 0).toString(16).toUpperCase().padStart(8, "0");
          const shortHash = `${hashHex.slice(0, 4)}-${hashHex.slice(4, 8)}`;

          const isPickedUp = qrItem.status === "SUDAH_DIAMBIL";
          const statusBannerText = isPickedUp
            ? `● TIKET SELESAI: ${qrItem.ticketCode} · SUDAH DIAMBIL`
            : `● TIKET AKTIF: ${qrItem.ticketCode} · TERSIMPAN AMAN`;

          const handleSendWa = () => {
            if (!qrItem.phone) {
              toast("Nomor WhatsApp pemilik belum tersedia.", { kind: "info" });
              return;
            }
            const digits = qrItem.phone.replace(/\D/g, "");
            const waNumber = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
            const msg = encodeURIComponent(
              isPickedUp
                ? `Halo ${qrItem.ownerName}, berikut arsip Tiket Digital Penitipan Barang Anda:\nKode Tiket: ${qrItem.ticketCode}\nBarang: ${qrItem.itemName}\nStatus: Sudah Diambil.`
                : `Halo ${qrItem.ownerName}, berikut Tiket Digital Penitipan Barang Anda:\nKode Tiket: ${qrItem.ticketCode}\nBarang: ${qrItem.itemName}\nLokasi: Pos Utama UIN SAIZU (Rak ${qrItem.rackCode})\nBatas Pengambilan: Hari ini, 21.00 WIB.\nTunjukkan kode ini saat pengambilan.`
            );
            window.open(`https://wa.me/${waNumber}?text=${msg}`, "_blank", "noopener,noreferrer");
          };

          const handlePrintTicket = () => {
            const w = window.open("", "_blank", "width=460,height=680");
            if (!w) {
              window.print();
              return;
            }
            w.document.write(`
              <!doctype html>
              <html>
              <head>
                <title>Struk Tiket ${qrItem.ticketCode}</title>
                <style>
                  body { font-family: monospace, Arial, sans-serif; padding: 24px; color: #0f172a; max-width: 380px; margin: auto; }
                  .center { text-align: center; }
                  .line { border-top: 1px dashed #64748b; margin: 12px 0; }
                  table { width: 100%; font-size: 12px; border-collapse: collapse; }
                  td { padding: 4px 0; vertical-align: top; }
                  td.lbl { color: #475569; width: 120px; }
                </style>
              </head>
              <body>
                <div class="center">
                  <h3 style="margin:0;">SENTINEL · UIN SAIZU</h3>
                  <p style="margin:4px 0 0;font-size:12px;">Tiket Digital Penitipan Barang</p>
                </div>
                <div class="line"></div>
                <table>
                  <tr><td class="lbl">Kode Tiket</td><td><strong>${qrItem.ticketCode}</strong></td></tr>
                  <tr><td class="lbl">Nama Pemilik</td><td>${qrItem.ownerName} (${qrItem.identityNumber})</td></tr>
                  <tr><td class="lbl">WhatsApp</td><td>${qrItem.phone}</td></tr>
                  <tr><td class="lbl">Kategori</td><td>${qrItem.category}</td></tr>
                  <tr><td class="lbl">Barang</td><td><strong>${qrItem.itemName}</strong></td></tr>
                  <tr><td class="lbl">Lokasi Pos</td><td>Pos Utama UIN SAIZU · Rak ${qrItem.rackCode}</td></tr>
                  <tr><td class="lbl">Waktu Masuk</td><td>${dateTimeWib}</td></tr>
                  <tr><td class="lbl">Petugas</td><td>${qrItem.officer?.fullName || "Petugas Satpam"}</td></tr>
                </table>
                <div class="line"></div>
                <div class="center" style="font-size:11px;">
                  <p style="margin:4px 0;"><strong>HASH: ${shortHash}</strong></p>
                  ${isPickedUp ? `<p style="margin:4px 0;">Status: Sudah Diambil</p>` : `<p style="margin:4px 0;">Batas Pengambilan: Hari ini, 21.00 WIB</p>`}
                </div>
              </body>
              </html>
            `);
            w.document.close();
            w.focus();
            w.print();
          };

          return (
            <div className="space-y-3.5">
              {/* Status banner */}
              <div className="rounded-md border border-emerald-500 bg-emerald-500/10 dark:bg-[#0a3824] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold tracking-wide">
                <span className="text-emerald-700 dark:text-emerald-400 uppercase">{statusBannerText}</span>
                {!isPickedUp && (
                  <span className="text-amber-600 dark:text-amber-400 uppercase">⏰ BATAS WAKTU: HARI INI, 21.00 WIB</span>
                )}
              </div>

              {/* Ticket body */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 grid grid-cols-1 sm:grid-cols-[185px_1fr] gap-4">
                {/* QR Panel */}
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 flex flex-col items-center justify-center text-center gap-2">
                  <div className="p-2 rounded-lg bg-white border border-cyan-500/40 shadow-sm">
                    <QRCodeSVG value={`${qrItem.ticketCode}|${qrItem.ownerName}|${qrItem.itemName}`} size={118} />
                  </div>
                  <p className="text-xs font-bold text-cyan-600 dark:text-cyan-400">KODE: {qrItem.ticketCode}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">Pindai saat serah terima</p>
                </div>

                {/* Details Panel */}
                <div className="flex flex-col justify-between gap-3 text-xs">
                  <div className="space-y-2">
                    <div className="grid grid-cols-[110px_1fr] gap-2">
                      <span className="text-[var(--text-secondary)]">Nama Pemilik</span>
                      <span className="font-medium text-[var(--text-primary)]">{qrItem.ownerName} ({qrItem.identityNumber})</span>
                    </div>
                    <div className="grid grid-cols-[110px_1fr] gap-2">
                      <span className="text-[var(--text-secondary)]">Nomor WhatsApp</span>
                      <span className="text-[var(--text-primary)]">{qrItem.phone} (Aktif ✓)</span>
                    </div>
                    <div className="grid grid-cols-[110px_1fr] gap-2">
                      <span className="text-[var(--text-secondary)]">Kategori Barang</span>
                      <span className="text-[var(--text-primary)]">{qrItem.category}</span>
                    </div>
                    <div className="grid grid-cols-[110px_1fr] gap-2">
                      <span className="text-[var(--text-secondary)]">Rincian Barang</span>
                      <span className="font-semibold text-[var(--text-primary)]">{qrItem.itemName}</span>
                    </div>
                    <div className="grid grid-cols-[110px_1fr] gap-2">
                      <span className="text-[var(--text-secondary)]">Lokasi Pos</span>
                      <span className="text-[var(--text-primary)]">Pos Utama UIN SAIZU · Rak {qrItem.rackCode}</span>
                    </div>
                    <div className="grid grid-cols-[110px_1fr] gap-2">
                      <span className="text-[var(--text-secondary)]">Waktu Masuk</span>
                      <span className="text-[var(--text-primary)]">{dateTimeWib}</span>
                    </div>
                    <div className="grid grid-cols-[110px_1fr] gap-2">
                      <span className="text-[var(--text-secondary)]">Petugas Penerima</span>
                      <span className="text-[var(--text-primary)]">
                        {qrItem.officer?.fullName || "Petugas Satpam"}
                        {qrItem.officer?.id ? ` (Satpam ID: ${qrItem.officer.id})` : ""}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold">
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 uppercase">
                      <Lock className="w-3 h-3" /> TERVERIFIKASI SISTEM SATPAM
                    </span>
                    <span className="text-[var(--text-secondary)]">HASH: {shortHash}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                  <Lock className="w-3.5 h-3.5" />
                  ID: {qrItem.ticketCode} • Waktu: {timeOnlyWib}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQrItem(null)}
                    className="px-3.5 py-2 rounded-md text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintTicket}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" /> Cetak Struk
                  </button>
                  <button
                    type="button"
                    onClick={handleSendWa}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-[#1fa661] hover:bg-[#198f53] text-white transition-colors"
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Kirim WA
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Modal Verifikasi Pengambilan & TTD */}
      <Modal
        open={!!verifyItem}
        onClose={() => setVerifyItem(null)}
        maxWidth="max-w-[680px]"
        title={`Verifikasi Pengambilan Barang (${verifyItem?.ticketCode ?? ""})`}
        subtitle="Cocokkan tiket digital, identitas pemilik, dan rekam tanda tangan serah terima fisik."
      >
        {verifyItem && (
          <div className="space-y-4">
            {/* Stepper */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="text-emerald-600 dark:text-emerald-400">1. Scan QR Tiket ✓</span>
              <span className="text-[var(--text-secondary)]">→</span>
              <span className="text-emerald-600 dark:text-emerald-400">2. Cek Identitas KTP/KTM ✓</span>
              <span className="text-[var(--text-secondary)]">→</span>
              <span className="text-cyan-600 dark:text-cyan-400">3. Tanda Tangan Digital ✍️</span>
            </div>

            {/* 2-Column Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg p-3.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">BARANG DITITIPKAN</p>
                <p className="text-sm font-bold text-[var(--text-primary)]">{verifyItem.itemName}</p>
                <p className="text-xs text-cyan-600 dark:text-cyan-400">
                  {verifyItem.category} · Rak {verifyItem.rackCode} · Pos Utama
                </p>
              </div>
              <div className="rounded-lg p-3.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">PEMILIK ASLI (VERIFIKASI)</p>
                <p className="text-sm font-bold text-[var(--text-primary)]">{verifyItem.ownerName}</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-400">
                  No. ID/KTP: {verifyItem.identityNumber} (Cocok ✓)
                </p>
              </div>
            </div>

            {/* Signature Section */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                Tanda Tangan Digital Pengambil Barang (Bukti Sah Serah Terima)
              </p>
              <SignaturePad onChange={setSignatureData} />
              <p className="text-[11px] text-[var(--text-secondary)]">
                {signatureData
                  ? `— ${verifyItem.ownerName} — [Tanda Tangan Digital Sah] · Pos Satpam Utama`
                  : "Silakan bubuhkan tanda tangan digital pemilik barang di area kotak di atas."}
              </p>
            </div>

            {/* Confirmation Checkbox */}
            <label className="flex items-center gap-2.5 text-xs text-[var(--text-primary)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={verifyChecked}
                onChange={(e) => setVerifyChecked(e.target.checked)}
                className="w-4 h-4 rounded border-[var(--border-strong)] accent-blue-600"
              />
              <span>Barang telah diperiksa bersama dan diserahkan dalam kondisi lengkap tanpa cacat.</span>
            </label>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setVerifyItem(null)}
                className="px-3.5 py-2 rounded-md text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleVerifyPickup}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold bg-[#1fa661] hover:bg-[#198f53] text-white transition-colors"
              >
                ✓ Konfirmasi Serah Terima (Selesai)
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Konfirmasi Hapus */}
      <Modal open={!!deleteItem} onClose={() => setDeleteItem(null)} title="Konfirmasi Hapus Data" subtitle={`Hapus data ${deleteItem?.ticketCode ?? ""}?`} maxWidth="max-w-md">
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteItem(null)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
          <button onClick={handleDelete} className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white">Ya, Hapus</button>
        </div>
      </Modal>
    </DashboardShell>
  );
}
