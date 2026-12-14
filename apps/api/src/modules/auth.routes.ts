import { Request, Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@sentinel/database';
import { AuthenticatedRequest, requireAuth, revokeToken, signToken } from '../common/auth';

export const authRouter = Router();

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Email/NRP wajib diisi.').max(150),
  password: z.string().min(1, 'Kata sandi wajib diisi.').max(128),
});

// Precomputed dummy hash to equalize timing when officer is not found
const DUMMY_BCRYPT_HASH = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

interface AttemptRecord {
  count: number;
  firstAttemptAt: number;
  lockedUntil?: number;
}

const WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_MS = 5 * 60 * 1000;
const MAX_ACCOUNT_ATTEMPTS = 5;
const MAX_IP_ATTEMPTS = 20;

const accountAttempts = new Map<string, AttemptRecord>();
const ipAttempts = new Map<string, AttemptRecord>();

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkLockout(map: Map<string, AttemptRecord>, key: string): number {
  const rec = map.get(key);
  if (!rec) return 0;
  const now = Date.now();
  if (rec.lockedUntil && rec.lockedUntil > now) {
    return Math.ceil((rec.lockedUntil - now) / 1000);
  }
  if (now - rec.firstAttemptAt > WINDOW_MS) {
    map.delete(key);
  }
  return 0;
}

function recordFailure(map: Map<string, AttemptRecord>, key: string, maxAttempts: number): void {
  const now = Date.now();
  const existing = map.get(key);
  if (!existing || now - existing.firstAttemptAt > WINDOW_MS) {
    map.set(key, { count: 1, firstAttemptAt: now });
    return;
  }
  existing.count += 1;
  if (existing.count >= maxAttempts) {
    existing.lockedUntil = now + LOCKOUT_MS;
  }
}

authRouter.post('/login', async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: parsed.error.issues[0]?.message || 'Email/NRP dan kata sandi wajib diisi.' });
      return;
    }

    const { identifier, password } = parsed.data;
    const ip = getClientIp(req);
    const accountKey = `${ip}:${identifier.toLowerCase()}`;

    const retryAfterSec = Math.max(
      checkLockout(ipAttempts, ip),
      checkLockout(accountAttempts, accountKey)
    );
    if (retryAfterSec > 0) {
      const waitMinutes = Math.ceil(retryAfterSec / 60);
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        message: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${waitMinutes} menit.`,
      });
      return;
    }

    const officer = await prisma.officer.findFirst({
      where: { OR: [{ email: identifier }, { employeeCode: identifier }] },
    });

    const passwordValid = await bcrypt.compare(password, officer?.passwordHash || DUMMY_BCRYPT_HASH);
    if (!officer || !passwordValid) {
      recordFailure(accountAttempts, accountKey, MAX_ACCOUNT_ATTEMPTS);
      recordFailure(ipAttempts, ip, MAX_IP_ATTEMPTS);
      res.status(401).json({ message: 'Email/NRP atau kata sandi salah.' });
      return;
    }

    if (officer.status !== 'AKTIF') {
      res.status(403).json({ message: 'Akun petugas sedang nonaktif / cuti. Hubungi komandan pos.' });
      return;
    }

    accountAttempts.delete(accountKey);

    const user = {
      id: officer.id,
      email: officer.email,
      fullName: officer.fullName,
      role: officer.role,
      employeeCode: officer.employeeCode,
      squadName: officer.squadName,
      postName: officer.postName,
    };

    res.json({ token: signToken(user), user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memproses login.' });
  }
});

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const officer = await prisma.officer.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        employeeCode: true,
        squadName: true,
        postName: true,
        status: true,
      },
    });

    if (!officer || officer.status !== 'AKTIF') {
      res.status(401).json({ message: 'Akun tidak aktif atau tidak ditemukan.' });
      return;
    }

    const { status: _status, ...user } = officer;
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memverifikasi sesi.' });
  }
});

authRouter.post('/logout', requireAuth, (req: AuthenticatedRequest, res) => {
  revokeToken(req.tokenJti, req.tokenExp);
  res.json({ message: 'Berhasil keluar dari sistem.' });
});
