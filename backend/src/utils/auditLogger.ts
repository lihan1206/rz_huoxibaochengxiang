import prisma from '../config/prisma';

export const logAudit = async (userId: number | null, action: string, details: string) => {
    try {
        await prisma.auditLog.create({
            data: {
                user_id: userId,
                action,
                details
            }
        });
    } catch (e) {
        console.error('Failed to write audit log', e);
    }
};
