import { Router } from 'express';
import { prisma } from '@sentinel/database';
import { parsePositiveIntId, requireAuth, requireRole } from '../common/auth';
import { uploadPhoto } from '../common/upload';

export const laporanRouter = Router();
laporanRouter.use(requireAuth);

function tokenize(text: string): string[] {
  return text.toLowerCase().split(/\W+/).filter((t) => t.length > 1);
}

function matchScore(a: string, b: string): number {
  const tokA = new Set(tokenize(a));
  const tokB = new Set(tokenize(b));
  let common = 0;
  for (const t of tokA) if (tokB.has(t)) common++;
  return Math.round((common / Math.max(1, tokA.size, tokB.size)) * 100);
}

function buildMatchDetails(
  source: { itemName: string; category: string; locationNote: string; description: string | null },
  candidate: { itemName: string; category: string; locationNote: string; description: string | null }
): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let bonus = 0;

  if (source.category === candidate.category) {
    reasons.push('Kategori');
    bonus += 25;
  }

  const locA = new Set(tokenize(source.locationNote));
  const locB = tokenize(candidate.locationNote);
  const commonLoc = locB.filter((t) => locA.has(t));
  if (commonLoc.length > 0) {
    const label = commonLoc.slice(0, 2).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    reasons.push(`Lokasi: ${label}`);
    bonus += 15;
  }

  const textA = new Set(tokenize(`${source.itemName} ${source.description ?? ''}`));
  const textB = tokenize(`${candidate.itemName} ${candidate.description ?? ''}`);
  const commonText = Array.from(new Set(textB.filter((t) => textA.has(t))));
  if (commonText.length > 0 && reasons.length < 3) {
    const kw = commonText.slice(0, 2).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    reasons.push(kw);
  }

  const base = matchScore(`${source.itemName} ${source.description ?? ''}`, `${candidate.itemName} ${candidate.description ?? ''}`);
  const score = Math.min(98, Math.max(45, base + bonus));
  return { score, reasons };
}

laporanRouter.get('/', async (req, res) => {
  try {
    const type = req.query.type ? String(req.query.type) : undefined;
    const q = req.query.q ? String(req.query.q).trim() : undefined;

    const items = await prisma.itemReport.findMany({
      where: {
        ...(type && type !== 'ALL' ? { type: type as any } : {}),
        ...(q
          ? {
              OR: [
                { reportCode: { contains: q } },
                { itemName: { contains: q } },
                { reporterName: { contains: q } },
                { locationNote: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      items,
      stats: {
        open: items.filter((i) => i.status === 'MENUNGGU' || i.status === 'DIPROSES').length,
        found: items.filter((i) => i.status === 'DITEMUKAN').length,
        claimed: items.filter((i) => i.status === 'SELESAI').length,
        avgResponseMinutes: 18,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat laporan barang.' });
  }
});

laporanRouter.post('/', uploadPhoto.single('photo'), async (req, res) => {
  try {
    const { type, reporterName, phone, category, itemName, locationNote, description, status } = req.body;
    if (!reporterName || !itemName || !locationNote) {
      res.status(400).json({ message: 'Nama pelapor, barang, dan lokasi wajib diisi.' });
      return;
    }

    const last = await prisma.itemReport.findFirst({ orderBy: { id: 'desc' }, select: { id: true } });
    const reportCode = `LAP-${String((last?.id ?? 0) + 20).padStart(3, '0')}`;
    const created = await prisma.itemReport.create({
      data: {
        reportCode,
        type: type === 'HILANG' ? 'HILANG' : 'TEMUAN',
        reporterName,
        phone: phone || null,
        category: category || 'Barang Pribadi',
        itemName,
        locationNote,
        description: description || null,
        photoLabel: req.file?.filename || `${itemName.split(' ')[0]}_${reportCode}.jpg`,
        status: status || (type === 'HILANG' ? 'MENUNGGU' : 'DITEMUKAN'),
      },
    });
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal membuat laporan.' });
  }
});

const ALLOWED_REPORT_STATUSES = ['MENUNGGU', 'DITEMUKAN', 'DIPROSES', 'SELESAI'] as const;

laporanRouter.patch('/:id', async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID laporan tidak valid.' });
      return;
    }

    const existing = await prisma.itemReport.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Laporan tidak ditemukan.' });
      return;
    }

    const detailFields: Array<keyof Pick<typeof existing, 'type' | 'reporterName' | 'phone' | 'category' | 'itemName' | 'locationNote' | 'description'>> = [
      'type',
      'reporterName',
      'phone',
      'category',
      'itemName',
      'locationNote',
      'description',
    ];
    const triesToEditDetails = detailFields.some(
      (field) => req.body[field] !== undefined && String(req.body[field]) !== String(existing[field] ?? '')
    );

    if (triesToEditDetails) {
      res.status(403).json({
        message: 'Isi laporan yang sudah tercatat tidak dapat diubah. Hanya status penanganan yang dapat diperbarui.',
      });
      return;
    }

    if (existing.status === 'SELESAI') {
      res.status(409).json({ message: 'Laporan yang sudah selesai tidak dapat diubah.' });
      return;
    }

    const nextStatus = req.body.status;
    if (!nextStatus || !ALLOWED_REPORT_STATUSES.includes(nextStatus)) {
      res.status(400).json({ message: 'Status laporan tidak valid.' });
      return;
    }

    const updated = await prisma.itemReport.update({
      where: { id },
      data: { status: nextStatus },
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui status laporan.' });
  }
});

laporanRouter.get('/:id/auto-match', async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID laporan tidak valid.' });
      return;
    }
    const source = await prisma.itemReport.findUnique({ where: { id } });
    if (!source) {
      res.status(404).json({ message: 'Laporan tidak ditemukan.' });
      return;
    }
    if (source.status === 'SELESAI') {
      res.status(409).json({ message: 'Laporan yang sudah selesai tidak dapat dijalankan Auto-Match.' });
      return;
    }

    const candidates = await prisma.itemReport.findMany({
      where: { type: source.type === 'HILANG' ? 'TEMUAN' : 'HILANG', status: { not: 'SELESAI' } },
    });

    const matches = candidates
      .map((c) => {
        const { score, reasons } = buildMatchDetails(source, c);
        return { candidate: c, score, reasons };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    res.json({ source, matches });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menjalankan Auto-Match.' });
  }
});

laporanRouter.post('/:id/bast', async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID laporan tidak valid.' });
      return;
    }
    const { recipientName, recipientIdNo, signatureUrl } = req.body;
    if (!recipientName || !recipientIdNo || !signatureUrl) {
      res.status(400).json({ message: 'Identitas penerima dan tanda tangan wajib diisi.' });
      return;
    }
    const existing = await prisma.itemReport.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Laporan tidak ditemukan.' });
      return;
    }
    if (existing.status === 'SELESAI') {
      res.status(409).json({ message: 'BAST untuk laporan ini sudah disahkan sebelumnya.' });
      return;
    }

    const updated = await prisma.itemReport.update({
      where: { id },
      data: {
        status: 'SELESAI',
        recipientName,
        recipientIdNo,
        signatureUrl,
        handedOverAt: new Date(),
      },
    });
    res.json({ bastNumber: `BAST-${updated.reportCode}`, report: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengesahkan serah terima.' });
  }
});

laporanRouter.delete('/:id', requireRole('KOMANDAN'), async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID laporan tidak valid.' });
      return;
    }
    const existing = await prisma.itemReport.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Laporan tidak ditemukan.' });
      return;
    }
    if (existing.status === 'SELESAI') {
      res.status(409).json({ message: 'Arsip laporan yang sudah selesai tidak dapat dihapus.' });
      return;
    }
    await prisma.itemReport.delete({ where: { id } });
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus laporan.' });
  }
});
