import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import experimentRoutes from './routes/experimentRoutes';
import imageRoutes from './routes/imageRoutes';
import analysisRoutes from './routes/analysisRoutes';
import userRoutes from './routes/userRoutes';
import imageProcessingRoutes from './routes/imageProcessingRoutes';
import toxicityDataRoutes from './routes/toxicityDataRoutes';
import toxicityAnalysisRoutes from './routes/toxicityAnalysisRoutes';
import auditRoutes from './routes/auditRoutes';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
});

app.use(cors());
app.use(express.json());

// 路由挂载
app.use('/api/auth', authRoutes);
app.use('/api/experiments', experimentRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/toxicity-data', toxicityDataRoutes);
app.use('/api/toxicity-analysis', toxicityAnalysisRoutes);
app.use('/api/users', userRoutes);
app.use('/api/image-processing', imageProcessingRoutes);
app.use('/api/audit', auditRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date() });
});

// WebSocket 实时监控模块
io.on('connection', (socket) => {
    console.log('A client connected:', socket.id);

    socket.on('join_experiment', (experimentId) => {
        socket.join(`exp_${experimentId}`);
        console.log(`Socket ${socket.id} joined experiment ${experimentId}`);
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

// 可以将 io 实例存放在 app 中，供 controllers 使用 (例如图像上传后广播)
app.set('socketio', io);

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});
