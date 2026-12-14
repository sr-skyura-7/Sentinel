import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('sentinel123', 10);

  // 1. Officers
  const officers = [
    {
      employeeCode: 'NRP 0108',
      fullName: 'Budi Santoso',
      email: 'petugas@uin-saizu.ac.id',
      passwordHash,
      phone: '0811-2900-0108',
      role: 'KOMANDAN' as const,
      squadName: 'Shift Pagi (07:00–15:00)',
      postName: 'Pos Gerbang Utama',
      status: 'AKTIF' as const,
    },
    {
      employeeCode: 'NRP 0114',
      fullName: 'Agus Setiawan',
      email: 'agus.setiawan@uin-saizu.ac.id',
      passwordHash,
      phone: '0813-4400-0114',
      role: 'SATPAM' as const,
      squadName: 'Shift Pagi (07:00–15:00)',
      postName: 'Pos Barat',
      status: 'AKTIF' as const,
    },
    {
      employeeCode: 'NRP 0203',
      fullName: 'Rendi Saputra',
      email: 'rendi.saputra@uin-saizu.ac.id',
      passwordHash,
      phone: '0815-5500-0203',
      role: 'OPERATOR_CCTV' as const,
      squadName: 'Shift Siang (15:00–23:00)',
      postName: 'Ruang Pantau CCTV',
      status: 'AKTIF' as const,
    },
    {
      employeeCode: 'NRP 0219',
      fullName: 'Hendra Wijaya',
      email: 'hendra.wijaya@uin-saizu.ac.id',
      passwordHash,
      phone: '0817-6600-0219',
      role: 'SATPAM' as const,
      squadName: 'Shift Malam (23:00–07:00)',
      postName: 'Pos Rektorat',
      status: 'CUTI' as const,
    },
  ];

  for (const o of officers) {
    await prisma.officer.upsert({
      where: { email: o.email },
      update: {},
      create: o,
    });
  }

  // 2. Custody Items
  const custody = [
    {
      ticketCode: 'T-024',
      ownerName: 'Nadia Putri',
      identityNumber: 'NIM: 2241010082',
      phone: '0813-2890-4411',
      category: 'Perlengkapan Kendaraan (Helm)',
      itemName: 'Helm Full-Face NHK Predator',
      rackCode: 'Rak Pos T-024 (1 Unit)',
      conditionNote: 'Ada goresan halus di sisi kanan, stiker UIN di kaca visor',
      photoLabel: 'Helm_NHK_T024.jpg',
      status: 'DITITIPKAN' as const,
      postName: 'Pos Gerbang Utama',
      officerName: 'Rizky Pratama',
    },
    {
      ticketCode: 'T-023',
      ownerName: 'Fajar Nugraha',
      identityNumber: 'Tamu Kampus',
      phone: '0812-4455-6677',
      category: 'Aksesoris Pribadi',
      itemName: 'Payung Lipat Motif Kotak',
      rackCode: 'Rak Barang Pos Barat (1 Unit)',
      conditionNote: 'Sarung payung warna biru',
      photoLabel: 'Payung_T023.jpg',
      status: 'SIAP_DIAMBIL' as const,
      postName: 'Pos Gerbang Barat',
      officerName: 'Agus Setiawan',
    },
    {
      ticketCode: 'T-022',
      ownerName: 'Sinta Ayu',
      identityNumber: 'Dosen Tamu',
      phone: '0856-7890-1122',
      category: 'Tas & Dokumen',
      itemName: 'Tas Dokumen Kulit Cokelat',
      rackCode: 'Rak Arsip Pos T-022 (Selesai)',
      conditionNote: 'Berkas seminar lengkap',
      photoLabel: 'Tas_Dokumen_T022.jpg',
      status: 'SUDAH_DIAMBIL' as const,
      postName: 'Pos Gerbang Utama',
      officerName: 'Budi Santoso',
    },
    {
      ticketCode: 'T-021',
      ownerName: 'Ahmad Fauzi',
      identityNumber: 'Mahasiswa',
      phone: '0819-0123-4567',
      category: 'Barang Bawaan',
      itemName: 'Botol Minum Tupperware 1L',
      rackCode: 'Rak Barang Pos Satpam Utama',
      conditionNote: 'Warna biru navy',
      photoLabel: 'Botol_Minum_T021.jpg',
      status: 'DITITIPKAN' as const,
      postName: 'Pos Gerbang Utama',
      officerName: 'Budi Santoso',
    },
  ];

  for (const c of custody) {
    await prisma.custodyItem.upsert({
      where: { ticketCode: c.ticketCode },
      update: {},
      create: c,
    });
  }

  // 3. Item Reports
  const reports = [
    {
      reportCode: 'LAP-019',
      type: 'TEMUAN' as const,
      reporterName: 'Dimas Arif (Mahasiswa)',
      phone: '0857-1234-8899',
      category: 'Kunci Kendaraan',
      itemName: 'Kunci Motor Honda Vario 125',
      locationNote: 'Ditemukan di Gedung B Lt. 1',
      description: 'Gantungan kunci kulit hitam ditemukan di tangga Gedung B.',
      photoLabel: 'Kunci_Vario_LAP019.jpg',
      status: 'DITEMUKAN' as const,
    },
    {
      reportCode: 'LAP-018',
      type: 'TEMUAN' as const,
      reporterName: 'Intan Permata (Mahasiswa)',
      phone: '0821-3344-5566',
      category: 'Dompet & Identitas',
      itemName: 'Dompet Kulit Hitam Eiger',
      locationNote: 'Perpustakaan Lt. 2 (Rak Pos A-02)',
      description: 'Berisi KTM dan kartu identitas.',
      photoLabel: 'Dompet_Eiger_LAP018.jpg',
      status: 'DIPROSES' as const,
    },
    {
      reportCode: 'LAP-017',
      type: 'HILANG' as const,
      reporterName: 'Rafi Akbar (Mahasiswa)',
      phone: '0877-8899-0011',
      category: 'Kartu Identitas',
      itemName: 'Kartu Tanda Mahasiswa (KTM)',
      locationNote: 'Kantin Fakultas (Verifikasi)',
      description: 'Hilang sekitar pukul 08.00 WIB.',
      photoLabel: 'KTM_UIN_LAP017.jpg',
      status: 'MENUNGGU' as const,
    },
    {
      reportCode: 'LAP-016',
      type: 'TEMUAN' as const,
      reporterName: 'Pos Gerbang Barat (Satpam)',
      phone: 'Telah Diserahkan ke Pemilik',
      category: 'Aksesoris Pribadi',
      itemName: 'Payung Biru Lipat Otomatis',
      locationNote: 'Area Parkir Barat',
      description: 'Sudah diserahkan kepada pemilik sah.',
      photoLabel: 'Payung_Biru_LAP016.jpg',
      status: 'SELESAI' as const,
    },
  ];

  for (const r of reports) {
    await prisma.itemReport.upsert({
      where: { reportCode: r.reportCode },
      update: {},
      create: r,
    });
  }

  // 4. CCTV Cameras
  const cameras = [
    { camCode: 'CAM-01', name: 'Pos Gerbang Utama', location: 'Gerbang Utara', bitrate: '4096 kbps', telemetryLabel: 'DETEKSI KENDARAAN: MOBIL B-1824-SZ' },
    { camCode: 'CAM-02', name: 'Area Parkir Barat', location: 'Parkir Barat', bitrate: '4096 kbps', telemetryLabel: 'SENSOR PARKIR: 85% TERISI (AKTIF)' },
    { camCode: 'CAM-03', name: 'Lobi Gedung Rektorat', location: 'Lobi Utama', bitrate: '3840 kbps', telemetryLabel: 'DETEKSI PEJALAN KAKI: 3 ORANG' },
    { camCode: 'CAM-04', name: 'Koridor Fakultas Gedung A', location: 'Gedung A Lt. 1', bitrate: '4096 kbps', telemetryLabel: 'KONDISI AMAN: TIDAK ADA ANOMALI' },
  ];

  for (const cam of cameras) {
    await prisma.cctvCamera.upsert({
      where: { camCode: cam.camCode },
      update: {},
      create: cam,
    });
  }

  // 5. Mutation Logs
  const logCount = await prisma.mutationLog.count();
  if (logCount === 0) {
    await prisma.mutationLog.createMany({
      data: [
        { shiftName: 'Shift 1 Pagi', badgeLabel: 'Disahkan', activityTitle: 'Serah Terima Regu Malam → Pagi Disahkan', notes: 'Danru Rizky Pratama menyerahkan 4 HT, 2 Bodycam, dan kunci master lengkap.', officerName: 'Budi Santoso' },
        { shiftName: 'Patroli Gedung', badgeLabel: 'Patroli', activityTitle: 'Patroli Area Saintek & Parkir Timur Aman', notes: 'Agus Setiawan melaporkan seluruh pintu laboratorium terkunci dan situasi kondusif.', officerName: 'Agus Setiawan' },
        { shiftName: 'Pos Gerbang Barat', badgeLabel: 'Tercatat', activityTitle: 'Penitipan & Verifikasi Tiket #T-024', notes: 'Helm Full-Face NHK Predator diterima di Rak Pos T-024.', officerName: 'Budi Santoso' },
        { shiftName: 'Apel Pagi', badgeLabel: 'Info Shift', activityTitle: 'Apel Pergantian Regu & Cek Kamera NVR', notes: 'Kamera CCTV online, seluruh pos siaga.', officerName: 'Rendi Saputra' },
      ],
    });
  }

  // 6. Settings
  await prisma.appSetting.upsert({
    where: { settingKey: 'general' },
    update: {},
    create: {
      settingKey: 'general',
      valueJson: {
        institutionName: 'UIN Prof. K.H. Saifuddin Zuhri Purwokerto',
        activePostsLabel: 'Pos Gerbang Utama · Pos Gerbang Barat · Pos Rektorat',
        ticketFormat: 'TKT-YYYY-XXX | BAST-YYYY-XXX',
        autoArchiveOver7Days: true,
        cctvModeLabel: 'Simulasi Live 1080P (Siap Integrasi RTSP)',
        autoDetectOfflineCamera: true,
        shiftHours: 'Pagi (07–15) · Siang (15–23) · Malam (23–07)',
        autoMatchNotifyThreshold: true,
        lastSavedBy: 'Budi Santoso',
      },
    },
  });

  console.log('Seed simplified SENTINEL database completed (6 tables).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
