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
  Video,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen sentinel-page-bg text-[var(--text-primary)]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/90 backdrop-blur-md">
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 h-20 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              {theme === "dark" ? <Sun className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" /> : <Moon className="w-3.5 h-3.5 text-blue-600" />}
              <span className="hidden sm:inline">{theme === "dark" ? "Mode Terang" : "Mode Gelap"}</span>
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-sm">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold tracking-wide leading-none">SENTINEL</p>
                <p className="text-[10px] font-semibold text-sky-700 dark:text-sky-400 tracking-wider mt-0.5">
                  KOMANDO PENGAMANAN UIN SAIZU
                </p>
              </div>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-xs font-medium text-[var(--text-secondary)]">
            <a href="#beranda" className="text-sky-700 dark:text-sky-400 font-semibold">Beranda</a>
            <a href="#layanan" className="hover:text-[var(--text-primary)]">Penitipan Barang</a>
            <a href="#alur" className="hover:text-[var(--text-primary)]">Alur Layanan</a>
            <a href="#pos" className="hover:text-[var(--text-primary)]">Pos Pengamanan</a>
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              NORMAL 24/7
            </span>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
            >
              <span>Masuk Portal Petugas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/portal-mahasiswa"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Portal Mahasiswa</span>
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
            mahasiswa, verifikasi laporan barang hilang & temu, serta integrasi pemantauan 16 kamera
            CCTV secara terkoordinasi di seluruh pos pengamanan.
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
                POS GERBANG UTAMA (HQ)
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">08 Pos</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold">Aktif</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">Patroli Siaga</p>
              </div>
              <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">100%</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-700 dark:text-sky-400 font-semibold">48 Slot</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">Dokumentasi Barang</p>
              </div>
              <div className="rounded-xl p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">16 Ch</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-700 dark:text-violet-400 font-semibold">1080p</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">CCTV Telemetry</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl p-4 bg-[#0A1120] border border-slate-800 text-slate-100 space-y-3">
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span className="text-rose-400">● LIVE 1080P</span>
                  <span className="text-slate-400">60 FPS</span>
                </div>
                <div className="aspect-video min-h-[140px] w-full rounded-lg border border-dashed border-slate-700 flex items-center justify-center text-xs text-sky-400 font-mono">
                  [ + ] TARGET LOCK: AMAN
                </div>
                <div>
                  <p className="text-xs font-semibold">CAM-01 · Pos Gerbang Utama</p>
                  <p className="text-[11px] text-emerald-400">Gerbang Masuk: Kondusif</p>
                </div>
              </div>
              <div className="rounded-xl p-4 bg-[#0A1120] border border-slate-800 text-slate-100 space-y-3">
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span className="text-rose-400">● LIVE 1080P</span>
                  <span className="text-slate-400">60 FPS</span>
                </div>
                <div className="aspect-video min-h-[140px] w-full rounded-lg border border-dashed border-slate-700 flex items-center justify-center text-xs text-sky-400 font-mono">
                  [ + ] AREA TERPANTAU
                </div>
                <div>
                  <p className="text-xs font-semibold">CAM-04 · Area Pos Barat</p>
                  <p className="text-[11px] text-sky-400">Zona Pos Barat: Terpantau</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Radio className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
              <span>Petugas shift siap melayani penitipan barang & laporan hilang di Pos Gerbang Utama & Pos Barat.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-card)]/50">
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {[
            { num: "08 Pos", tag: "100% Siaga", desc: "Pos Jaga Aktif · Patroli siaga 24 jam terkoordinasi" },
            { num: "48+ Kapasitas", tag: "Terenkripsi", desc: "Penitipan Aman · Dokumentasi foto fisik & verifikasi KTM" },
            { num: "16 Ch CCTV", tag: "1080p 60fps", desc: "Kamera HD Terpusat · Streaming pemantauan posko utama" },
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
              badge: "RAK POS T-001 s/d T-050",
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
              icon: Video,
              badge: "16 CHANNEL ONLINE LIVE",
              title: "Integrasi CCTV Live Kampus",
              desc: "Pengawasan visual terpusat di area gerbang utama, pos barat, rektorat, dan parkiran. Menghubungkan pantauan langsung dengan pos komando.",
              points: ["Kamera Live 1080p Telemetry", "Respon Patroli Cepat", "Deteksi Terpadu"],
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
            { step: "01", tag: "Pos Utama / Barat", title: "Datangi Pos Jaga", desc: "Mahasiswa atau tamu mendatangi pos jaga terdekat dengan membawa barang bawaan dan kartu identitas sah (KTM / KTP).", foot: "Bawa KTM / KTP Asli" },
            { step: "02", tag: "Validasi Digital", title: "Verifikasi & Foto Fisik", desc: "Petugas pos memverifikasi identitas pengguna dan memotret fisik barang secara langsung untuk arsip visual sistem keamanan.", foot: "Bukti Foto Real-time" },
            { step: "03", tag: "Enkripsi Kode Unik", title: "Terbitkan Kode Tiket", desc: "Sistem menerbitkan nomor rak pos dan kode unik pengaman. Barang ditempatkan di rak penyimpanan pos yang terpantau CCTV.", foot: "Tiket QR Otomatis" },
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

      {/* Sebaran Pos Jaga */}
      <section id="pos" className="w-full px-6 sm:px-10 lg:px-16 xl:px-20 pb-20 lg:pb-28 space-y-12">
        <div className="space-y-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Sebaran Pos Jaga & Sentra Layanan Keamanan</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-2">
              8 titik pos strategis terhubung jaringan komunikasi & telemetry CCTV kampus UIN SAIZU
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { name: "Pos Gerbang Utama (HQ)", status: "SIAGA 24/7", desc: "Markas komando induk pengamanan, monitoring 16 channel CCTV, dan posko patroli utama.", meta: "4 Kamera · 6 Petugas Shift" },
            { name: "Pos Barat & Penitipan", status: "AKTIF 24 JAM", desc: "Pusat penitipan 48 slot penitipan barang mahasiswa, area pos penjagaan gedung fakultas.", meta: "Rak Pos T-001 s/d T-050 · 4 Petugas" },
            { name: "Pos Gedung Rektorat", status: "SIAGA 24/7", desc: "Pengamanan ring pimpinan kampus, registrasi tamu kedinasan, dan area lobi rektorat.", meta: "5 Kamera · 3 Petugas Shift" },
            { name: "Pos Parkir Terpadu Timur", status: "KONTROL STNK", desc: "Pemeriksaan STNK kendaraan bermotor mahasiswa dan dosen, pemantauan CCTV pintu timur.", meta: "3 Kamera · Pintu Masuk / Keluar" },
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
              Petugas satpam kami siaga 24 jam penuh di seluruh pos kampus UIN SAIZU.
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
                <li>• Penitipan Barang Mahasiswa (T-001 - T-050)</li>
                <li>• Pencatatan Laporan Barang Hilang / Temuan</li>
                <li>• Integrasi Monitoring CCTV 16 Channel</li>
                <li>• Verifikasi SOP Serah Terima Barang</li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider">POS PENGAMANAN</p>
              <ul className="space-y-2 text-[var(--text-secondary)]">
                <li>Pos Gerbang Utama (Command HQ)</li>
                <li>Pos Barat & Penitipan Mahasiswa</li>
                <li>Pos Gedung Rektorat & Administrasi</li>
                <li>Pos Parkir Terpadu Timur</li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider">KONTAK DARURAT</p>
              <ul className="space-y-2 text-[var(--text-secondary)]">
                <li>Hotline Satpam: (0281) 635624</li>
                <li>Jl. A. Yani No. 40A, Purwokerto</li>
                <li>Email: keamanan@uinsaizu.ac.id</li>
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
