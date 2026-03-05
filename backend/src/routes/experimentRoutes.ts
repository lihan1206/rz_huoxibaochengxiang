import express from 'express';
import { getExperiments, createExperiment, getExperimentById, updateExperimentStatus, deleteExperiment } from '../controllers/experimentController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate); // 所有实验路由都需要登录

router.get('/', getExperiments);
router.post('/', createExperiment);
router.get('/:id', getExperimentById);
router.put('/:id/status', updateExperimentStatus);
router.delete('/:id', deleteExperiment);

export default router;
