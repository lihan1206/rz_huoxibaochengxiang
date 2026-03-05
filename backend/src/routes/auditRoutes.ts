import express from 'express';
import { getAuditLogs } from '../controllers/auditController';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate);

// Only admins can view audit logs
router.get('/', requireAdmin, getAuditLogs);

export default router;
