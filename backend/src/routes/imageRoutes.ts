import express from 'express';
import multer from 'multer';
import { uploadImage, getImages, downloadImage, getImageUrl, deleteImage } from '../controllers/imageController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();
// Use memory storage for buffer upload to minio
const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticate);

router.post('/', upload.single('image'), uploadImage);
router.get('/', getImages);
router.get('/:id/download', downloadImage);
router.get('/:id/url', getImageUrl);
router.delete('/:id', deleteImage);

export default router;
