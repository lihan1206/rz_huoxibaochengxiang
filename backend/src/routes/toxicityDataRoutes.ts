import express from 'express';
import { getToxicityData } from '../controllers/analysisController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate);

router.get('/', getToxicityData);

export default router;
