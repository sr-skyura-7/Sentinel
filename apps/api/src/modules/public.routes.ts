import { Router } from 'express';
import { prisma } from '@sentinel/database';
import { uploadPhoto } from '../common/upload';

export const publicRouter = Router();

publicRouter.get('/summary', async (_req, res) => {
  try {
    const foundShowcase = await prisma.itemReport.findMany({
      where: { type: 'TEMUAN', status: { in: ['DITEMUKAN', 'DIPROSES'] } },
      orderBy: { createdAt: 'desc' },
      take: 6,
    });

    res.json({ foundShowcase });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat portal mahasiswa.' });
  }
});

publicRouter.get('/track', async (req, res) => {
  try {
    const q = String(req.query.q ?? '').trim();
    if (!q) {
      res.json({ custody: [], reports: [] });
      return;
    }

    const [custody, reports] = await Promise.all([
      prisma.custodyItem.findMany({
        where: { OR: [{ ticketCode: { contains: q } }, { itemName: { contains: q } }, { ownerName: { contains: q } }] },
        take: 8,
      }),
      prisma.itemReport.findMany({
        where: { OR: [{ reportCode: { contains: q } }, { itemName: { contains: q } }, { locationNote: { contains: q } }] },
        take: 8,
      }),
    ]);
    res.json({ custody, reports });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mencari data.' });
  }
});

publicRouter.post('/report', uploadPhoto.single('photo'), async (req, res) => {
  try {
    const { reporterName, phone, category, itemName, locationNote, description } = req.body;
    if (!reporterName || !itemName || !locationNote) {
      res.status(400).json({ message: 'Nama pelapor, nama barang, dan lokasi wajib diisi.' });
      return;
    }

    const last = await prisma.itemReport.findFirst({ orderBy: { id: 'desc' }, select: { id: true } });
    const reportCode = `LAP-${String((last?.id ?? 0) + 20).padStart(3, '0')}`;
    const created = await prisma.itemReport.create({
      data: {
        reportCode,
        type: 'HILANG',
        reporterName,
        phone: phone || null,
        category: category || 'Barang Pribadi',
        itemName,
        locationNote,
        description: description || null,
        photoLabel: req.file?.filename || `${itemName.split(' ')[0]}_${reportCode}.jpg`,
        status: 'MENUNGGU',
      },
    });
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengirim laporan mandiri.' });
  }
});
