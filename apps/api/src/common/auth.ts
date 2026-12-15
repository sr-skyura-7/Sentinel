import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: string;
  employeeCode: string;
  squadName: string;
  postName: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  tokenJti?: string;
  tokenExp?: number;
}

const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'sentinel-uin-saizu-dev-secret-2026');
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable must be set in production.');
}

const JWT_ISSUER = 'sentinel-api';
const JWT_AUDIENCE = 'sentinel-web';

// In-memory JTI revocation store (jti -> expiry epoch ms)
const revokedTokens = new Map<string, number>();

function pruneRevokedTokens(): void {
  const now = Date.now();
  for (const [jti, expMs] of revokedTokens.entries()) {
    if (expMs <= now) revokedTokens.delete(jti);
  }
}

export function revokeToken(jti?: string, expSeconds?: number): void {
  if (!jti) return;
  pruneRevokedTokens();
  const expMs = expSeconds ? expSeconds * 1000 : Date.now() + 8 * 60 * 60 * 1000;
  revokedTokens.set(jti, expMs);
}

export function signToken(user: AuthUser): string {
  const jti = crypto.randomUUID();
  return jwt.sign(user, JWT_SECRET, {
    expiresIn: '8h',
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
    jwtid: jti,
  });
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Sesi tidak valid. Silakan masuk kembali.' });
    return;
  }

  try {
    const decoded = jwt.verify(header.slice(7), JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }) as jwt.JwtPayload & AuthUser;

    if (decoded.jti && revokedTokens.has(decoded.jti)) {
      res.status(401).json({ message: 'Sesi telah diakhiri. Silakan login kembali.' });
      return;
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      fullName: decoded.fullName,
      role: decoded.role,
      employeeCode: decoded.employeeCode,
      squadName: decoded.squadName,
      postName: decoded.postName,
    };
    req.tokenJti = decoded.jti;
    req.tokenExp = decoded.exp;
    next();
  } catch {
    res.status(401).json({ message: 'Token kedaluwarsa atau tidak valid.' });
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Akses ditolak. Hanya Komandan yang diizinkan.' });
      return;
    }
    next();
  };
}

export function parsePositiveIntId(raw: string | string[] | undefined): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}
