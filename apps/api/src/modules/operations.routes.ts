import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '@sentinel/database';
import { AuthenticatedRequest, parsePositiveIntId, requireAuth, requireRole } from '../common/auth';

export const mutasiRouter = Router();
mutasiRouter.use(requireAuth);

interface PosInventoryItem {
  id: number;
  name: string;
  readyUnits: number;
  totalUnits: number;
  status: string;
  tone: 'emerald' | 'amber' | 'rose' | 'sky';
}

const VALID_INVENTORY_TONES = new Set<PosInventoryItem['tone']>(['emerald', 'amber', 'rose', 'sky']);

const DEFAULT_POS_INVENTORY: PosInventoryItem[] = [
  { id: 1, name: 'HT Motorola CP1660', readyUnits: 4, totalUnits: 4, status: 'Baik', tone: 'emerald' },
  { id: 2, name: 'Senter Taktis LED', readyUnits: 3, totalUnits: 3, status: 'Baik', tone: 'emerald' },
  { id: 3, name: 'Monitor CCTV & NVR Pos', readyUnits: 2, totalUnits: 2, status: 'Online', tone: 'emerald' },
  { id: 4, name: 'Kunci Gerbang & Master', readyUnits: 6, totalUnits: 6, status: 'Lengkap', tone: 'emerald' },
  { id: 5, name: 'Buku Tamu & Stempel Pos', readyUnits: 1, totalUnits: 1, status: 'Tersedia', tone: 'emerald' },
];

async function getPosInventory(): Promise<PosInventoryItem[]> {
  const row = await prisma.appSetting.findUnique({ where: { settingKey: 'pos_inventory' } });
  if (row && Array.isArray(row.valueJson)) {
    return row.valueJson as unknown as PosInventoryItem[];
  }
  return DEFAULT_POS_INVENTORY;
}

async function savePosInventory(items: PosInventoryItem[]): Promise<PosInventoryItem[]> {
  await prisma.appSetting.upsert({
    where: { settingKey: 'pos_inventory' },
    update: { valueJson: items as any },
    create: { settingKey: 'pos_inventory', valueJson: items as any },
  });
  return items;
}

mutasiRouter.get('/', async (_req, res) => {
  try {
    const [rows, inventory] = await Promise.all([
      prisma.mutationLog.findMany({
        include: { officer: { select: { id: true, fullName: true } } },
        orderBy: { loggedAt: 'desc' },
      }),
      getPosInventory(),
    ]);
    const logs = rows.map(({ officer, ...rest }) => ({
      ...rest,
      officerName: officer?.fullName ?? 'Petugas',
    }));
    res.json({ logs, inventory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat buku mutasi jaga.' });
  }
});

mutasiRouter.get('/inventory', async (_req, res) => {
  try {
    const items = await getPosInventory();
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat perlengkapan pos.' });
  }
});

mutasiRouter.post('/inventory', async (req, res) => {
  try {
    const name = String(req.body.name ?? '').trim();
    const status = String(req.body.status ?? '').trim();
    const totalUnits = req.body.totalUnits !== undefined ? Number(req.body.totalUnits) : 1;
    const readyUnits = req.body.readyUnits !== undefined ? Number(req.body.readyUnits) : totalUnits;
    const rawTone = String(req.body.tone ?? 'emerald') as PosInventoryItem['tone'];
    const tone: PosInventoryItem['tone'] = VALID_INVENTORY_TONES.has(rawTone) ? rawTone : 'emerald';

    if (!name || !status) {
      res.status(400).json({ message: 'Nama perlengkapan dan status wajib diisi.' });
      return;
    }
    if (!Number.isInteger(totalUnits) || totalUnits < 1 || !Number.isInteger(readyUnits) || readyUnits < 0 || readyUnits > totalUnits) {
      res.status(400).json({ message: 'Total unit minimal 1 dan unit siap harus antara 0 hingga total unit.' });
      return;
    }

    const current = await getPosInventory();
    const nextId = current.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const created: PosInventoryItem = { id: nextId, name, readyUnits, totalUnits, status, tone };
    await savePosInventory([...current, created]);
    res.status(201).json({ item: created });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menambah perlengkapan pos.' });
  }
});

mutasiRouter.patch('/inventory/:id', async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID perlengkapan tidak valid.' });
      return;
    }

    const current = await getPosInventory();
    const index = current.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ message: 'Perlengkapan tidak ditemukan.' });
      return;
    }

    const existing = current[index];
    const name = req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
    const status = req.body.status !== undefined ? String(req.body.status).trim() : existing.status;
    const totalUnits = req.body.totalUnits !== undefined ? Number(req.body.totalUnits) : (existing.totalUnits ?? 1);
    const readyUnits = req.body.readyUnits !== undefined ? Number(req.body.readyUnits) : (existing.readyUnits ?? totalUnits);
    const rawTone = req.body.tone !== undefined ? (String(req.body.tone) as PosInventoryItem['tone']) : existing.tone;
    const tone: PosInventoryItem['tone'] = VALID_INVENTORY_TONES.has(rawTone) ? rawTone : existing.tone;

    if (!name || !status) {
      res.status(400).json({ message: 'Nama perlengkapan dan status wajib diisi.' });
      return;
    }
    if (!Number.isInteger(totalUnits) || totalUnits < 1 || !Number.isInteger(readyUnits) || readyUnits < 0 || readyUnits > totalUnits) {
      res.status(400).json({ message: 'Total unit minimal 1 dan unit siap harus antara 0 hingga total unit.' });
      return;
    }

    const updated: PosInventoryItem = { id, name, readyUnits, totalUnits, status, tone };
    const next = [...current];
    next[index] = updated;
    await savePosInventory(next);
    res.json({ item: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui perlengkapan pos.' });
  }
});

mutasiRouter.delete('/inventory/:id', async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID perlengkapan tidak valid.' });
      return;
    }

    const current = await getPosInventory();
    const next = current.filter((item) => item.id !== id);
    if (next.length === current.length) {
      res.status(404).json({ message: 'Perlengkapan tidak ditemukan.' });
      return;
    }

    await savePosInventory(next);
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus perlengkapan pos.' });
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
        officerId: req.user?.id ?? null,
      },
      include: { officer: { select: { id: true, fullName: true } } },
    });
    const { officer, ...rest } = created;
    res.status(201).json({ ...rest, officerName: officer?.fullName ?? 'Petugas' });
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

petugasRouter.post('/', requireRole('KOMANDAN'), async (req, res) => {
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

petugasRouter.patch('/:id', requireRole('KOMANDAN'), async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID petugas tidak valid.' });
      return;
    }
    const updated = await prisma.officer.update({
      where: { id },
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

petugasRouter.delete('/:id', requireRole('KOMANDAN'), async (req, res) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ message: 'ID petugas tidak valid.' });
      return;
    }
    await prisma.officer.delete({ where: { id } });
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

settingsRouter.put('/', requireRole('KOMANDAN'), async (req: AuthenticatedRequest, res) => {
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
