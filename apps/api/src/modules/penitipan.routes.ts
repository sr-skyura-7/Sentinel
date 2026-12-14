import { Router } from 'express';
import { prisma } from '@sentinel/database';
import { AuthenticatedRequest, requireAuth } from '../common/auth';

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

penitipanRouter.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const { ownerName, identityNumber, phone, category, itemName, rackCode, conditionNote } = req.body;
    if (!ownerName || !identityNumber || !phone || !itemName) {
      res.status(400).json({ message: 'Nama penitip, nomor identitas, telepon, dan nama barang wajib diisi.' });
      return;
    }

    const count = await prisma.custodyItem.count();
    const ticketCode = `T-${String(count + 25).padStart(3, '0')}`;
    const created = await prisma.custodyItem.create({
      data: {
        ticketCode,
        ownerName,
        identityNumber,
        phone,
        category: category || 'Barang Bawaan',
        itemName,
        rackCode: rackCode || `Rak Pos ${ticketCode}`,
        conditionNote: conditionNote || null,
        photoLabel: `${itemName.split(' ')[0]}_${ticketCode}.jpg`,
        postName: req.user?.postName || 'Pos Gerbang Utama',
        officerName: req.user?.fullName || 'Petugas Jaga',
      },
    });
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mencatat penitipan.' });
  }
});

penitipanRouter.patch('/:id', async (req, res) => {
  try {
    const updated = await prisma.custodyItem.update({
      where: { id: Number(req.params.id) },
      data: {
        ownerName: req.body.ownerName,
        identityNumber: req.body.identityNumber,
        phone: req.body.phone,
        category: req.body.category,
        itemName: req.body.itemName,
        rackCode: req.body.rackCode,
        conditionNote: req.body.conditionNote,
        status: req.body.status,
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
    const { signatureUrl } = req.body as { signatureUrl?: string };
    if (!signatureUrl) {
      res.status(400).json({ message: 'Tanda tangan digital wajib diisi.' });
      return;
    }
    const updated = await prisma.custodyItem.update({
      where: { id: Number(req.params.id) },
      data: { status: 'SUDAH_DIAMBIL', signatureUrl, pickedUpAt: new Date() },
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memverifikasi pengambilan.' });
  }
});

penitipanRouter.delete('/:id', async (req, res) => {
  try {
    await prisma.custodyItem.delete({ where: { id: Number(req.params.id) } });
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus data penitipan.' });
  }
});
