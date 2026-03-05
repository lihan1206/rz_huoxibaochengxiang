import express from 'express';
import { calculateIC50, getIC50, getEC50, getToxicityIndex } from '../controllers/analysisController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate);

router.post('/fit-curve', calculateIC50);
router.get('/ic50', getIC50);
router.get('/ec50', getEC50);
router.get('/index', getToxicityIndex);

export default router;
