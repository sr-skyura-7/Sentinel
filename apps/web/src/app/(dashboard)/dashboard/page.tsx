"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Clock,
  Eye,
  FileText,
  Key,
  LayoutGrid,
  List,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Shield,
  Umbrella,
  User,
  Video,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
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
  };
  custodyRecent: Array<{
    id: number;
    ticketCode: string;
    ownerName: string;
    identityNumber: string;
    phone: string;
    itemName: string;
    rackCode: string;
    photoLabel: string;
    status: string;
    createdAt: string;
  }>;
  reportsRecent: Array<{
    id: number;
    reportCode: string;
    reporterName: string;
    phone: string | null;
    itemName: string;
    locationNote: string;
    photoLabel: string;
    status: string;
    createdAt: string;
  }>;
  cameras: Array<{
    id: number;
    camCode: string;
    name: string;
    location: string;
    status: string;
  }>;
}

export default function DashboardPage() {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [detailItem, setDetailItem] = useState<{ code: string; title: string; owner: string; loc: string; status: string } | null>(null);

  useEffect(() => {
    apiFetch<DashboardResponse>("/dashboard/summary")
      .then(setData)
      .catch((err) => toast((err as Error).message, { kind: "error" }));
  }, [toast]);

  const cards = [
    ...(data?.custodyRecent.slice(0, 1).map((c) => ({
      code: c.ticketCode,
      badge: c.status === "SIAP_DIAMBIL" ? "Siap Diambil" : "Dititipkan",
      tone: (c.status === "SIAP_DIAMBIL" ? "amber" : "sky") as "amber" | "sky",
      title: c.itemName,
      owner: `${c.ownerName} (${c.identityNumber})`,
      contact: c.phone,
      location: `Penitipan · ${c.rackCode}`,
      photoLabel: c.photoLabel,
      time: new Date(c.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB",
      href: "/penitipan",
      icon: Shield,
    })) ?? []),
    ...(data?.reportsRecent.slice(0, 1).map((r) => ({
      code: r.reportCode,
      badge: r.status === "DITEMUKAN" ? "Ditemukan" : r.status,
      tone: "sky" as const,
      title: r.itemName,
      owner: r.reporterName,
      contact: r.phone || "-",
      location: `Laporan Barang · ${r.locationNote}`,
      photoLabel: r.photoLabel,
      time: new Date(r.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB",
      href: "/laporan",
      icon: Key,
    })) ?? []),
    ...(data?.custodyRecent.slice(1, 2).map((c) => ({
      code: c.ticketCode,
      badge: c.status === "SIAP_DIAMBIL" ? "Siap Diambil" : "Dititipkan",
      tone: (c.status === "SIAP_DIAMBIL" ? "amber" : "sky") as "amber" | "sky",
      title: c.itemName,
      owner: `${c.ownerName} (${c.identityNumber})`,
      contact: c.phone,
      location: `Penitipan · ${c.rackCode}`,
      photoLabel: c.photoLabel,
      time: new Date(c.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB",
      href: "/penitipan",
      icon: Umbrella,
    })) ?? []),
    ...(data?.cameras.slice(0, 1).map((cam) => ({
      code: cam.camCode,
      badge: "Online Live",
      tone: "emerald" as const,
      title: `${cam.camCode} · ${cam.name}`,
      owner: "Operator CCTV Posko",
      contact: "Simulasi Live Stream 1080P",
      location: cam.location,
      photoLabel: "Feed_CAM01_Live.jpg",
      time: "15.06 WIB",
      href: "/cctv",
      icon: Video,
    })) ?? []),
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
        />
        <MetricCard
          label="Data pengunjung"
          value={String(data?.metrics.visitorsTotal ?? 24).padStart(2, "0")}
          sublabel="Terdaftar di sistem"
          accentColor="bg-emerald-500"
        />
        <MetricCard
          label="Barang dititipkan"
          value={String(data?.metrics.custodyActive ?? 3).padStart(2, "0")}
          sublabel={`${data?.metrics.custodyReady ?? 1} siap diambil`}
          accentColor="bg-violet-500"
        />
        <MetricCard
          label="Laporan barang"
          value={String(data?.metrics.openReports ?? 3).padStart(2, "0")}
          sublabel="1 proses tindak lanjut"
          accentColor="bg-rose-500"
        />
      </div>

      {/* Aktivitas Terkini */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Aktivitas Terkini & Transaksi Pelayanan</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Data transaksi real-time sistem keamanan dan pelayanan satpam
            </p>
          </div>
          <div className="inline-flex rounded-xl p-1 sentinel-card">
            <button
              onClick={() => setViewMode("card")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === "card"
                  ? "bg-blue-600 text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Tampilan Kartu
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === "list"
                  ? "bg-blue-600 text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <List className="w-3.5 h-3.5" /> Tampilan List
            </button>
          </div>
        </div>

        {viewMode === "card" ? (
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.code}
                  onClick={() => setDetailItem({ code: c.code, title: c.title, owner: c.owner, loc: c.location, status: c.badge })}
                  className="sentinel-card sentinel-card-interactive cursor-pointer rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div className="h-28 bg-[var(--bg-thumb)] border-b border-[var(--border-subtle)] p-3 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                        {c.code}
                      </span>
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
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-sky-700 dark:text-sky-400" /> <span className="truncate">{c.location}</span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[var(--text-secondary)] inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {c.time}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={c.href}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-sky-500/40 text-sky-700 dark:text-sky-400 hover:bg-sky-500/10"
                        >
                          {c.code.startsWith("CAM") ? <Video className="w-3 h-3" /> : <Pencil className="w-3 h-3" />}
                          <span>{c.code.startsWith("CAM") ? "Pantau" : "Edit"}</span>
                        </Link>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailItem({ code: c.code, title: c.title, owner: c.owner, loc: c.location, status: c.badge });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--bg-elevated)] hover:bg-blue-600/20 text-[var(--text-primary)]"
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
                          onClick={() => setDetailItem({ code: c.code, title: c.title, owner: c.owner, loc: c.location, status: c.badge })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] font-semibold"
                        >
                          <Eye className="w-3 h-3 text-sky-700 dark:text-sky-400" /> Detail
                        </button>
                        <Link
                          href={c.href}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-500/40 text-sky-700 dark:text-sky-400 font-semibold"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </Link>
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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Link href="/penitipan" className="inline-flex items-center justify-center gap-2 h-11 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:opacity-95">
            <Plus className="w-4 h-4" /> Catat penitipan
          </Link>
          <Link href="/laporan" className="inline-flex items-center justify-center gap-2 h-11 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-sky-500/50">
            <FileText className="w-4 h-4 text-sky-700 dark:text-sky-400" /> Buat laporan
          </Link>
          <Link href="/cctv" className="inline-flex items-center justify-center gap-2 h-11 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-sky-500/50">
            <Video className="w-4 h-4 text-sky-700 dark:text-sky-400" /> Pantau CCTV
          </Link>
          <Link href="/mutasi" className="inline-flex items-center justify-center gap-2 h-11 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-sky-500/50">
            <ClipboardList className="w-4 h-4 text-sky-700 dark:text-sky-400" /> Buku Mutasi Shift
          </Link>
        </div>
      </div>

      <Modal open={!!detailItem} onClose={() => setDetailItem(null)} title={`Detail Aktivitas · ${detailItem?.code ?? ""}`} subtitle={detailItem?.title}>
        {detailItem && (
          <div className="space-y-3 text-sm">
            <div className="rounded-xl p-4 bg-[var(--bg-elevated)] space-y-2">
              <p><span className="text-[var(--text-secondary)]">Pemilik / Pelapor:</span> <strong>{detailItem.owner}</strong></p>
              <p><span className="text-[var(--text-secondary)]">Lokasi / Rak:</span> <strong>{detailItem.loc}</strong></p>
              <p><span className="text-[var(--text-secondary)]">Status:</span> <StatusBadge label={detailItem.status} /></p>
            </div>
            <div className="flex justify-end">
              <button onClick={() => setDetailItem(null)} className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white">Tutup</button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
