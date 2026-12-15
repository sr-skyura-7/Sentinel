"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  LayoutGrid,
  List,
  MapPin,
  Pencil,
  Phone,
  Plus,
  QrCode,
  Search,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { apiFetch, getUploadUrl } from "@/lib/api";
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
  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [formModal, setFormModal] = useState<{ open: boolean; editing: CustodyItem | null }>({ open: false, editing: null });
  const [detailItem, setDetailItem] = useState<CustodyItem | null>(null);
  const [qrItem, setQrItem] = useState<CustodyItem | null>(null);
  const [verifyItem, setVerifyItem] = useState<CustodyItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<CustodyItem | null>(null);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    ownerName: "",
    identityNumber: "",
    phone: "",
    category: "Perlengkapan Kendaraan (Helm)",
    itemName: "",
    rackCode: "Rak Pos Utama",
    conditionNote: "",
    status: "DITITIPKAN",
  });

  const loadData = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: CustodyItem[]; stats: typeof stats }>(
        `/penitipan?status=${statusFilter}&q=${encodeURIComponent(search)}`
      );
      setItems(res.items);
      setStats(res.stats);
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  }, [search, statusFilter, toast]);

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
      rackCode: "Rak Pos Utama",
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
      rackCode: item.rackCode,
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
        <MetricCard label="Barang dititipkan" value={String(stats.dititipkan).padStart(2, "0")} sublabel="Tersimpan di pos" accentColor="bg-sky-500" />
        <MetricCard label="Siap diambil" value={String(stats.siapDiambil).padStart(2, "0")} sublabel="Menunggu pemilik" accentColor="bg-amber-500" />
        <MetricCard label="Sudah diambil" value={String(stats.sudahDiambil).padStart(2, "0")} sublabel="Hari ini" accentColor="bg-emerald-500" />
        <MetricCard label="Ruang simpan" value="A-02" sublabel="Lemari penitipan" accentColor="bg-violet-500" />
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

      {/* Cards matching Figma clean footer */}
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
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[var(--bg-card)]/90 border border-[var(--border-subtle)]">
                    {item.ticketCode}
                  </span>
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
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-sky-700 dark:text-sky-400" /> <span className="truncate">{item.rackCode}</span>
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
                      <Pencil className="w-3 h-3" /> Edit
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
                <th className="py-3 px-4">Tiket</th>
                <th className="py-3 px-4">Penitip</th>
                <th className="py-3 px-4">Nama Barang</th>
                <th className="py-3 px-4">Rak</th>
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
                  <td className="py-3 px-4">{item.rackCode}</td>
                  <td className="py-3 px-4"><StatusBadge label={STATUS_LABEL[item.status]} tone={STATUS_TONE[item.status]} /></td>
                  <td className="py-3 px-4 text-right space-x-1.5">
                    <button onClick={(e) => { e.stopPropagation(); setDetailItem(item); }} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] font-semibold">
                      <Eye className="w-3 h-3 text-sky-700 dark:text-sky-400" /> Detail
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); openEdit(item); }} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-500/40 text-sky-700 dark:text-sky-400 font-semibold">
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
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
        subtitle="Registrasi cepat data penitip, identitas, dan lokasi rak pos."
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
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Rak Pos / Catatan Kondisi</label>
              <input value={form.rackCode} onChange={(e) => setForm({ ...form, rackCode: e.target.value })} placeholder="Rak Pos T-024 (1 Unit)" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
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

      {/* Modal Detail (with QR & Verifikasi TTD inside) */}
      <Modal open={!!detailItem} onClose={() => setDetailItem(null)} title={`Detail Penitipan · ${detailItem?.ticketCode ?? ""}`} subtitle={detailItem?.itemName}>
        {detailItem && (
          <div className="space-y-4 text-xs">
            {getUploadUrl(detailItem.photoLabel) && (
              <img
                src={getUploadUrl(detailItem.photoLabel)!}
                alt={detailItem.itemName}
                className="w-full max-h-56 object-cover rounded-xl border border-[var(--border-subtle)]"
              />
            )}
            <div className="grid sm:grid-cols-2 gap-3 rounded-xl p-4 bg-[var(--bg-elevated)]">
              <div><span className="text-[var(--text-secondary)] block">Penitip</span><strong>{detailItem.ownerName}</strong></div>
              <div><span className="text-[var(--text-secondary)] block">Identitas</span><strong>{detailItem.identityNumber}</strong></div>
              <div><span className="text-[var(--text-secondary)] block">WhatsApp</span><strong>{detailItem.phone}</strong></div>
              <div><span className="text-[var(--text-secondary)] block">Rak Pos</span><strong>{detailItem.rackCode}</strong></div>
            </div>
            {detailItem.signatureUrl && (
              <div className="rounded-xl p-3 bg-[var(--bg-elevated)] space-y-1">
                <span className="text-[var(--text-secondary)]">Bukti TTD Pengambilan:</span>
                <img src={detailItem.signatureUrl} alt="Tanda tangan" className="h-20 object-contain" />
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-2">
              <button onClick={() => { setDeleteItem(detailItem); setDetailItem(null); }} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-rose-700 dark:text-rose-400 border border-rose-500/30">
                <Trash2 className="w-3.5 h-3.5" /> Hapus
              </button>
              <div className="flex flex-wrap gap-2">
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
      <Modal open={!!qrItem} onClose={() => setQrItem(null)} title={`Tiket Digital QR · ${qrItem?.ticketCode ?? ""}`} subtitle="Tunjukkan kode QR saat pengambilan barang." maxWidth="max-w-md">
        {qrItem && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-4 rounded-2xl bg-white">
              <QRCodeSVG value={`${qrItem.ticketCode}|${qrItem.ownerName}|${qrItem.itemName}`} size={170} />
            </div>
            <div>
              <p className="text-base font-bold">{qrItem.itemName}</p>
              <p className="text-xs text-[var(--text-secondary)]">{qrItem.ownerName} · {qrItem.rackCode}</p>
            </div>
            <button onClick={() => window.print()} className="w-full py-2.5 rounded-xl text-xs font-semibold bg-blue-600 text-white">Cetak Tiket QR</button>
          </div>
        )}
      </Modal>

      {/* Modal Verifikasi Pengambilan & TTD */}
      <Modal open={!!verifyItem} onClose={() => setVerifyItem(null)} title={`Verifikasi Pengambilan · ${verifyItem?.ticketCode ?? ""}`} subtitle="Cocokkan identitas pemilik dan bubuhkan tanda tangan digital.">
        {verifyItem && (
          <div className="space-y-4">
            <div className="rounded-xl p-3 bg-[var(--bg-elevated)] text-xs">
              <p className="font-bold">{verifyItem.itemName}</p>
              <p className="text-[var(--text-secondary)]">Pemilik: {verifyItem.ownerName} ({verifyItem.identityNumber})</p>
            </div>
            <SignaturePad onChange={setSignatureData} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setVerifyItem(null)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
              <button onClick={handleVerifyPickup} className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white">Sahkan Pengambilan</button>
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
