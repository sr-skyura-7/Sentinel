"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  Eye,
  FileText,
  Key,
  LayoutGrid,
  List,
  Lock,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Shield,
  Umbrella,
  User,
} from "lucide-react";
import { apiFetch, getUploadUrl } from "@/lib/api";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { MetricCard, Modal, StatusBadge } from "@/components/ui/Primitives";
import { useToast } from "@/components/ToastProvider";

interface DashboardResponse {
  metrics: {
    activeOfficers: number;
    visitorsTotal: number;
    custodyActive: number;
    custodyReady: number;
    openReports: number;
    inProgressReports?: number;
  };
  custodyRecent: Array<{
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
    status: string;
    createdAt: string;
    officer?: { id: number; fullName: string } | null;
  }>;
  reportsRecent: Array<{
    id: number;
    reportCode: string;
    type: string;
    reporterName: string;
    phone: string | null;
    category: string;
    itemName: string;
    locationNote: string;
    description: string | null;
    photoLabel: string;
    status: string;
    createdAt: string;
  }>;
}

interface DetailItem {
  id: number;
  kind: "custody" | "report";
  code: string;
  title: string;
  owner: string;
  identityOrType: string;
  contact: string;
  category: string;
  location: string;
  rawStatus: string;
  statusLabel: string;
  tone: "emerald" | "amber" | "sky" | "rose";
  photoLabel: string;
  note: string | null;
  officerText: string | null;
  time: string;
  href: string;
}

export default function DashboardPage() {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<DetailItem | null>(null);

  const [quickCustodyOpen, setQuickCustodyOpen] = useState(false);
  const [custodyPhoto, setCustodyPhoto] = useState<File | null>(null);
  const [custodyForm, setCustodyForm] = useState({
    ownerName: "",
    identityNumber: "",
    phone: "",
    category: "Perlengkapan Kendaraan (Helm)",
    itemName: "",
    conditionNote: "",
  });

  const [quickReportOpen, setQuickReportOpen] = useState(false);
  const [reportPhoto, setReportPhoto] = useState<File | null>(null);
  const [reportForm, setReportForm] = useState({
    type: "TEMUAN",
    reporterName: "",
    phone: "",
    category: "Kunci Kendaraan",
    itemName: "",
    locationNote: "",
    description: "",
  });

  const [quickMutasiOpen, setQuickMutasiOpen] = useState(false);
  const [mutasiForm, setMutasiForm] = useState({
    shiftName: "Shift 1 Pagi",
    badgeLabel: "Disahkan",
    activityTitle: "",
    notes: "",
  });

  const loadSummary = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const res = await apiFetch<DashboardResponse>("/dashboard/summary");
        setData(res);
      } catch (err) {
        toast((err as Error).message, { kind: "error" });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleQuickCustodySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(custodyForm).forEach(([k, v]) => fd.append(k, v));
      if (custodyPhoto) fd.append("photo", custodyPhoto);
      const created = await apiFetch<{ ticketCode: string }>("/penitipan", { method: "POST", body: fd });
      toast(`Tiket ${created.ticketCode} berhasil dicatat`);
      setQuickCustodyOpen(false);
      setCustodyForm({ ownerName: "", identityNumber: "", phone: "", category: "Perlengkapan Kendaraan (Helm)", itemName: "", conditionNote: "" });
      setCustodyPhoto(null);
      loadSummary();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const handleQuickReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(reportForm).forEach(([k, v]) => fd.append(k, v));
      if (reportPhoto) fd.append("photo", reportPhoto);
      const created = await apiFetch<{ reportCode: string }>("/laporan", { method: "POST", body: fd });
      toast(`Laporan ${created.reportCode} berhasil dibuat`);
      setQuickReportOpen(false);
      setReportForm({ type: "TEMUAN", reporterName: "", phone: "", category: "Kunci Kendaraan", itemName: "", locationNote: "", description: "" });
      setReportPhoto(null);
      loadSummary();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const handleQuickMutasiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/mutasi", { method: "POST", body: JSON.stringify(mutasiForm) });
      toast("Catatan mutasi shift disimpan");
      setQuickMutasiOpen(false);
      setMutasiForm({ shiftName: "Shift 1 Pagi", badgeLabel: "Disahkan", activityTitle: "", notes: "" });
      loadSummary();
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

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

  const mapCustodyCard = (c: DashboardResponse["custodyRecent"][number], icon: typeof Shield) => {
    const time = new Date(c.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
    const statusLabel = c.status === "SIAP_DIAMBIL" ? "Siap Diambil" : c.status === "SUDAH_DIAMBIL" ? "Sudah Diambil" : "Tersimpan Aman";
    const badge = c.status === "SIAP_DIAMBIL" ? "Siap Diambil" : c.status === "SUDAH_DIAMBIL" ? "Sudah Diambil" : "Dititipkan";
    const tone = (c.status === "SIAP_DIAMBIL" ? "amber" : c.status === "SUDAH_DIAMBIL" ? "emerald" : "sky") as "amber" | "emerald" | "sky";
    const detail: DetailItem = {
      id: c.id,
      kind: "custody",
      code: c.ticketCode,
      title: c.itemName,
      owner: c.ownerName,
      identityOrType: c.identityNumber,
      contact: c.phone || "-",
      category: c.category,
      location: c.conditionNote || "Pos Utama",
      rawStatus: c.status,
      statusLabel,
      tone,
      photoLabel: c.photoLabel,
      note: c.conditionNote,
      officerText: c.officer ? `${c.officer.fullName} (ID: ${c.officer.id})` : null,
      time,
      href: "/penitipan",
    };
    return {
      code: c.ticketCode,
      badge,
      tone,
      title: c.itemName,
      owner: `${c.ownerName} (${c.identityNumber})`,
      contact: c.phone,
      location: "Penitipan · Pos Utama",
      photoLabel: c.photoLabel,
      time,
      href: "/penitipan",
      icon,
      detail,
    };
  };

  const cards = [
    ...(data?.custodyRecent.slice(0, 1).map((c) => mapCustodyCard(c, Shield)) ?? []),
    ...(data?.reportsRecent.slice(0, 1).map((r) => {
      const time = new Date(r.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
      const statusLabel =
        r.status === "DITEMUKAN"
          ? "Ditemukan (Siap Diambil)"
          : r.status === "SELESAI"
          ? "Selesai Diserahkan"
          : r.status === "DIPROSES"
          ? "Dalam Penanganan"
          : "Menunggu Tindak Lanjut";
      const tone = (r.status === "DITEMUKAN" || r.status === "SELESAI" ? "emerald" : r.status === "DIPROSES" ? "amber" : "sky") as "emerald" | "amber" | "sky";
      const detail: DetailItem = {
        id: r.id,
        kind: "report",
        code: r.reportCode,
        title: r.itemName,
        owner: r.reporterName,
        identityOrType: `${r.type === "TEMUAN" ? "Barang Temuan" : "Barang Hilang"} • ${r.category}`,
        contact: r.phone || "-",
        category: r.category,
        location: r.locationNote,
        rawStatus: r.status,
        statusLabel,
        tone,
        photoLabel: r.photoLabel,
        note: r.description,
        officerText: null,
        time,
        href: "/laporan",
      };
      return {
        code: r.reportCode,
        badge: r.status === "DITEMUKAN" ? "Ditemukan" : r.status,
        tone: "sky" as const,
        title: r.itemName,
        owner: r.reporterName,
        contact: r.phone || "-",
        location: `Laporan Barang · ${r.locationNote}`,
        photoLabel: r.photoLabel,
        time,
        href: "/laporan",
        icon: Key,
        detail,
      };
    }) ?? []),
    ...(data?.custodyRecent.slice(1, 2).map((c) => mapCustodyCard(c, Umbrella)) ?? []),
  ];

  return (
    <DashboardShell title="Ringkasan keamanan">
      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Petugas satpam"
          value={String(data?.metrics.activeOfficers ?? 3).padStart(2, "0")}
          sublabel="Status aktif bertugas"
          accentColor="bg-sky-500"
          loading={loading}
        />
        <MetricCard
          label="Layanan tercatat"
          value={String(data?.metrics.visitorsTotal ?? 0).padStart(2, "0")}
          sublabel="Penitipan & laporan barang"
          accentColor="bg-emerald-500"
          loading={loading}
        />
        <MetricCard
          label="Barang dititipkan"
          value={String(data?.metrics.custodyActive ?? 3).padStart(2, "0")}
          sublabel={`${data?.metrics.custodyReady ?? 1} siap diambil`}
          accentColor="bg-violet-500"
          loading={loading}
        />
        <MetricCard
          label="Laporan barang"
          value={String(data?.metrics.openReports ?? 3).padStart(2, "0")}
          sublabel={`${data?.metrics.inProgressReports ?? 0} proses tindak lanjut`}
          accentColor="bg-rose-500"
          loading={loading}
        />
      </div>

      {/* Aktivitas Terkini */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold">Aktivitas Terkini & Transaksi Pelayanan</h2>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Live
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Data transaksi real-time sistem keamanan dan pelayanan satpam
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadSummary(true)}
              disabled={refreshing}
              aria-label="Muat ulang ringkasan"
              className="group inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold sentinel-card cursor-pointer hover:bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] active:scale-[0.97] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-sky-700 dark:text-sky-400 transition-transform duration-300 group-hover:rotate-45 ${refreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Segarkan</span>
            </button>
            <div className="inline-flex rounded-xl p-1 sentinel-card">
              <button
                onClick={() => setViewMode("card")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] ${
                  viewMode === "card"
                    ? "bg-blue-600 text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Tampilan Kartu
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] ${
                  viewMode === "list"
                    ? "bg-blue-600 text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <List className="w-3.5 h-3.5" /> Tampilan List
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="sentinel-card rounded-2xl overflow-hidden p-4 space-y-3">
                <div className="h-24 w-full rounded-xl sentinel-skeleton" />
                <div className="h-4 w-3/4 rounded-md sentinel-skeleton" />
                <div className="h-3 w-1/2 rounded-md sentinel-skeleton" />
                <div className="h-3 w-2/3 rounded-md sentinel-skeleton" />
              </div>
            ))}
          </div>
        ) : viewMode === "card" ? (
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {cards.map((c, idx) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.code}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  onClick={() => setDetailItem(c.detail)}
                  className="sentinel-card sentinel-card-interactive sentinel-fade-up cursor-pointer rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div className="h-28 bg-[var(--bg-thumb)] border-b border-[var(--border-subtle)] p-3 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyText(c.code, `card-${c.code}`, "Kode aktivitas");
                        }}
                        title="Salin kode"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-sky-500/50 active:scale-95 transition-all"
                      >
                        <span>{c.code}</span>
                        {copiedKey === `card-${c.code}` ? (
                          <Check className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <Copy className="w-2.5 h-2.5 text-[var(--text-secondary)]" />
                        )}
                      </button>
                      <StatusBadge label={c.badge} tone={c.tone} />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-10 h-10 rounded-full bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-700 dark:text-sky-400">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] text-[var(--text-secondary)] font-mono">{c.photoLabel}</span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <h3 className="text-sm font-bold leading-snug">{c.title}</h3>
                      <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{c.owner}</span>
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{c.contact}</span>
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                        {c.href === "/penitipan" ? (
                          <ClipboardList className="w-3.5 h-3.5 shrink-0 text-sky-700 dark:text-sky-400" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-sky-700 dark:text-sky-400" />
                        )}
                        <span className="truncate">{c.location}</span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[var(--text-secondary)] inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {c.time}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailItem(c.detail);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--bg-elevated)] hover:bg-blue-600/20 text-[var(--text-primary)] active:scale-[0.97] transition-all"
                        >
                          <Eye className="w-3 h-3 text-sky-700 dark:text-sky-400" />
                          <span>Detail</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="sentinel-card rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="py-3 px-4">Nama / Objek</th>
                  <th className="py-3 px-4">Foto</th>
                  <th className="py-3 px-4">Keterangan Barang</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {cards.map((c) => {
                  const Icon = c.icon;
                  return (
                    <tr key={c.code} className="hover:bg-[var(--bg-elevated)]/40">
                      <td className="py-3 px-4 font-semibold">{c.owner}</td>
                      <td className="py-3 px-4">
                        <div className="inline-flex flex-col items-center px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                          <Icon className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
                          <span className="text-[10px] font-bold mt-0.5">{c.code}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">{c.title}</td>
                      <td className="py-3 px-4"><StatusBadge label={c.badge} tone={c.tone} /></td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{c.time}</td>
                      <td className="py-3 px-4 text-right space-x-1.5">
                        <button
                          onClick={() => setDetailItem(c.detail)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] font-semibold"
                        >
                          <Eye className="w-3 h-3 text-sky-700 dark:text-sky-400" /> Detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Akses Cepat */}
      <div className="sentinel-card rounded-2xl p-4 sm:p-5 space-y-3">
        <h2 className="text-sm font-bold">Akses cepat</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setQuickCustodyOpen(true)}
            className="inline-flex items-center justify-center gap-2 h-11 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:opacity-95"
          >
            <Plus className="w-4 h-4" /> Catat penitipan
          </button>
          <button
            type="button"
            onClick={() => setQuickReportOpen(true)}
            className="inline-flex items-center justify-center gap-2 h-11 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-sky-500/50"
          >
            <FileText className="w-4 h-4 text-sky-700 dark:text-sky-400" /> Buat laporan
          </button>
          <button
            type="button"
            onClick={() => setQuickMutasiOpen(true)}
            className="inline-flex items-center justify-center gap-2 h-11 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-sky-500/50"
          >
            <ClipboardList className="w-4 h-4 text-sky-700 dark:text-sky-400" /> Buku Mutasi Shift
          </button>
        </div>
      </div>

      <Modal
        open={!!detailItem}
        onClose={() => setDetailItem(null)}
        title={
          detailItem
            ? detailItem.kind === "custody"
              ? `Detail Informasi Penitipan Barang (${detailItem.location})`
              : `Detail Laporan Barang Temuan / Hilang (${detailItem.code})`
            : ""
        }
        subtitle={
          detailItem?.kind === "custody"
            ? "Informasi lengkap registrasi data penitipan, identitas pemilik, dan foto fisik barang."
            : "Informasi investigasi, identitas pelapor, lokasi temuan, dan tindakan satpam."
        }
      >
        {detailItem && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  {detailItem.kind === "custody" ? "Nama Lengkap Penitip (Pengunjung)" : "Nama Pelapor / Penemu"}
                </span>
                <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)]">
                  {detailItem.owner}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  {detailItem.kind === "custody" ? "Nomor Identitas (KTP / NIM)" : "Jenis & Kategori Laporan"}
                </span>
                <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)]">
                  {detailItem.identityOrType}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  {detailItem.kind === "custody" ? "Nomor Telepon / WhatsApp" : "Nomor Kontak / WhatsApp"}
                </span>
                <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] flex items-center justify-between gap-2">
                  <span>{detailItem.contact}</span>
                  {detailItem.contact !== "-" && (
                    <button
                      type="button"
                      onClick={() => copyText(detailItem.contact, `modal-phone-${detailItem.code}`, "Nomor WhatsApp")}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-sky-500/50 active:scale-95 transition-all shrink-0"
                    >
                      {copiedKey === `modal-phone-${detailItem.code}` ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span className="text-emerald-600 dark:text-emerald-400">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  {detailItem.kind === "custody" ? "Kategori & Lokasi Penyimpanan" : "Status Penanganan Laporan"}
                </span>
                <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm font-medium flex items-center">
                  {detailItem.kind === "custody" ? (
                    <span className="font-semibold text-sky-600 dark:text-sky-400">
                      {detailItem.category} • {detailItem.location}
                    </span>
                  ) : (
                    <StatusBadge label={detailItem.statusLabel} tone={detailItem.tone} />
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  {detailItem.kind === "custody" ? "Nama / Rincian Barang" : "Nama Barang & Spesifikasi"}
                </span>
                <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)]">
                  {detailItem.title}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  {detailItem.kind === "custody" ? "Status Penitipan" : "Lokasi Penemuan / Kejadian"}
                </span>
                <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm font-medium flex items-center">
                  {detailItem.kind === "custody" ? (
                    <StatusBadge label={detailItem.statusLabel} tone={detailItem.tone} />
                  ) : (
                    <span className="text-[var(--text-primary)]">{detailItem.location}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Foto Fisik Barang */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                {detailItem.kind === "custody"
                  ? "Foto Fisik Barang (Bukti Penerimaan Resmi)"
                  : "Foto Bukti Fisik Temuan Barang (Tersimpan di Pos)"}
              </span>
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-hidden flex flex-col sm:flex-row sm:items-stretch justify-between">
                <div className="flex items-center gap-3 p-3 flex-1 min-w-0">
                  {getUploadUrl(detailItem.photoLabel) ? (
                    <img
                      src={getUploadUrl(detailItem.photoLabel)!}
                      alt={detailItem.title}
                      className="w-14 h-12 rounded-lg object-cover border border-[var(--border-subtle)] shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-12 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col items-center justify-center gap-0.5 text-sky-600 dark:text-sky-400 shrink-0">
                      <Camera className="w-4 h-4" />
                      <span className="text-[9px] font-bold tracking-wider">FOTO</span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                      {detailItem.photoLabel}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                      {detailItem.kind === "custody"
                        ? "Foto diambil langsung via kamera pos satpam saat barang diserahkan ke pos satpam."
                        : "Tangkapan kamera pos satpam saat diamankan atau dilaporkan ke pos."}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-2.5 sm:py-0 bg-emerald-500/10 border-t sm:border-t-0 sm:border-l border-emerald-500/25 flex items-center justify-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{detailItem.kind === "custody" ? "SOP Terverifikasi" : "Bukti Valid"}</span>
                </div>
              </div>
            </div>

            {/* Catatan & Petugas Pemeriksa */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <div className={`${detailItem.officerText ? "sm:col-span-3" : "sm:col-span-5"} space-y-1`}>
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                  {detailItem.kind === "custody" ? "Catatan Kondisi Fisik Barang" : "Kronologi Temuan / Keterangan"}
                </span>
                <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]">
                  {detailItem.note || "Tidak ada catatan tambahan."}
                </div>
              </div>
              {detailItem.officerText && (
                <div className="sm:col-span-2 space-y-1">
                  <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
                    Petugas Satpam Pemeriksa
                  </span>
                  <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]">
                    {detailItem.officerText}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {detailItem.kind === "custody" ? "ID Registrasi" : "No Laporan"}: {detailItem.code} • Waktu: {detailItem.time}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 ml-auto">
                {((detailItem.kind === "custody" && detailItem.rawStatus !== "SUDAH_DIAMBIL") ||
                  (detailItem.kind === "report" && detailItem.rawStatus !== "SELESAI")) && (
                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label="Ubah status"
                      value={detailItem.rawStatus}
                      onChange={async (e) => {
                        const nextStatus = e.target.value;
                        try {
                          const endpoint =
                            detailItem.kind === "custody"
                              ? `/penitipan/${detailItem.id}`
                              : `/laporan/${detailItem.id}`;
                          await apiFetch(endpoint, {
                            method: "PATCH",
                            body: JSON.stringify({ status: nextStatus }),
                          });
                          toast(`Status ${detailItem.code} diperbarui`);
                          setDetailItem(null);
                          loadSummary(true);
                        } catch (err) {
                          toast((err as Error).message, { kind: "error" });
                        }
                      }}
                      className="sentinel-input rounded-xl px-3 py-2 text-xs font-semibold"
                    >
                      {detailItem.kind === "custody" ? (
                        <>
                          <option value="DITITIPKAN">Dititipkan</option>
                          <option value="SIAP_DIAMBIL">Siap Diambil</option>
                          <option value="SUDAH_DIAMBIL">Sudah Diambil</option>
                        </>
                      ) : (
                        <>
                          <option value="MENUNGGU">Menunggu</option>
                          <option value="DITEMUKAN">Ditemukan</option>
                          <option value="DIPROSES">Diproses</option>
                          <option value="SELESAI">Selesai</option>
                        </>
                      )}
                    </select>
                  </div>
                )}
                <button
                  onClick={() => setDetailItem(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-card)] text-[var(--text-primary)]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Akses Cepat: Catat Penitipan */}
      <Modal
        open={quickCustodyOpen}
        onClose={() => setQuickCustodyOpen(false)}
        title="Catat Penitipan Barang Baru"
        subtitle="Input cepat penitipan barang langsung dari Dashboard."
      >
        <form onSubmit={handleQuickCustodySubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Lengkap Penitip *</label>
              <input required value={custodyForm.ownerName} onChange={(e) => setCustodyForm({ ...custodyForm, ownerName: e.target.value })} placeholder="Nadia Putri" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nomor Identitas (NIM / KTP) *</label>
              <input required value={custodyForm.identityNumber} onChange={(e) => setCustodyForm({ ...custodyForm, identityNumber: e.target.value })} placeholder="NIM: 2241010082" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nomor WhatsApp *</label>
              <input required value={custodyForm.phone} onChange={(e) => setCustodyForm({ ...custodyForm, phone: e.target.value })} placeholder="0813-2890-4411" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Kategori Barang</label>
              <select value={custodyForm.category} onChange={(e) => setCustodyForm({ ...custodyForm, category: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option>Perlengkapan Kendaraan (Helm)</option>
                <option>Elektronik / Laptop</option>
                <option>Tas & Dokumen</option>
                <option>Aksesoris Pribadi</option>
                <option>Barang Bawaan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama / Rincian Barang *</label>
              <input required value={custodyForm.itemName} onChange={(e) => setCustodyForm({ ...custodyForm, itemName: e.target.value })} placeholder="Helm Full-Face NHK Predator" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Catatan Kondisi (Opsional)</label>
              <input value={custodyForm.conditionNote} onChange={(e) => setCustodyForm({ ...custodyForm, conditionNote: e.target.value })} placeholder="1 Unit · Kondisi Baik" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Foto Barang (Opsional · JPG/PNG/WEBP)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setCustodyPhoto(e.target.files?.[0] ?? null)}
              className="sentinel-input w-full rounded-xl px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-sky-700 dark:file:text-sky-400"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setQuickCustodyOpen(false)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white">Simpan Penitipan</button>
          </div>
        </form>
      </Modal>

      {/* Modal Akses Cepat: Buat Laporan */}
      <Modal
        open={quickReportOpen}
        onClose={() => setQuickReportOpen(false)}
        title="Buat Laporan Barang Baru"
        subtitle="Catat laporan barang hilang atau temuan langsung dari Dashboard."
      >
        <form onSubmit={handleQuickReportSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Jenis Laporan</label>
              <select value={reportForm.type} onChange={(e) => setReportForm({ ...reportForm, type: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option value="TEMUAN">Barang Temuan</option>
                <option value="HILANG">Barang Hilang</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Kategori</label>
              <select value={reportForm.category} onChange={(e) => setReportForm({ ...reportForm, category: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option>Kunci Kendaraan</option>
                <option>Dompet & Identitas</option>
                <option>Kartu Identitas</option>
                <option>Elektronik / Laptop</option>
                <option>Aksesoris Pribadi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Pelapor / Penemu *</label>
              <input required value={reportForm.reporterName} onChange={(e) => setReportForm({ ...reportForm, reporterName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">No. HP / WhatsApp</label>
              <input value={reportForm.phone} onChange={(e) => setReportForm({ ...reportForm, phone: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Barang *</label>
              <input required value={reportForm.itemName} onChange={(e) => setReportForm({ ...reportForm, itemName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Lokasi Temu / Hilang *</label>
              <input required value={reportForm.locationNote} onChange={(e) => setReportForm({ ...reportForm, locationNote: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Kronologi / Keterangan</label>
            <textarea rows={2} value={reportForm.description} onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })} placeholder="Ciri khusus barang atau kronologi singkat kejadian..." className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Foto Barang (Opsional · JPG/PNG/WEBP)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setReportPhoto(e.target.files?.[0] ?? null)}
              className="sentinel-input w-full rounded-xl px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-sky-700 dark:file:text-sky-400"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setQuickReportOpen(false)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white">Simpan Laporan</button>
          </div>
        </form>
      </Modal>

      {/* Modal Akses Cepat: Buku Mutasi Shift */}
      <Modal
        open={quickMutasiOpen}
        onClose={() => setQuickMutasiOpen(false)}
        title="Catat Serah Terima Shift Jaga"
        subtitle="Tambahkan entri baru ke Buku Mutasi Jaga langsung dari Dashboard."
      >
        <form onSubmit={handleQuickMutasiSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Shift / Area</label>
              <input value={mutasiForm.shiftName} onChange={(e) => setMutasiForm({ ...mutasiForm, shiftName: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Status</label>
              <select value={mutasiForm.badgeLabel} onChange={(e) => setMutasiForm({ ...mutasiForm, badgeLabel: e.target.value })} className="sentinel-input w-full rounded-xl px-3 py-2 text-sm">
                <option value="Disahkan">Disahkan</option>
                <option value="Patroli">Patroli</option>
                <option value="Tercatat">Tercatat</option>
                <option value="Info Shift">Info Shift</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Judul Kejadian / Serah Terima *</label>
            <input required value={mutasiForm.activityTitle} onChange={(e) => setMutasiForm({ ...mutasiForm, activityTitle: e.target.value })} placeholder="Serah Terima Shift Pagi → Siang" className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Catatan</label>
            <textarea rows={3} value={mutasiForm.notes} onChange={(e) => setMutasiForm({ ...mutasiForm, notes: e.target.value })} placeholder="Kondisi pos dan perlengkapan..." className="sentinel-input w-full rounded-xl px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setQuickMutasiOpen(false)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]">Batal</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white">Simpan ke Mutasi</button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
