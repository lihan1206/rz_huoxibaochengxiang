import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

export const getAuditLogs = async (req: AuthRequest, res: Response) => {
    try {
        const logs = await prisma.auditLog.findMany({
            include: {
                User: {
                    select: { id: true, username: true }
                }
            },
            orderBy: { timestamp: 'desc' },
            take: 100 // return last 100 logs for simplicity
        });
        res.json(logs);
    } catch (error) {
        console.error('Failed to fetch audit logs:', error);
        res.status(500).json({ error: 'Internal server error while fetching audit logs' });
    }
};
