import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/authMiddleware';
import { logAudit } from '../utils/auditLogger';

export const getMe = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ error: 'User not found' });

        res.json({ id: user.id, username: user.username, email: user.email, role: user.role, created_at: user.created_at });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getUserPermissions = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.findUnique({ where: { id: Number(id) } });
        if (!user) return res.status(404).json({ error: 'User not found' });

        let permissions: string[] = [];
        if (user.role === '管理员') {
            permissions = ['ALL'];
        } else if (user.role === '研究员') {
            permissions = ['READ_EXPERIMENT', 'WRITE_EXPERIMENT'];
        } else {
            permissions = ['READ_EXPERIMENT'];
        }

        res.json({ role: user.role, permissions });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateUserRole = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        const updatedUser = await prisma.user.update({
            where: { id: Number(id) },
            data: { role }
        });

        await logAudit(req.user?.userId || null, '修改权限', `修改了用户ID ${id} 的角色为 ${role}`);

        res.json({ message: 'Role updated', user: { id: updatedUser.id, role: updatedUser.role } });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update user role' });
    }
};

export const getAllUsers = async (req: AuthRequest, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, username: true, email: true, role: true, created_at: true },
            orderBy: { id: 'asc' }
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};
