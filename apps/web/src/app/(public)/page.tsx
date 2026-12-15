"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Camera,
  Check,
  Clock,
  GraduationCap,
  Moon,
  Phone,
  Radio,
  Search,
  Shield,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen sentinel-page-bg text-[var(--text-primary)]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/90 backdrop-blur-md">
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-sm">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide leading-none">SENTINEL</p>
              <p className="text-[10px] font-semibold text-sky-700 dark:text-sky-400 tracking-wider mt-0.5">
                UIN SAIZU PURWOKERTO
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[var(--text-secondary)]">
            <a href="#layanan" className="hover:text-[var(--text-primary)]">Layanan</a>
            <a href="#alur" className="hover:text-[var(--text-primary)]">Alur</a>
            <a href="#pos" className="hover:text-[var(--text-primary)]">Pos Utama</a>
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
              href="/portal-mahasiswa"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <GraduationCap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Mahasiswa</span>
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
            >
              <span>Masuk Petugas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="beranda" className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 py-20 lg:py-28 grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        <div className="lg:col-span-5 space-y-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/30">
            <Shield className="w-3.5 h-3.5" />
            PROTOKOL PENGAMANAN DIGITAL V2.4
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
            Pelayanan Keamanan Kampus{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-500">
              Lebih Cepat, Terdata & Siaga 24 Jam
            </span>
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Portal resmi UIN Prof. K.H. Saifuddin Zuhri Purwokerto untuk pencatatan penitipan barang
            mahasiswa, verifikasi laporan barang hilang & temu, serta pencatatan buku mutasi jaga
            secara terkoordinasi di Pos Utama.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-colors"
            >
              <span>Masuk Portal Petugas</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/portal-mahasiswa"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold sentinel-card hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Portal Layanan Mahasiswa</span>
            </Link>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 pt-3 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> Enkripsi Data Penitipan</span>
            <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> Validasi KTM / KTP Mahasiswa</span>
            <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> Respon Cepat Terkoordinasi</span>
          </div>
        </div>

        {/* Live Telemetry Command Hub Card */}
        <div className="lg:col-span-7">
          <div className="sentinel-card rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                LIVE TELEMETRY COMMAND HUB
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                POS UTAMA
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">Pos Utama</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold">Aktif</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">Patroli Siaga</p>
              </div>
              <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">100%</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-700 dark:text-sky-400 font-semibold">Terdata</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">Dokumentasi Barang</p>
              </div>
              <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">3 Shift</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-700 dark:text-violet-400 font-semibold">24 Jam</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">Mutasi Jaga</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl p-4 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span className="text-emerald-700 dark:text-emerald-400">● SIAGA 24/7</span>
                  <span className="text-[var(--text-secondary)]">MARKAS KOMANDO</span>
                </div>
                <div>
                  <p className="text-sm font-bold">Pos Utama</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Pusat koordinasi patroli, buku mutasi shift, dan verifikasi tamu kampus.
                  </p>
                </div>
                <ul className="space-y-1.5 text-[11px] text-[var(--text-secondary)] pt-1 border-t border-[var(--border-subtle)]">
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Penitipan Barang & Tiket QR</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Pencatatan Buku Mutasi 3 Shift</li>
                </ul>
              </div>
              <div className="rounded-xl p-4 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span className="text-sky-700 dark:text-sky-400">● LAYANAN AKTIF</span>
                  <span className="text-[var(--text-secondary)]">SENTRA PENITIPAN</span>
                </div>
                <div>
                  <p className="text-sm font-bold">Layanan Pos Utama</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Sentra penitipan barang mahasiswa dan penanganan laporan hilang / temuan.
                  </p>
                </div>
                <ul className="space-y-1.5 text-[11px] text-[var(--text-secondary)] pt-1 border-t border-[var(--border-subtle)]">
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-sky-500 shrink-0" /> Penyimpanan Barang Terjaga</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-sky-500 shrink-0" /> Berita Acara Serah Terima Resmi</li>
                </ul>
              </div>
            </div>

            <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Radio className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
              <span>Petugas shift siap melayani penitipan barang & laporan hilang di Pos Utama.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-card)]/50">
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {[
            { num: "Pos Utama", tag: "100% Siaga", desc: "Pusat Layanan & Patroli · Siaga 24 jam terkoordinasi" },
            { num: "Tercatat Digital", tag: "Terenkripsi", desc: "Penitipan Aman · Dokumentasi foto fisik & verifikasi KTM" },
            { num: "3 Shift", tag: "24 Jam", desc: "Buku Mutasi Digital · Serah terima regu & catatan patroli pos" },
            { num: "< 5 Menit", tag: "Respon Cepat", desc: "Standar Layanan · Tanggap insiden & bantuan civitas" },
          ].map((m) => (
            <div key={m.num} className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">{m.num}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-400">{m.tag}</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tiga Layanan Utama */}
      <section id="layanan" className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 py-20 lg:py-24 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Tiga Layanan Utama Sistem Keamanan & Pelayanan Satpam</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-2">
              Pengelolaan terstandar SOP sistem informasi pengamanan kampus UIN SAIZU Purwokerto
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/30">
            TERVERIFIKASI SOP RESMI
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {[
            {
              icon: Camera,
              badge: "PENITIPAN TERDATA",
              title: "Penitipan Barang Aman di Pos",
              desc: "Layanan titip barang bawaan, helm, tas, dan laptop di pos satpam dengan kode unik tiket dan verifikasi foto fisik barang real-time.",
              points: ["Foto Bukti Fisik", "Verifikasi KTP / KTM", "Tiket QR Terenkripsi"],
            },
            {
              icon: Search,
              badge: "SISTEM REGISTRASI RESMI",
              title: "Laporan Barang Hilang & Ditemukan",
              desc: "Pencatatan resmi barang tercecer di lingkungan kampus. Membantu identifikasi cepat, auto-match, dan berita acara serah terima.",
              points: ["Pencatatan Cepat", "Validasi Kepemilikan", "Berita Acara Sah"],
            },
            {
              icon: Shield,
              badge: "BUKU MUTASI DIGITAL",
              title: "Buku Mutasi & Patroli Regu",
              desc: "Pencatatan serah terima shift pagi, siang, dan malam serta log patroli area kampus secara terstruktur dan teraudit.",
              points: ["Serah Terima Shift", "Log Patroli Kampus", "Riwayat Tersimpan"],
            },
          ].map((s) => (
            <div key={s.title} className="sentinel-card sentinel-card-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-400 flex items-center justify-center">
                    <s.icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                    {s.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold">{s.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{s.desc}</p>
              </div>
              <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap gap-3 text-[11px] text-[var(--text-secondary)]">
                {s.points.map((pt) => (
                  <span key={pt} className="inline-flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" /> {pt}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Alur Pelayanan SOP */}
      <section id="alur" className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 pb-20 lg:pb-24 space-y-10">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">Alur Pelayanan Penitipan & Pelaporan Terverifikasi</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Prosedur standar SOP di pos pengamanan UIN SAIZU yang teratur, transparan, dan terdata digital
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: "01", tag: "Pos Utama", title: "Datangi Pos Jaga", desc: "Mahasiswa atau tamu mendatangi Pos Utama dengan membawa barang bawaan dan kartu identitas sah (KTM / KTP).", foot: "Bawa KTM / KTP Asli" },
            { step: "02", tag: "Validasi Digital", title: "Verifikasi & Foto Fisik", desc: "Petugas pos memverifikasi identitas pengguna dan memotret fisik barang secara langsung untuk arsip visual sistem keamanan.", foot: "Bukti Foto Real-time" },
            { step: "03", tag: "Enkripsi Kode Unik", title: "Terbitkan Kode Tiket", desc: "Sistem menerbitkan kode tiket dan kode unik pengaman. Barang ditempatkan di area penyimpanan pos yang aman dan terjaga.", foot: "Tiket QR Otomatis" },
            { step: "04", tag: "Pencocokan Identitas", title: "Pengambilan & Serah Terima", desc: "Tunjukkan kode verifikasi dan identitas saat pengambilan. Petugas mencocokkan data dan menyelesaikan berita acara.", foot: "Berita Acara Resmi Sah" },
          ].map((item) => (
            <div key={item.step} className="sentinel-card sentinel-card-interactive rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-sky-700 dark:text-sky-400">{item.step}</span>
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                  {item.tag}
                </span>
              </div>
              <h3 className="text-sm font-bold">{item.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                <Check className="w-3 h-3" /> {item.foot}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Pos Pengamanan */}
      <section id="pos" className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 pb-20 lg:pb-28 space-y-12">
        <div className="space-y-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Pos Utama & Sentra Layanan Keamanan</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-2">
              Pusat layanan keamanan dan pengawasan terpadu kampus UIN SAIZU di Pos Utama
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
          {[
            { name: "Pos Utama · Komando & Patroli", status: "SIAGA 24/7", desc: "Markas komando pengamanan, pusat koordinasi shift, pencatatan buku mutasi, dan patroli kampus.", meta: "Pos Utama · Siaga 24 Jam" },
            { name: "Pos Utama · Penitipan & Laporan", status: "AKTIF 24 JAM", desc: "Pusat layanan penitipan barang mahasiswa serta penanganan laporan barang hilang dan temuan.", meta: "Pos Utama · Terdata Digital" },
          ].map((pos) => (
            <div key={pos.name} className="sentinel-card sentinel-card-interactive rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <Building2 className="w-5 h-5 text-sky-700 dark:text-sky-400" />
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  ● {pos.status}
                </span>
              </div>
              <h3 className="text-sm font-bold">{pos.name}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{pos.desc}</p>
              <p className="text-[11px] font-medium text-sky-700 dark:text-sky-400 pt-1">{pos.meta}</p>
            </div>
          ))}
          </div>
        </div>

        {/* Hotline Banner */}
        <div className="sentinel-card rounded-2xl p-8 sm:p-10 lg:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 dark:text-sky-400">
              <Clock className="w-3.5 h-3.5" /> SALURAN SIAGA CEPAT 24 JAM
            </span>
            <h3 className="text-xl font-bold">Butuh Bantuan Keamanan atau Kehilangan Barang?</h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Petugas satpam kami siaga 24 jam penuh di Pos Utama kampus UIN SAIZU.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="tel:0281635624"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
            >
              <Phone className="w-4 h-4 text-sky-700 dark:text-sky-400" /> Hotline: (0281) 635624
            </a>
            <Link
              href="/portal-mahasiswa"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
            >
              Lapor Kehilangan Mandiri <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/40 pt-16 pb-10">
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 space-y-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-xs">
            <div className="space-y-3">
              <p className="text-sm font-bold tracking-wide text-[var(--text-primary)]">SENTINEL UIN SAIZU</p>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                Sistem Informasi Manajemen Keamanan & Pelayanan Satpam Terpadu Universitas Islam Negeri Prof. K.H. Saifuddin Zuhri Purwokerto.
              </p>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                STATUS SISTEM: NORMAL SIAGA 24/7
              </span>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider">LAYANAN SISTEM</p>
              <ul className="space-y-2 text-[var(--text-secondary)]">
                <li>• Penitipan Barang Mahasiswa</li>
                <li>• Pencatatan Laporan Barang Hilang / Temuan</li>
                <li>• Buku Mutasi Shift & Patroli Pos</li>
                <li>• Verifikasi SOP Serah Terima Barang</li>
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
    </div>
  );
}
