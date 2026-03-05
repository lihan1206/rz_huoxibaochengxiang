import { Request, Response } from 'express';
import prisma from '../config/prisma';

export const getExperiments = async (req: Request, res: Response) => {
    try {
        const experiments = await prisma.experiment.findMany({
            orderBy: { created_at: 'desc' }
        });
        res.json(experiments);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch experiments' });
    }
};

export const createExperiment = async (req: Request, res: Response) => {
    try {
        const { drug_name, concentration, organoid_type } = req.body;
        const newExperiment = await prisma.experiment.create({
            data: {
                drug_name,
                concentration,
                organoid_type
            }
        });
        res.status(201).json(newExperiment);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create experiment' });
    }
};

export const getExperimentById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const experiment = await prisma.experiment.findUnique({
            where: { id: Number(id) },
            include: { Image: true, ToxicityData: true, ToxicityAnalysis: true } // 包括关联数据
        });
        if (!experiment) return res.status(404).json({ error: 'Experiment not found' });
        res.json(experiment);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch experiment' });
    }
};

export const updateExperimentStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const updated = await prisma.experiment.update({
            where: { id: Number(id) },
            data: { status, start_time: status === '进行中' ? new Date() : undefined }
        });
        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update status' });
    }
};

export const deleteExperiment = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.experiment.delete({
            where: { id: Number(id) }
        });
        // Postgres CASCADE will delete children like Images and ToxicityData
        res.json({ message: 'Experiment deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete experiment' });
    }
};
