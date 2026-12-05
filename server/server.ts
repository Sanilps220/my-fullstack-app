import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { connectDB } from './config/db.ts';
import authRoutes from './modules/auth/auth.routes.ts';
import userRoutes from './modules/users/user.routes.ts';
import taskRoutes from './modules/task/task.routes.ts';
import { authenticate } from './middlewares/auth.middleware.ts';
import dns from 'node:dns';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const mongoDnsServers = process.env.MONGO_DNS_SERVERS
    ?.split(',')
    .map((server) => server.trim())
    .filter(Boolean);

if (mongoDnsServers?.length) {
    dns.setServers(mongoDnsServers);
}
await connectDB();
const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', authenticate, userRoutes);
app.use('/api/tasks', authenticate, taskRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));