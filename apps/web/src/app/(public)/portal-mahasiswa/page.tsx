"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  GraduationCap,
  MapPin,
  Moon,
  Phone,
  Search,
  Shield,
  Sun,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/components/ToastProvider";
import { Modal, StatusBadge } from "@/components/ui/Primitives";

interface ReportSummary {
  id: number;
  reportCode: string;
  itemName: string;
  locationNote: string;
  status: string;
  category: string;
}

interface CustodySummary {
  id: number;
  ticketCode: string;
  itemName: string;
  ownerName: string;
  rackCode: string;
  status: string;
}

export default function PortalMahasiswaPage() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [foundItems, setFoundItems] = useState<ReportSummary[]>([]);
  const [query, setQuery] = useState("");
  const [trackResults, setTrackResults] = useState<{ custody: CustodySummary[]; reports: ReportSummary[] } | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [form, setForm] = useState({
    reporterName: "",
    identityNumber: "",
    phone: "",
    category: "Dompet & Identitas",
    itemName: "",
    locationNote: "",
    description: "",
  });

  useEffect(() => {
    apiFetch<{ foundShowcase: ReportSummary[] }>("/public/summary")
      .then((res) => {
        setFoundItems(res.foundShowcase);
      })
      .catch(() => {});
  }, []);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      const res = await apiFetch<{ custody: CustodySummary[]; reports: ReportSummary[] }>(
        `/public/track?q=${encodeURIComponent(query.trim())}`
      );
      setTrackResults(res);
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  };

  const clearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const handleSelfReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("reporterName", form.reporterName);
      fd.append("identityNumber", form.identityNumber);
      fd.append("phone", form.phone);
      fd.append("category", form.category);
      fd.append("itemName", form.itemName);
      fd.append("locationNote", form.locationNote);
      fd.append("description", form.description);
      if (photoFile) {
        fd.append("photo", photoFile);
      }

      const created = await apiFetch<ReportSummary>("/public/report", {
        method: "POST",
        body: fd,
      });
      toast(`Laporan ${created.reportCode} berhasil dikirim!`, {
        description: "Petugas pos keamanan akan segera memverifikasi dan mencocokkan barang temuan.",
      });
      setReportModalOpen(false);
      clearPhoto();
      setForm({
        reporterName: "",
        identityNumber: "",
        phone: "",
        category: "Dompet & Identitas",
        itemName: "",
        locationNote: "",
        description: "",
      });
    } catch (err) {
      toast((err as Error).message, { kind: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen sentinel-page-bg text-[var(--text-primary)]">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/90 backdrop-blur-md">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold leading-none">SENTINEL</p>
              <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 tracking-wider mt-0.5">
                PORTAL MAHASISWA
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[var(--text-secondary)]">
            <Link href="/" className="hover:text-[var(--text-primary)]">Beranda</Link>
            <a href="#etalase" className="hover:text-[var(--text-primary)]">Barang Temuan</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
              className="p-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-sky-700 dark:text-sky-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
            </button>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
              <span>Portal Satpam</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero + Self Service Search */}
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
            <GraduationCap className="w-3.5 h-3.5" />
            PORTAL RESMI MAHASISWA & CIVITAS
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            Layanan Mandiri Terpadu Mahasiswa{" "}
            <span className="text-sky-700 dark:text-sky-400 block">Cek Status Penitipan & Pantau Barang Temuan</span>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Portal resmi mahasiswa dan civitas akademika UIN SAIZU Purwokerto untuk mengecek
            status penitipan barang di Pos Utama, melihat daftar barang temuan kampus,
            dan membuat laporan kehilangan mandiri dari ponsel.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#etalase"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
            >
              <Search className="w-4 h-4" /> Cek Barang Temuan
            </a>
            <button
              onClick={() => setReportModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              Buat Laporan Kehilangan Mandiri
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1"><Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> Bebas Biaya (100% Gratis)</span>
            <span className="inline-flex items-center gap-1"><Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> Cukup Scan KTM / KTP Asli</span>
          </div>
        </div>

        {/* Self-Service Card */}
        <div className="lg:col-span-6">
          <div className="sentinel-card rounded-2xl p-5 sm:p-6 space-y-4">
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">LAYANAN MANDIRI MAHASISWA</span>
            <div>
              <h2 className="text-lg font-bold">Cek Tiket QR & Status Barang Temuan</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Masukkan kode tiket penitipan (mis. T-024) atau kata kunci barang yang hilang.
              </p>
            </div>

            <form onSubmit={handleTrack} className="flex gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Contoh: T-024, LAP-019, atau Dompet..."
                className="sentinel-input flex-1 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
              >
                Cari
              </button>
            </form>

            {trackResults && (
              <div className="rounded-xl p-3.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2 text-xs">
                <p className="font-semibold text-sky-700 dark:text-sky-400">
                  Hasil Pencarian ({trackResults.custody.length + trackResults.reports.length} ditemukan)
                </p>
                {trackResults.custody.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-1 border-b border-[var(--border-subtle)] last:border-0">
                    <div>
                      <span className="font-bold">{c.ticketCode}</span> · {c.itemName} ({c.rackCode})
                    </div>
                    <StatusBadge label={c.status} />
                  </div>
                ))}
                {trackResults.reports.map((r) => (
                  <div key={r.id} className="flex items-center justify-between py-1 border-b border-[var(--border-subtle)] last:border-0">
                    <div>
                      <span className="font-bold">{r.reportCode}</span> · {r.itemName} ({r.locationNote})
                    </div>
                    <StatusBadge label={r.status} tone="emerald" />
                  </div>
                ))}
                {trackResults.custody.length === 0 && trackResults.reports.length === 0 && (
                  <p className="text-[var(--text-secondary)]">Tidak ditemukan data yang cocok.</p>
                )}
              </div>
            )}

            <div className="rounded-xl p-3.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold">Pos Utama UIN SAIZU</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Layanan Penitipan & Klaim Barang · Siaga 24 Jam
                </p>
              </div>
              <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 shrink-0">
                ● AKTIF
              </span>
            </div>

            <button
              onClick={() => setReportModalOpen(true)}
              className="w-full py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              Buat Laporan Kehilangan Mandiri Sekarang
            </button>
          </div>
        </div>
      </section>

      {/* Etalase Barang Temuan */}
      <section id="etalase" className="w-full px-4 sm:px-8 lg:px-12 pb-16 space-y-5">
        <div>
          <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">DAFTAR BARANG TEMUAN KAMPUS</span>
          <h2 className="text-xl font-bold mt-0.5">Barang temuan terbaru yang siap diklaim mahasiswa di pos satpam</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {foundItems.map((item) => (
            <div key={item.id} className="sentinel-card sentinel-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <StatusBadge label={item.status} tone="emerald" />
                  <span className="text-[11px] font-mono text-[var(--text-secondary)]">{item.reportCode}</span>
                </div>
                <h3 className="text-base font-bold">{item.itemName}</h3>
                <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" /> {item.locationNote}
                </p>
              </div>
              <button
                onClick={() =>
                  toast(`Silakan datangi Pos Satpam dengan membawa KTM asli`, {
                    kind: "info",
                    description: `Sebutkan kode laporan ${item.reportCode} (${item.itemName}) kepada petugas jaga.`,
                  })
                }
                className="w-full py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30 inline-flex items-center justify-center gap-1.5"
              >
                <span>Ajukan Klaim & Bawa KTM</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Hotline */}
        <div className="sentinel-card rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-6">
          <div>
            <p className="text-sm font-bold">Kehilangan Barang atau Menemukan Barang Tercecer?</p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Datangi Pos Utama atau hubungi Hotline Keamanan Civitas UIN SAIZU 24 Jam.
            </p>
          </div>
          <a
            href="tel:0281635624"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
          >
            <Phone className="w-4 h-4 text-sky-700 dark:text-sky-400" /> Hotline: (0281) 635624
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/40 pt-12 pb-8">
        <div className="w-full px-4 sm:px-8 lg:px-12 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
            <div className="space-y-3">
              <p className="text-sm font-bold tracking-wide text-[var(--text-primary)]">SENTINEL — LAYANAN MAHASISWA</p>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                Portal Layanan Mandiri Penitipan Barang & Keterbukaan Barang Temuan Mahasiswa UIN Prof. K.H. Saifuddin Zuhri Purwokerto.
              </p>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                STATUS SISTEM: NORMAL SIAGA 24/7
              </span>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider">LAYANAN MAHASISWA</p>
              <ul className="space-y-2 text-[var(--text-secondary)]">
                <li>• Cek Status Penitipan & Tiket QR</li>
                <li>• Daftar Barang Temuan Kampus</li>
                <li>• Formulir Lapor Mandiri Kehilangan</li>
                <li>• Panduan Pengambilan & Klaim Barang</li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider">POS PENGAMANAN</p>
              <ul className="space-y-2 text-[var(--text-secondary)]">
                <li>Pos Utama UIN SAIZU Purwokerto</li>
                <li>Layanan Penitipan & Laporan Barang</li>
                <li>Siaga 24 Jam · 3 Shift Jaga</li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider">KONTAK DARURAT</p>
              <ul className="space-y-2 text-[var(--text-secondary)]">
                <li>Hotline Satpam: (0281) 635624</li>
                <li>Jl. A. Yani No. 40A, Purwokerto</li>
                <li>Email: info@uinsaizu.ac.id</li>
                <li>Bantuan Cepat Posko: Pintu Masuk Utama</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
            <span>© 2026 Tim Pelayanan Keamanan Terpadu UIN SAIZU Purwokerto · Hak Cipta Dilindungi</span>
            <span className="font-semibold text-sky-700 dark:text-sky-400">SENTINEL PROTOCOL V2.4 · SECURE & VERIFIED</span>
          </div>
        </div>
      </footer>

      <Modal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Buat Laporan Kehilangan Mandiri"
        subtitle="Laporan akan langsung masuk ke sistem Command Center Pos Satpam UIN SAIZU."
      >
        <form onSubmit={handleSelfReport} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama Lengkap *</label>
              <input
                required
                value={form.reporterName}
                onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
                placeholder="Nama Mahasiswa / Civitas"
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">NIM / No. Identitas</label>
              <input
                value={form.identityNumber}
                onChange={(e) => setForm({ ...form, identityNumber: e.target.value })}
                placeholder="22410100xx"
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">No. WhatsApp</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="08xx-xxxx-xxxx"
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Kategori Barang</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              >
                <option>Dompet & Identitas</option>
                <option>Kunci Kendaraan</option>
                <option>Elektronik / Laptop</option>
                <option>Kartu Identitas</option>
                <option>Barang Pribadi</option>
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nama / Rincian Barang *</label>
              <input
                required
                value={form.itemName}
                onChange={(e) => setForm({ ...form, itemName: e.target.value })}
                placeholder="Mis. Dompet Kulit Hitam Eiger"
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Perkiraan Lokasi Hilang *</label>
              <input
                required
                value={form.locationNote}
                onChange={(e) => setForm({ ...form, locationNote: e.target.value })}
                placeholder="Mis. Perpustakaan Lt. 2"
                className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Ciri Khusus / Kronologi</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Jelaskan ciri fisik barang atau waktu terakhir terlihat..."
              className="sentinel-input w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Foto Referensi Barang <span className="text-[11px] font-normal">(Opsional)</span>
            </label>
            {photoPreview ? (
              <div className="relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 flex items-center gap-3">
                <img
                  src={photoPreview}
                  alt="Preview foto barang"
                  className="w-16 h-16 rounded-lg object-cover border border-[var(--border-subtle)] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold truncate text-[var(--text-primary)]">{photoFile?.name}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    Foto referensi siap dikirim bersama laporan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearPhoto}
                  aria-label="Hapus foto"
                  className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-rose-500 hover:bg-[var(--bg-card)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex items-center gap-3 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]/60 hover:border-emerald-500/50 px-3.5 py-2.5 cursor-pointer transition-colors">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Camera className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Pilih foto barang (jika ada)</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Tidak wajib — kosongkan jika tidak memiliki foto barang yang hilang.
                  </p>
                </div>
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReportModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-60"
            >
              {submitting ? "Mengirim..." : "Kirim Laporan"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
