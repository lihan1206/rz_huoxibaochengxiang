import { Request, Response } from 'express';
import axios from 'axios';
import prisma from '../config/prisma';

const PYTHON_API = process.env.PYTHON_SERVICE_URL || 'http://localhost:8001';

export const getToxicityData = async (req: Request, res: Response) => {
    try {
        const { experiment_id } = req.query;
        if (!experiment_id) return res.status(400).json({ error: 'Missing experiment_id' });

        const data = await prisma.toxicityData.findMany({
            where: { experiment_id: Number(experiment_id) },
            orderBy: { time_point_hours: 'asc' }
        });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch toxicity data' });
    }
};

export const calculateIC50 = async (req: Request, res: Response) => {
    try {
        const { experiment_id } = req.body;

        // 获取数据
        const dataPoints = await prisma.toxicityData.findMany({
            where: { experiment_id: Number(experiment_id) }
        });

        if (dataPoints.length === 0) {
            return res.status(400).json({ error: 'No toxicity data found for this experiment' });
        }

        // 调用 Python 服务
        const response = await axios.post(`${PYTHON_API}/api/toxicity-analysis/fit-curve`, {
            data: dataPoints.map(dp => ({
                concentration: Number(dp.time_point_hours), // 这里假设随时间或浓度变化的拟合，用时间或实验浓度替代
                survival_rate: Number(dp.survival_rate)
            }))
        });

        if (response.data.status === 'success') {
            const result = await prisma.toxicityAnalysis.create({
                data: {
                    experiment_id: Number(experiment_id),
                    ic50_value: response.data.ic50,
                    ec50_value: response.data.ec50,
                    toxicity_index: response.data.toxicity_index
                }
            });
            return res.json(result);
        } else {
            return res.status(500).json({ error: 'Curve fitting failed in Python service' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to calculate IC50' });
    }
};

export const getAnalysisResult = async (req: Request, res: Response) => {
    try {
        const { experiment_id } = req.params;
        const analysis = await prisma.toxicityAnalysis.findFirst({
            where: { experiment_id: Number(experiment_id) },
            orderBy: { analyzed_at: 'desc' }
        });

        if (!analysis) return res.status(404).json({ error: 'Analysis not found' });
        res.json(analysis);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch analysis result' });
    }
}

export const getIC50 = async (req: Request, res: Response) => {
    try {
        const { experiment_id } = req.query;
        if (!experiment_id) return res.status(400).json({ error: 'Missing experiment_id' });

        const analysis = await prisma.toxicityAnalysis.findFirst({
            where: { experiment_id: Number(experiment_id) },
            orderBy: { analyzed_at: 'desc' }
        });

        if (!analysis) return res.status(404).json({ error: 'IC50 not calculated yet' });
        res.json({ ic50: analysis.ic50_value });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch IC50' });
    }
};

export const getEC50 = async (req: Request, res: Response) => {
    try {
        const { experiment_id } = req.query;
        if (!experiment_id) return res.status(400).json({ error: 'Missing experiment_id' });

        const analysis = await prisma.toxicityAnalysis.findFirst({
            where: { experiment_id: Number(experiment_id) },
            orderBy: { analyzed_at: 'desc' }
        });

        if (!analysis || analysis.ec50_value === null) return res.status(404).json({ error: 'EC50 not calculated yet' });
        res.json({ ec50: analysis.ec50_value });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch EC50' });
    }
};

export const getToxicityIndex = async (req: Request, res: Response) => {
    try {
        const { experiment_id } = req.query;
        if (!experiment_id) return res.status(400).json({ error: 'Missing experiment_id' });

        const analysis = await prisma.toxicityAnalysis.findFirst({
            where: { experiment_id: Number(experiment_id) },
            orderBy: { analyzed_at: 'desc' }
        });

        if (!analysis || !analysis.toxicity_index) return res.status(404).json({ error: 'Toxicity index not calculated yet' });
        res.json({ toxicity_index: analysis.toxicity_index });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch toxicity index' });
    }
};
