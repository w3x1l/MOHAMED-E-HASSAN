import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route Fallbacks (Since Python backend might not run in AI Studio container)
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', info: 'Node.js Fallback Server. Export and run the FastAPI backend for full ML capabilities.' });
  });

  app.post('/api/dataset/upload', (req, res) => {
    res.status(501).json({ detail: 'Dataset processing requires the Python backend. Please export the project.' });
  });

  app.post('/api/train', (req, res) => {
    res.status(501).json({ detail: 'ML Training requires Scikit-learn. Please export the project and run the FastAPI backend.' });
  });

  app.post('/api/predict', (req, res) => {
    res.status(501).json({ detail: 'ML Prediction requires the trained Python models. Please export the project.' });
  });

  app.get('/api/history', (req, res) => {
    res.json([]);
  });

  app.get('/api/logs', (req, res) => {
    res.json([]);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
