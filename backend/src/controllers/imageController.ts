import { Request, Response } from 'express';
import minioClient, { BUCKET_NAME } from '../config/minio';
import prisma from '../config/prisma';
import axios from 'axios';

const PYTHON_API = process.env.PYTHON_SERVICE_URL || 'http://localhost:8001';

export const uploadImage = async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        const { experiment_id, channel } = req.body;

        if (!experiment_id || !channel) {
            return res.status(400).json({ error: 'Missing experiment_id or channel' });
        }

        const fileName = `${Date.now()}-${req.file.originalname}`;
        const filePath = `experiments/${experiment_id}/${fileName}`;

        await minioClient.putObject(BUCKET_NAME, filePath, req.file.buffer);

        // Save to DB
        const image = await prisma.image.create({
            data: {
                experiment_id: Number(experiment_id),
                channel,
                file_path: filePath,
                capture_time: new Date()
            }
        });

        // Optional: call Python processing
        // const fileBase64 = req.file.buffer.toString('base64');
        // await axios.post(`${PYTHON_API}/api/image-processing/preprocess`, { image_base64: fileBase64, channel });

        res.status(201).json(image);
    } catch (error) {
        console.error('Error uploading image', error);
        res.status(500).json({ error: 'Failed to upload image' });
    }
};

export const getImages = async (req: Request, res: Response) => {
    try {
        const { experiment_id, channel } = req.query;
        let whereClause: any = {};

        if (experiment_id) whereClause.experiment_id = Number(experiment_id);
        if (channel) whereClause.channel = String(channel);

        const images = await prisma.image.findMany({
            where: whereClause,
            orderBy: { capture_time: 'desc' }
        });

        res.json(images);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve images' });
    }
};

export const downloadImage = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const image = await prisma.image.findUnique({ where: { id: Number(id) } });

        if (!image) return res.status(404).json({ error: 'Image not found' });

        const stream = await minioClient.getObject(BUCKET_NAME, image.file_path);

        res.setHeader('Content-Disposition', `attachment; filename=${image.file_path.split('/').pop()}`);
        stream.pipe(res);
    } catch (error) {
        res.status(500).json({ error: 'Failed to download image' });
    }
};

export const getImageUrl = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const image = await prisma.image.findUnique({ where: { id: Number(id) } });
        if (!image) return res.status(404).json({ error: 'Image not found' });

        const presignedUrl = await minioClient.presignedGetObject(BUCKET_NAME, image.file_path, 24 * 60 * 60);
        res.json({ url: presignedUrl });
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate url' });
    }
}

export const deleteImage = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const image = await prisma.image.findUnique({ where: { id: Number(id) } });

        if (!image) return res.status(404).json({ error: 'Image not found' });

        // Delete from MinIO
        await minioClient.removeObject(BUCKET_NAME, image.file_path);

        // Delete from DB
        await prisma.image.delete({ where: { id: Number(id) } });

        res.json({ message: 'Image deleted successfully' });
    } catch (error) {
        console.error('Error deleting image:', error);
        res.status(500).json({ error: 'Failed to delete image' });
    }
};
