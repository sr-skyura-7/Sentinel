import { Router } from 'express';
import { prisma } from '@sentinel/database';
import { requireAuth } from '../common/auth';

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth);

dashboardRouter.get('/summary', async (_req, res) => {
  try {
    const [activeOfficers, custodyTotal, custodyActive, custodyReady, totalReports, openReports, inProgressReports, custodyRecent, reportsRecent] =
      await Promise.all([
        prisma.officer.count({ where: { status: 'AKTIF' } }),
        prisma.custodyItem.count(),
        prisma.custodyItem.count({ where: { status: { in: ['DITITIPKAN', 'SIAP_DIAMBIL'] } } }),
        prisma.custodyItem.count({ where: { status: 'SIAP_DIAMBIL' } }),
        prisma.itemReport.count(),
        prisma.itemReport.count({ where: { status: { in: ['MENUNGGU', 'DITEMUKAN', 'DIPROSES'] } } }),
        prisma.itemReport.count({ where: { status: 'DIPROSES' } }),
        prisma.custodyItem.findMany({
          orderBy: { createdAt: 'desc' },
          take: 2,
          include: { officer: { select: { id: true, fullName: true } } },
        }),
        prisma.itemReport.findMany({ orderBy: { createdAt: 'desc' }, take: 1 }),
      ]);

    res.json({
      metrics: {
        activeOfficers,
        visitorsTotal: custodyTotal + totalReports,
        custodyActive,
        custodyReady,
        openReports,
        inProgressReports,
      },
      custodyRecent,
      reportsRecent,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat ringkasan keamanan.' });
  }
});
