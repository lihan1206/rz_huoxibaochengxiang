import express from 'express';
import { getMe, getUserPermissions, updateUserRole, getAllUsers } from '../controllers/userController';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate);

router.get('/', requireAdmin, getAllUsers);
router.get('/me', getMe);
router.get('/:id/permissions', getUserPermissions);
router.put('/:id/role', requireAdmin, updateUserRole);

export default router;
