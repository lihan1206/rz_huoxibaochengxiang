import express from 'express';
import { preprocessImage, segmentCells, extractFeatures, calculateToxicity } from '../controllers/imageProcessingController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticate);

router.post('/preprocess', preprocessImage);
router.post('/segment', segmentCells);
router.post('/feature-extract', extractFeatures);
router.post('/toxicity-calc', calculateToxicity);

export default router;
