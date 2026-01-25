import { Request, Response } from 'express';
import mongoose from 'mongoose';

const getHealthStatusController = async (req: Request, res: Response) => {
    try {
        const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
        
        const healthData = {
            status: 'UP',
            uptime: Math.floor(process.uptime()),
            timestamp: new Date().toISOString(),
            database: dbStatus,
            memory: process.memoryUsage(),
            env: process.env.NODE_ENV || 'development'
        };

        return res.status(200).json({
            success: true,
            message: "API Health Checked Successfully",
            data: healthData,
        });
    } catch (error) {
        console.error("Health check error", error);
        return res.status(500).json({
            success: false,
            message: "Health Check Failed",
            data: null,
        });
    }
};

export { getHealthStatusController };
