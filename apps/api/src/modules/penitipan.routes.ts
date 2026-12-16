import { Router } from 'express';
import { prisma } from '@sentinel/database';
import { AuthenticatedRequest, parsePositiveIntId, requireAuth, requireRole } from '../common/auth';
import { uploadPhoto } from '../common/upload';

export const penitipanRouter = Router();
penitipanRouter.use(requireAuth);

penitipanRouter.get('/', async (req, res) => {
  try {
    const status = req.query.status ? String(req.query.status) : undefined;
    const search = req.query.q ? String(req.query.q).trim() : undefined;

    const items = await prisma.custodyItem.findMany({
      where: {
        ...(status && status !== 'ALL' ? { status: status as any } : {}),
        ...(search
          ? {
              OR: [
                { ticketCode: { contains: search } },
                { itemName: { contains: search } },
                { ownerName: { contains: search } },
                { identityNumber: { contains: search } },
              ],
            }
          : {}),
      },
      include: { officer: { select: { id: true, fullName: true } } },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      items,
      stats: {
        dititipkan: items.filter((i) => i.status === 'DITITIPKAN').length,
        siapDiambil: items.filter((i) => i.status === 'SIAP_DIAMBIL').length,
        sudahDiambil: items.filter((i) => i.status === 'SUDAH_DIAMBIL').length,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat data penitipan.' });
  }
});

penitipanRouter.post('/', uploadPhoto.single('photo'), async (req: AuthenticatedRequest, res) => {
  try {
    const { ownerName, identityNumber, phone, category, itemName, rackCode, conditionNote } = req.body;
    if (!ownerName || !identityNumber || !phone || !itemName) {
      res.status(400).json({ message: 'Nama penitip, nomor identitas, telepon, dan nama barang wajib diisi.' });
      return;
    }

    const last = await prisma.custodyItem.findFirst({ orderBy: { id: 'desc' }, select: { id: true } });
    const ticketCode = `T-${String((last?.id ?? 0) + 25).padStart(3, '0')}`;
    const created = await prisma.custodyItem.create({
      data: {
        ticketCode,
        ownerName,
        identityNumber,
        phone,
        category: category || 'Barang Bawaan',
        itemName,
        rackCode: rackCode || 'Pos Utama',
        conditionNote: conditionNote || null,
        photoLabel: req.file?.filename || `${itemName.split(' ')[0]}_${ticketCode}.jpg`,
        officerId: req.user?.id ?? null,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mencatat penitipan.' });
  }
});

penitipanRouter.patch('/:id', uploadPhoto.single('photo'), async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID penitipan tidak valid.' });
      return;
    }
    const existing = await prisma.custodyItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Data penitipan tidak ditemukan.' });
      return;
    }
    if (existing.status === 'SUDAH_DIAMBIL') {
      res.status(409).json({ message: 'Penitipan yang sudah diambil tidak dapat diubah.' });
      return;
    }
    const updated = await prisma.custodyItem.update({
      where: { id },
      data: {
        ownerName: req.body.ownerName,
        identityNumber: req.body.identityNumber,
        phone: req.body.phone,
        category: req.body.category,
        itemName: req.body.itemName,
        rackCode: req.body.rackCode,
        conditionNote: req.body.conditionNote,
        status: req.body.status,
        ...(req.file?.filename ? { photoLabel: req.file.filename } : {}),
      },
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui data penitipan.' });
  }
});

penitipanRouter.post('/:id/verify-pickup', async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID penitipan tidak valid.' });
      return;
    }
    const { signatureUrl } = req.body as { signatureUrl?: string };
    if (!signatureUrl) {
      res.status(400).json({ message: 'Tanda tangan digital wajib diisi.' });
      return;
    }
    const existing = await prisma.custodyItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Data penitipan tidak ditemukan.' });
      return;
    }
    if (existing.status === 'SUDAH_DIAMBIL') {
      res.status(409).json({ message: 'Penitipan ini sudah diverifikasi diambil sebelumnya.' });
      return;
    }
    const updated = await prisma.custodyItem.update({
      where: { id },
      data: { status: 'SUDAH_DIAMBIL', signatureUrl, pickedUpAt: new Date() },
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memverifikasi pengambilan.' });
  }
});

penitipanRouter.delete('/:id', requireRole('KOMANDAN'), async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID penitipan tidak valid.' });
      return;
    }
    const existing = await prisma.custodyItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Data penitipan tidak ditemukan.' });
      return;
    }
    if (existing.status === 'SUDAH_DIAMBIL') {
      res.status(409).json({ message: 'Arsip penitipan yang sudah diambil tidak dapat dihapus.' });
      return;
    }
    await prisma.custodyItem.delete({ where: { id } });
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus data penitipan.' });
  }
});
