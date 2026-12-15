import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import express from 'express';
import cors from 'cors';
import { authRouter } from './modules/auth.routes';
import { publicRouter } from './modules/public.routes';
import { dashboardRouter } from './modules/dashboard.routes';
import { penitipanRouter } from './modules/penitipan.routes';
import { laporanRouter } from './modules/laporan.routes';
import { mutasiRouter, petugasRouter, settingsRouter } from './modules/operations.routes';

const app = express();
const port = Number(process.env.API_PORT || 4000);
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
  : ['http://localhost:3000', 'http://127.0.0.1:3000'];

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'SENTINEL API', database: 'MySQL' });
});

app.use('/api/auth', authRouter);
app.use('/api/public', publicRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/penitipan', penitipanRouter);
app.use('/api/laporan', laporanRouter);
app.use('/api/mutasi', mutasiRouter);
app.use('/api/petugas', petugasRouter);
app.use('/api/settings', settingsRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(400).json({ message: err.message || 'Permintaan tidak valid.' });
});

app.listen(port, () => {
  console.log(`SENTINEL API running on http://localhost:${port}`);
});
