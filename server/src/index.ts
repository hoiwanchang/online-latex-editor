import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs/promises';
import apiRoutes from './routes/api';
import imageRoutes from './routes/images';
import authRoutes from './routes/auth';

const app = express();
const PORT = Number(process.env.PORT) || 2389;

// Middleware
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// API Routes
app.use('/api', apiRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/auth', authRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files from client in production
if (process.env.NODE_ENV === 'production') {
  const clientPath = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientPath, 'index.html'));
  });
}

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`LaTeX Compiler Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
