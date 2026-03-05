import { Request, Response } from 'express';
import axios from 'axios';

const PYTHON_API = process.env.PYTHON_SERVICE_URL || 'http://localhost:8001';

export const preprocessImage = async (req: Request, res: Response) => {
    try {
        const response = await axios.post(`${PYTHON_API}/api/image-processing/preprocess`, req.body);
        res.json(response.data);
    } catch (error: any) {
        console.error('Error proxying preprocessImage:', error.message);
        res.status(500).json({ error: 'Failed to preprocess image' });
    }
};

export const segmentCells = async (req: Request, res: Response) => {
    try {
        const response = await axios.post(`${PYTHON_API}/api/image-processing/segment`, req.body);

        const io = req.app.get('socketio');
        if (io && req.body.experiment_id) {
            io.to(`exp_${req.body.experiment_id}`).emit('new_image_data', response.data);
        }

        res.json(response.data);
    } catch (error: any) {
        console.error('Error proxying segmentCells:', error.message);
        res.status(500).json({ error: 'Failed to segment cells' });
    }
};

export const extractFeatures = async (req: Request, res: Response) => {
    try {
        const response = await axios.post(`${PYTHON_API}/api/image-processing/feature-extract`, req.body);
        res.json(response.data);
    } catch (error: any) {
        console.error('Error proxying extractFeatures:', error.message);
        res.status(500).json({ error: 'Failed to extract features' });
    }
};

export const calculateToxicity = async (req: Request, res: Response) => {
    try {
        const response = await axios.post(`${PYTHON_API}/api/image-processing/toxicity-calc`, req.body);

        const io = req.app.get('socketio');
        if (io && req.body.experiment_id) {
            io.to(`exp_${req.body.experiment_id}`).emit('new_toxicity_data', response.data);
        }

        res.json(response.data);
    } catch (error: any) {
        console.error('Error proxying calculateToxicity:', error.message);
        res.status(500).json({ error: 'Failed to calculate toxicity' });
    }
};
