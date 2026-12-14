import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '@sentinel/database';
import { AuthenticatedRequest, requireAuth } from '../common/auth';

export const cctvRouter = Router();
cctvRouter.use(requireAuth);

cctvRouter.get('/', async (_req, res) => {
  try {
    const cameras = await prisma.cctvCamera.findMany({ orderBy: { camCode: 'asc' } });
    res.json({ cameras });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat kamera CCTV.' });
  }
});

export const mutasiRouter = Router();
mutasiRouter.use(requireAuth);

mutasiRouter.get('/', async (_req, res) => {
  try {
    const logs = await prisma.mutationLog.findMany({ orderBy: { loggedAt: 'desc' } });
    res.json({ logs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat buku mutasi jaga.' });
  }
});

mutasiRouter.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const { shiftName, badgeLabel, activityTitle, notes } = req.body;
    if (!activityTitle) {
      res.status(400).json({ message: 'Judul kegiatan mutasi wajib diisi.' });
      return;
    }

    const created = await prisma.mutationLog.create({
      data: {
        shiftName: shiftName || 'Shift 1 Pagi',
        badgeLabel: badgeLabel || 'Disahkan',
        activityTitle,
        notes: notes || null,
        officerName: req.user?.fullName || 'Budi Santoso',
      },
    });
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mencatat mutasi.' });
  }
});

export const petugasRouter = Router();
petugasRouter.use(requireAuth);

petugasRouter.get('/', async (_req, res) => {
  try {
    const officers = await prisma.officer.findMany({ orderBy: { id: 'asc' } });
    res.json({ officers: officers.map(({ passwordHash: _pw, ...safe }) => safe) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat petugas.' });
  }
});

petugasRouter.post('/', async (req, res) => {
  try {
    const { employeeCode, fullName, email, password, phone, role, squadName, postName, status } = req.body;
    if (!employeeCode || !fullName || !email) {
      res.status(400).json({ message: 'NRP, nama lengkap, dan email wajib diisi.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password || 'sentinel123', 10);
    const created = await prisma.officer.create({
      data: {
        employeeCode,
        fullName,
        email,
        passwordHash,
        phone: phone || null,
        role: role || 'SATPAM',
        squadName: squadName || 'Shift Pagi (07:00–15:00)',
        postName: postName || 'Pos Gerbang Utama',
        status: status || 'AKTIF',
      },
    });
    const { passwordHash: _pw, ...safe } = created;
    res.status(201).json(safe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menambah petugas.' });
  }
});

petugasRouter.patch('/:id', async (req, res) => {
  try {
    const updated = await prisma.officer.update({
      where: { id: Number(req.params.id) },
      data: {
        fullName: req.body.fullName,
        phone: req.body.phone,
        role: req.body.role,
        squadName: req.body.squadName,
        postName: req.body.postName,
        status: req.body.status,
      },
    });
    const { passwordHash: _pw, ...safe } = updated;
    res.json(safe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui petugas.' });
  }
});

petugasRouter.delete('/:id', async (req, res) => {
  try {
    await prisma.officer.delete({ where: { id: Number(req.params.id) } });
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus petugas.' });
  }
});

export const settingsRouter = Router();
settingsRouter.use(requireAuth);

settingsRouter.get('/', async (_req, res) => {
  try {
    const setting = await prisma.appSetting.findUnique({ where: { settingKey: 'general' } });
    res.json(setting?.valueJson ?? {});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat pengaturan.' });
  }
});

settingsRouter.put('/', async (req: AuthenticatedRequest, res) => {
  try {
    const payload = { ...req.body, lastSavedBy: req.user?.fullName ?? 'Petugas' };
    const saved = await prisma.appSetting.upsert({
      where: { settingKey: 'general' },
      update: { valueJson: payload },
      create: { settingKey: 'general', valueJson: payload },
    });
    res.json(saved.valueJson);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menyimpan pengaturan.' });
  }
});
