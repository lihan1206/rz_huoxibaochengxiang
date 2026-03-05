import express from 'express';
import { getToxicityData, calculateIC50, getAnalysisResult } from '../controllers/analysisController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate);

router.get('/data', getToxicityData);
router.post('/ic50', calculateIC50);
router.get('/result/:experiment_id', getAnalysisResult);

export default router;
