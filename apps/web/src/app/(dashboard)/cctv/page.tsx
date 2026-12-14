"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Maximize2, Pause, Play, Rewind, Shield, WifiOff } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { MetricCard, Modal, StatusBadge } from "@/components/ui/Primitives";

interface CctvCamera {
  id: number;
  camCode: string;
  name: string;
  location: string;
  resolution: string;
  bitrate: string;
  telemetryLabel: string;
  status: "ONLINE" | "OFFLINE" | "MAINTENANCE";
}

export default function CctvPage() {
  const [cameras, setCameras] = useState<CctvCamera[]>([]);
  const [now, setNow] = useState("");
  const [liveModal, setLiveModal] = useState<CctvCamera | null>(null);
  const [playbackOpen, setPlaybackOpen] = useState(false);
  const [playbackMin, setPlaybackMin] = useState(45);
  const [playing, setPlaying] = useState(true);
  const [simulateErrorId, setSimulateErrorId] = useState<number | null>(null);

  useEffect(() => {
    apiFetch<{ cameras: CctvCamera[] }>("/cctv").then((res) => setCameras(res.cameras)).catch(() => {});
    const updateClock = () => {
      const d = new Date();
      setNow(d.toLocaleString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <DashboardShell title="Pemantauan CCTV">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Kamera tersedia" value={String(cameras.length).padStart(2, "0")} sublabel="Sesuai konfigurasi" accentColor="bg-sky-500" />
        <MetricCard label="Pos aktif" value="03" sublabel="Dalam jaringan" accentColor="bg-emerald-500" />
        <MetricCard label="Feed simulasi" value={String(cameras.length).padStart(2, "0")} sublabel="Mode simulasi live HUD" accentColor="bg-violet-500" />
        <MetricCard label="Lokasi" value="Kampus" sublabel="UIN SAIZU" accentColor="bg-rose-500" />
      </div>

      {/* Monitoring Container */}
      <div className="sentinel-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>MONITORING DISPLAY CCTV LIVE · {cameras.length} SALURAN STREAM (1080P / SIMULASI)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlaybackOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
            >
              <Rewind className="w-3.5 h-3.5" /> Playback Rekaman
            </button>
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-[var(--border-strong)] text-sky-700 dark:text-sky-400">
              Tampilan: Grid 2x2 (Semua Aktif)
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {cameras.map((cam) => {
            const isSimulatedError = simulateErrorId === cam.id || cam.status === "OFFLINE";
            return (
              <div
                key={cam.id}
                className="rounded-2xl bg-[#0A1120] border border-slate-800 text-slate-100 p-4 flex flex-col justify-between gap-4 min-h-[240px]"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold">
                    <span className={`w-2 h-2 rounded-full ${isSimulatedError ? "bg-rose-500" : "bg-emerald-400 animate-pulse"}`} />
                    <span>{isSimulatedError ? "OFFLINE" : "REC"}</span>
                    <span>{cam.camCode} · {cam.name}</span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">{now}</span>
                </div>

                {isSimulatedError ? (
                  <div className="flex-1 rounded-xl border border-dashed border-rose-500/40 bg-rose-950/20 flex flex-col items-center justify-center p-4 text-center gap-2">
                    <WifiOff className="w-6 h-6 text-rose-400" />
                    <p className="text-xs font-semibold text-rose-300">Koneksi Kamera Terputus (Simulasi Error)</p>
                    <button
                      onClick={() => setSimulateErrorId(null)}
                      className="px-3 py-1 rounded-lg text-[11px] font-semibold bg-rose-600 text-white"
                    >
                      Pulihkan Sinyal
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => setLiveModal(cam)}
                    className="flex-1 rounded-xl border border-dashed border-sky-500/30 bg-gradient-to-br from-slate-900 to-[#0B1730] flex flex-col items-center justify-center p-4 cursor-pointer hover:border-sky-400/60 transition-colors relative overflow-hidden"
                  >
                    <div className="flex items-center gap-2 text-xs font-mono text-sky-300">
                      <Shield className="w-4 h-4 text-emerald-400" />
                      <span>{cam.telemetryLabel}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-2">Klik frame untuk membuka Live Feed</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>Lokasi: {cam.location} · Bitrate: {cam.bitrate}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSimulateErrorId(isSimulatedError ? null : cam.id)}
                      className="text-amber-400 hover:underline inline-flex items-center gap-1"
                    >
                      <AlertTriangle className="w-3 h-3" /> {isSimulatedError ? "Normal" : "Tes Error"}
                    </button>
                    <button
                      onClick={() => setLiveModal(cam)}
                      className="text-sky-400 hover:underline inline-flex items-center gap-1 font-semibold"
                    >
                      <Maximize2 className="w-3 h-3" /> Live Feed
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="sentinel-card rounded-xl px-4 py-3 text-xs text-[var(--text-secondary)]">
        Mode Simulasi Aktif: Feed pratinjau menampilkan telemetri simulasi real-time dan siap dihubungkan ke URL RTSP/HLS NVR kampus.
      </div>

      {/* Live Feed Modal */}
      <Modal
        open={!!liveModal}
        onClose={() => setLiveModal(null)}
        title={`Live Feed · ${liveModal?.camCode ?? ""} — ${liveModal?.name ?? ""}`}
        subtitle={`Lokasi: ${liveModal?.location ?? ""} · Resolusi ${liveModal?.resolution ?? "1080P"}`}
        maxWidth="max-w-3xl"
      >
        {liveModal && (
          <div className="space-y-4">
            <div className="h-72 rounded-xl bg-[#070E1D] border border-slate-700 p-4 flex flex-col justify-between text-slate-100">
              <div className="flex items-center justify-between text-xs">
                <StatusBadge label="LIVE SIMULASI 1080P" tone="emerald" />
                <span className="font-mono text-slate-400">{now}</span>
              </div>
              <div className="text-center space-y-1">
                <p className="font-mono text-sm text-sky-400">[ + ] {liveModal.telemetryLabel}</p>
                <p className="text-xs text-slate-400">Bitrate Stabil: {liveModal.bitrate} · Frame Rate: 60 FPS</p>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Pos Terkait: {liveModal.location}</span>
                <button onClick={() => setPlaying(!playing)} className="px-3 py-1 rounded-lg bg-slate-800 text-slate-100 inline-flex items-center gap-1">
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {playing ? "Jeda Feed" : "Lanjutkan"}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Playback Investigasi Modal */}
      <Modal
        open={playbackOpen}
        onClose={() => setPlaybackOpen(false)}
        title="Playback Investigasi Rekaman CCTV"
        subtitle="Telusuri timeline rekaman 24 jam terakhir pada pos pengamanan."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="h-56 rounded-xl bg-[#070E1D] border border-slate-700 flex flex-col items-center justify-center text-slate-200 p-4">
            <p className="font-mono text-sm text-sky-400">ARSHIP NVR · CAM-01 · {String(Math.floor(playbackMin / 60) + 8).padStart(2, "0")}:{String(playbackMin % 60).padStart(2, "0")}:00 WIB</p>
            <p className="text-xs text-slate-400 mt-1">Simulasi playback arsip lokal (Retensi 30 Hari)</p>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[var(--text-secondary)]">
              <span>08:00 WIB</span>
              <span>Timeline Investigasi</span>
              <span>16:00 WIB</span>
            </div>
            <input
              type="range"
              min={0}
              max={480}
              value={playbackMin}
              onChange={(e) => setPlaybackMin(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>
        </div>
      </Modal>
    </DashboardShell>
  );
}
